import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { UserProfileUpdateSchema } from '@/lib/validations/schemas';
import { updateUserProfile } from '@/lib/data/user';
import { ZodError } from 'zod';

export async function PATCH(req: NextRequest) {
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

    // Parse and validate request body
    const body = await req.json();
    const validatedData = UserProfileUpdateSchema.parse(body);

    // Update user profile
    const updatedUser = await updateUserProfile(user.id, validatedData);

    // Trigger match recalculation if financial data changed
    const financialDataChanged = 
      validatedData.annual_income !== undefined || 
      validatedData.credit_score !== undefined ||
      validatedData.employment_type !== undefined;

    if (financialDataChanged) {
      // Call database function to recalculate matches
      // @ts-ignore - RPC function exists in database but not in generated types
      await supabase.rpc('recalculate_user_matches', {
        p_user_id: user.id,
      });
    }

    return NextResponse.json({
      success: true,
      user: updatedUser,
    });

  } catch (error) {
    console.error('Profile update error:', error);

    if (error instanceof ZodError) {
      return NextResponse.json(
        {
          error: 'Invalid data',
          details: error.issues,
        },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: 'Failed to update profile' },
      { status: 500 }
    );
  }
}

