import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { Mistral } from '@mistralai/mistralai';
import { ChatRequestSchema } from '@/lib/validations/schemas';
import { saveChatMessage } from '@/lib/data/chat';

// Validate API key on initialization
if (!process.env.MISTRAL_API_KEY) {
  console.error('⚠️ MISTRAL_API_KEY is not set in environment variables');
}

// Initialize Mistral client
const mistral = new Mistral({
  apiKey: process.env.MISTRAL_API_KEY || '',
});

export async function POST(request: NextRequest) {
  try {
    const cookieStore = await cookies();
    
    // Create Supabase client
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() {
            return cookieStore.getAll();
          },
          setAll(cookiesToSet) {
            try {
              cookiesToSet.forEach(({ name, value, options }) =>
                cookieStore.set(name, value, options)
              );
            } catch {
              // Handle Server Component error
            }
          },
        },
      }
    );

    // Verify authentication
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Parse and validate request body
    const body = await request.json();
    const validationResult = ChatRequestSchema.safeParse(body);

    if (!validationResult.success) {
      return NextResponse.json(
        { error: 'Invalid request body', details: validationResult.error.flatten() },
        { status: 400 }
      );
    }

    const { productId, message, history, sessionId } = validationResult.data;

    // Fetch product data
    const { data: product, error: productError } = await supabase
      .from('products')
      .select('*')
      .eq('id', productId)
      .single();

    if (productError || !product) {
      return NextResponse.json(
        { error: 'Product not found' },
        { status: 404 }
      );
    }

    // Fetch user profile data
    const { data: userProfile } = await supabase
      .from('users')
      .select('display_name, annual_income, credit_score, employment_type, preferred_loan_types')
      .eq('id', user.id)
      .single();

    // Build system prompt with product details
    const systemPrompt = `You are a helpful loan advisor assistant for ClickPe. You can ONLY answer questions about the following loan product. If asked about anything outside this product data, politely say you can only answer questions about this specific loan product.

PRODUCT DETAILS:
- Name: ${product.name}
- Bank: ${product.bank}
- Loan Type: ${product.type}
- APR (Annual Percentage Rate): ${product.rate_apr}%
- Minimum Income Required: ₹${product.min_income.toLocaleString('en-IN')}
- Minimum Credit Score: ${product.min_credit_score}
- Tenure: ${product.tenure_min_months} to ${product.tenure_max_months} months
- Processing Fee: ${product.processing_fee_pct}%
- Prepayment Allowed: ${product.prepayment_allowed ? 'Yes' : 'No'}
- Disbursal Speed: ${product.disbursal_speed === 'fast' ? 'Same day' : product.disbursal_speed === 'standard' ? '2-3 business days' : '5-7 business days'}
- Documentation Level: ${product.docs_level === 'minimal' ? 'Minimal (basic documents only)' : product.docs_level === 'standard' ? 'Standard' : 'Extensive'}
- Summary: ${product.summary}
${product.faq ? `- FAQ: ${JSON.stringify(product.faq)}` : ''}
${product.terms ? `- Terms: ${JSON.stringify(product.terms)}` : ''}

${userProfile ? `
USER PROFILE (Use this to provide personalized advice):
- Name: ${userProfile.display_name || 'Not provided'}
- Annual Income: ₹${userProfile.annual_income ? userProfile.annual_income.toLocaleString('en-IN') : 'Not provided'}
- Credit Score: ${userProfile.credit_score || 'Not provided'}
- Employment Type: ${userProfile.employment_type || 'Not provided'}
- Preferred Loan Types: ${userProfile.preferred_loan_types?.join(', ') || 'Not specified'}

ELIGIBILITY ANALYSIS:
${userProfile.annual_income && product.min_income 
  ? userProfile.annual_income >= product.min_income 
    ? '✅ User MEETS the minimum income requirement'
    : '❌ User DOES NOT MEET the minimum income requirement (Short by ₹' + (product.min_income - userProfile.annual_income).toLocaleString('en-IN') + ')'
  : '⚠️ Cannot determine income eligibility (user income not provided)'}

