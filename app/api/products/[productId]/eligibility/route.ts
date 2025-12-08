import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import type { EligibilityCheck } from '@/types/database.types';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ productId: string }> }
) {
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

    const { productId } = await params;

    if (!productId) {
      return NextResponse.json(
        { error: 'Product ID is required' },
        { status: 400 }
      );
    }

    // Fetch product details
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
        } | null;
        error: any;
      };

    if (productError || !product) {
      return NextResponse.json(
        { error: 'Product not found' },
        { status: 404 }
      );
    }

    // Fetch user profile
    const { data: userProfile, error: profileError } = await supabase
      .from('users')
      .select('annual_income, credit_score, employment_type, preferred_loan_types')
      .eq('id', user.id)
      .single() as { 
        data: {
          annual_income: number | null;
          credit_score: number | null;
          employment_type: 'salaried' | 'self_employed' | 'business' | 'retired' | 'student' | null;
          preferred_loan_types: string[] | null;
        } | null; 
        error: any 
      };

    if (profileError || !userProfile) {
      console.error('Error fetching user profile:', profileError);
      // Return basic response if profile fetch fails
      return NextResponse.json({
        isEligible: false,
        profileComplete: false,
        matchesPreference: false,
        requiredIncome: product.min_income,
        requiredCreditScore: product.min_credit_score,
        reasons: ['Complete your profile to check eligibility'],
        message: 'Please complete your profile to get personalized eligibility insights.',
      } as EligibilityCheck);
    }

    // Check if profile is complete
    const profileComplete = !!(
      userProfile.annual_income && 
      userProfile.credit_score && 
      userProfile.employment_type
    );

    if (!profileComplete) {
      return NextResponse.json({
        isEligible: false,
        profileComplete: false,
        matchesPreference: false,
        requiredIncome: product.min_income,
        requiredCreditScore: product.min_credit_score,
        reasons: ['Complete your profile to check eligibility'],
        message: 'Please complete your profile to get personalized eligibility insights.',
      } as EligibilityCheck);
    }

    // Check eligibility criteria
    const reasons: string[] = [];
    let isEligible = true;

    // Convert annual income to monthly income for comparison
    const monthlyIncome = userProfile.annual_income ? userProfile.annual_income / 12 : 0;

    // Income check
    if (monthlyIncome < product.min_income) {
      isEligible = false;
      reasons.push(`Minimum monthly income required: ₹${product.min_income.toLocaleString('en-IN')} (Your monthly: ₹${Math.round(monthlyIncome).toLocaleString('en-IN')})`);
    }

    // Credit score check
    if (userProfile.credit_score && userProfile.credit_score < product.min_credit_score) {
      isEligible = false;
      reasons.push(`Minimum credit score required: ${product.min_credit_score}`);
    }

    // Employment type check (if product has specific requirements)
    // Note: This would need to be implemented based on your business logic
    // For now, we'll assume all employment types are acceptable

    // Check if loan type matches user preferences
    const matchesPreference = !userProfile.preferred_loan_types || 
      userProfile.preferred_loan_types.length === 0 ||
      userProfile.preferred_loan_types.includes(product.type);

    // Build success message
    let message = '';
    if (isEligible) {
      message = 'Great! You appear to meet the eligibility criteria for this loan.';
    } else {
      message = 'You may face challenges with eligibility based on current requirements.';
    }

    const eligibilityResult: EligibilityCheck = {
      isEligible,
      profileComplete: true,
      matchesPreference,
      userIncome: Math.round(monthlyIncome),
      userCreditScore: userProfile.credit_score ?? undefined,
      requiredIncome: product.min_income,
      requiredCreditScore: product.min_credit_score,
      reasons: isEligible ? [] : reasons,
      message,
    };

    return NextResponse.json(eligibilityResult);

  } catch (error) {
    console.error('Eligibility check error:', error);

    return NextResponse.json(
      { error: 'Failed to check eligibility. Please try again.' },
      { status: 500 }
    );
  }
}