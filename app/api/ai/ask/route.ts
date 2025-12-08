import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { saveChatMessage } from '@/lib/data/chat';
import { Mistral } from '@mistralai/mistralai';

// Initialize Mistral client
const mistral = new Mistral({
  apiKey: process.env.MISTRAL_API_KEY!,
});

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient();

    // Verify authentication
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Parse request body
    const { productId, message, sessionId, history } = await req.json();

    if (!productId || !message || !sessionId) {
      return NextResponse.json(
        { error: 'Missing required fields: productId, message, sessionId' },
        { status: 400 }
      );
    }

    // Fetch product data from Supabase
    const { data: product, error: productError } = await supabase
      .from('products')
      .select('*')
      .eq('id', productId)
      .single() as {
        data: {
          id: string;
          name: string;
          bank: string;
          type: string;
          rate_apr: number;
          min_income: number;
          min_credit_score: number;
          tenure_min_months: number;
          tenure_max_months: number;
          processing_fee_pct: number;
          prepayment_allowed: boolean;
          disbursal_speed: string;
          docs_level: string;
          description?: string;
        } | null;
        error: any;
      };

    if (productError || !product) {
      return NextResponse.json(
        { error: 'Product not found' },
        { status: 404 }
      );
    }

    // Fetch user profile for personalized responses
    const { data: userProfile, error: profileError } = await supabase
      .from('users')
      .select('annual_income, credit_score, employment_type')
      .eq('id', user.id)
      .single() as {
        data: {
          annual_income: number | null;
          credit_score: number | null;
          employment_type: 'salaried' | 'self_employed' | 'business' | 'retired' | 'student' | null;
        } | null;
        error: any;
      };

    // Check if profile is complete
    const profileComplete = !!(
      !profileError &&
      userProfile &&
      userProfile.annual_income && 
      userProfile.credit_score && 
      userProfile.employment_type
    );

    // Calculate monthly income
    const monthlyIncome = userProfile?.annual_income ? userProfile.annual_income / 12 : 0;

    // Build user context for AI
    let userContext = '';
    if (profileComplete) {
      const meetsIncome = monthlyIncome >= product.min_income;
      const meetsCredit = (userProfile?.credit_score || 0) >= product.min_credit_score;
      
      userContext = `\n\nUser Profile:
- Monthly Income: ₹${Math.round(monthlyIncome).toLocaleString('en-IN')}
- Credit Score: ${userProfile?.credit_score}
- Employment Type: ${userProfile?.employment_type}
- Income Eligibility: ${meetsIncome ? 'MEETS requirement' : 'BELOW requirement'}
- Credit Score Eligibility: ${meetsCredit ? 'MEETS requirement' : 'BELOW requirement'}

IMPORTANT: The user HAS completed their profile. Use this information to provide personalized advice. Do NOT ask them to complete their profile.`;
    }

    // Build system prompt with product details
    const systemPrompt = `You are a helpful loan advisor assistant. You can only answer questions about the specific loan product provided below. If asked about anything outside this product data, politely say you can only answer questions about this specific loan product.

Product Details:
- Name: ${product.name}
- Bank: ${product.bank}
- APR: ${product.rate_apr}%
- Processing Fee: ${product.processing_fee_pct}%
- Loan Type: ${product.type}
- Tenure: ${product.tenure_min_months} - ${product.tenure_max_months} months
- Minimum Income: ₹${product.min_income?.toLocaleString('en-IN')} per month
- Minimum Credit Score: ${product.min_credit_score}
- Documentation Level: ${product.docs_level}
- Prepayment Allowed: ${product.prepayment_allowed ? 'Yes' : 'No'}
- Disbursal Speed: ${product.disbursal_speed}
- Documentation Level: ${product.docs_level}
- Description: ${product.description || 'No additional description available'}${userContext}

Guidelines:
- Be helpful and informative
- Use the exact product details provided above
- ${profileComplete ? 'The user has already completed their profile with income and credit score details. Use this information to give personalized advice.' : 'If asked about eligibility, suggest completing their profile for personalized insights.'}
- Format monetary amounts in Indian Rupees (₹)
- If asked about EMI calculations, use standard EMI formula: EMI = P × r × (1 + r)^n / ((1 + r)^n - 1)
- Be conversational but professional
- Keep responses concise but comprehensive
- If you don't have specific information about something, say so clearly`;

    // Prepare conversation history for Mistral
    const messages = [
      { role: 'system', content: systemPrompt },
      ...(history || []).map((msg: any) => ({
        role: msg.role,
        content: msg.content
      })),
      { role: 'user', content: message }
    ];

    // Call Mistral AI
    const response = await mistral.chat.complete({
      model: 'mistral-large-latest',
      messages: messages as any,
      temperature: 0.7,
      maxTokens: 500,
    });

    const aiResponseContent = response.choices?.[0]?.message?.content;

    if (!aiResponseContent) {
      throw new Error('No response from AI service');
    }

    // Extract string content from the response (handle both string and ContentChunk[] types)
    const aiResponse = typeof aiResponseContent === 'string' 
      ? aiResponseContent 
      : Array.isArray(aiResponseContent) 
        ? aiResponseContent.map(chunk => {
            if (typeof chunk === 'string') return chunk;
            // Handle TextChunk type which has a 'text' property
            if ('text' in chunk && typeof chunk.text === 'string') return chunk.text;
            // For other chunk types (like ImageURLChunk), return empty string
            return '';
          }).join('')
        : String(aiResponseContent);

    // Save both user and assistant messages to database
    try {
      await saveChatMessage(user.id, productId, sessionId, 'user', message);
      await saveChatMessage(user.id, productId, sessionId, 'assistant', aiResponse);
    } catch (dbError) {
      console.error('Failed to save chat messages:', dbError);
      // Continue even if saving fails - don't break the chat experience
    }

    return NextResponse.json({
      message: aiResponse,
      sessionId,
    });

  } catch (error) {
    console.error('AI chat error:', error);

    // Handle specific error types
    if (error instanceof Error) {
      if (error.message.includes('API key')) {
        return NextResponse.json(
          { error: 'AI service configuration error' },
          { status: 500 }
        );
      }
      if (error.message.includes('rate limit')) {
        return NextResponse.json(
          { error: 'Too many requests. Please try again in a moment.' },
          { status: 429 }
        );
      }
    }

    return NextResponse.json(
      { error: 'Failed to get AI response. Please try again.' },
      { status: 500 }
    );
  }
}