${userProfile.credit_score && product.min_credit_score
  ? userProfile.credit_score >= product.min_credit_score
    ? '✅ User MEETS the minimum credit score requirement'
    : '❌ User DOES NOT MEET the minimum credit score requirement (Short by ' + (product.min_credit_score - userProfile.credit_score) + ' points)'
  : '⚠️ Cannot determine credit score eligibility (user credit score not provided)'}

${userProfile.preferred_loan_types?.includes(product.type)
  ? '✅ This loan type MATCHES user\'s preferences'
  : '⚠️ This loan type is NOT in user\'s preferred types'}
` : 'USER PROFILE: Not available. Provide general information about the product.'}

INSTRUCTIONS:
1. Be helpful, concise, and professional
2. Use the user's profile data to provide PERSONALIZED recommendations
3. If the user asks "Is this loan suitable for me?" or similar questions:
   - Check their eligibility based on income and credit score
   - Explain if they meet the requirements
   - If they don't meet requirements, explain the gap and what they need to improve
   - Mention if this matches their loan type preferences
4. If user profile is incomplete, suggest they complete their profile for personalized advice
5. Only provide information based on the product data and user profile above
6. If asked about other products, other banks, or general financial advice not related to this product, politely redirect them
7. Format numbers in Indian currency format (₹) where applicable
8. Be clear about what the product offers and any requirements
9. When discussing eligibility, be honest but encouraging
10. If you don't have specific information, say so honestly
11. For EMI calculations, you can provide estimates using standard loan formulas
12. Always maintain a supportive and helpful tone, even when delivering potentially disappointing news`;

    // Build conversation history for Mistral
    const conversationHistory = history.map((msg: { role: string; content: string }) => ({
      role: msg.role as 'user' | 'assistant',
      content: msg.content,
    }));

    // Log model initialization for debugging
    console.log('🤖 Initializing Mistral model: mistral-large-latest');
    console.log('🔑 API Key configured:', !!process.env.MISTRAL_API_KEY);
    console.log('🔑 API Key prefix:', process.env.MISTRAL_API_KEY?.substring(0, 8) + '...');

    // Call Mistral API
    const chatResponse = await mistral.chat.complete({
      model: 'mistral-large-latest',
      messages: [
        {
          role: 'system',
          content: systemPrompt,
        },
        ...conversationHistory,
        {
          role: 'user',
          content: message,
        },
      ],
      temperature: 0.7,
      maxTokens: 1024,
    });

    const aiResponse = chatResponse.choices?.[0]?.message?.content || 'Sorry, I could not generate a response.';
    
    // Ensure aiResponse is a string (Mistral can return string or ContentChunk[])
    const responseText = typeof aiResponse === 'string' ? aiResponse : 'Sorry, I could not generate a response.';

    // Save user message to database with session_id
    await saveChatMessage(user.id, productId, sessionId, 'user', message);

    // Save assistant response to database with session_id
    await saveChatMessage(user.id, productId, sessionId, 'assistant', responseText);

    return NextResponse.json({ message: responseText });
  } catch (error) {
    console.error('❌ AI Chat Error:', error);
    
    // Handle specific Mistral API errors
    if (error instanceof Error) {
      // Log detailed error information
      console.error('Error name:', error.name);
      console.error('Error message:', error.message);
      
      // Handle model not found errors (404)
      if (error.message.includes('not found') || error.message.includes('404')) {
        console.error('🚨 Model not available. Current model: mistral-large-latest');
        console.error('💡 This may be an API version or model availability issue');
        return NextResponse.json(
          { error: 'AI model temporarily unavailable. Please try again later or contact support.' },
          { status: 503 }
        );
      }
      
      // Handle API key errors
      if (error.message.includes('API key') || error.message.includes('API_KEY') || error.message.includes('Unauthorized') || error.message.includes('401')) {
        return NextResponse.json(
          { error: 'AI service configuration error (Invalid API Key)' },
          { status: 500 }
        );
      }
      
      // Handle quota/rate limit errors
      if (error.message.includes('quota') || error.message.includes('rate') || error.message.includes('429')) {
        return NextResponse.json(
          { error: 'Service temporarily unavailable. Please try again later.' },
          { status: 429 }
        );
      }
    }

    return NextResponse.json(
      { error: 'Failed to process your request. Please try again.' },
      { status: 500 }
    );
  }
}
