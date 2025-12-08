import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ productId: string }> }
) {
  try {
    const supabase = await createClient();
    
    // Verify authentication
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Await params (Next.js 15 requirement)
    const { productId } = await params;

    // Fetch product details - select only needed columns
    const { data: product, error: productError } = await supabase
      .from('products')
      .select('id, min_income, min_credit_score, type')
      .eq('id', productId)
      .single();

    if (productError || !product) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    // Fetch user profile
    const { data: userProfile, error: profileError } = await supabase
      .from('users')
      .select('annual_income, credit_score, employment_type, preferred_loan_types')
      .eq('id', user.id)
      .single();

    if (profileError) {
      console.error('Error fetching user profile:', profileError);
      return NextResponse.json(
        { error: 'Failed to fetch user profile' },
        { status: 500 }
      );
    }

    // Check if profile is complete
    if (!userProfile || !userProfile.annual_income || !userProfile.credit_score) {
      return NextResponse.json({
        isEligible: false,
        profileComplete: false,
        matchesPreference: false,
        requiredIncome: product.min_income,
        requiredCreditScore: product.min_credit_score,
        message: 'Complete your profile to check eligibility',
        reasons: ['Profile information incomplete. Please update your income and credit score.'],
      });
    }

    // Check eligibility
    const reasons: string[] = [];
    let isEligible = true;

    // Income check
    if (userProfile.annual_income < product.min_income) {
      isEligible = false;
      const shortfall = product.min_income - userProfile.annual_income;
      reasons.push(
        `Minimum income requirement not met (need ₹${shortfall.toLocaleString('en-IN')} more annually)`
      );
    }

    // Credit score check
    if (userProfile.credit_score < product.min_credit_score) {
      isEligible = false;
      const shortfall = product.min_credit_score - userProfile.credit_score;
      reasons.push(
        `Credit score below requirement (need ${shortfall} more points)`
      );
    }

    // Loan type preference (informational only, doesn't affect eligibility)
    const matchesPreference = userProfile.preferred_loan_types?.includes(product.type) || false;

    return NextResponse.json({
      isEligible,
      profileComplete: true,
      matchesPreference,
      userIncome: userProfile.annual_income,
      userCreditScore: userProfile.credit_score,
      requiredIncome: product.min_income,
      requiredCreditScore: product.min_credit_score,
      reasons: isEligible 
        ? ['All eligibility criteria met!'] 
        : reasons,
      message: isEligible
        ? 'You meet the eligibility requirements for this loan!'
        : 'You may face challenges with eligibility for this loan.',
    });

  } catch (error) {
    console.error('Eligibility check error:', error);
    return NextResponse.json(
      { error: 'Failed to check eligibility' },
      { status: 500 }
    );
  }
}

