import { createClient } from '@/lib/supabase/server';
import type { User } from '@/types/database.types';

/**
 * Get the current authenticated user with full profile data
 */
export async function getCurrentUser(): Promise<User | null> {
  const supabase = await createClient();

  // Get authenticated user
  const { data: { user: authUser }, error: authError } = await supabase.auth.getUser();
  
  if (authError || !authUser) {
    return null;
  }

  // Fetch full user profile from users table - select only needed columns
  const { data: user, error } = await supabase
    .from('users')
    .select('id, email, display_name, phone, annual_income, credit_score, employment_type, preferred_loan_types, last_login_at, created_at, updated_at')
    .eq('id', authUser.id)
    .single();

  if (error) {
    console.error('Error fetching user profile:', error);
    return null;
  }

  // Update last login timestamp asynchronously (don't wait)
  (supabase as any)
    .from('users')
    .update({ last_login_at: new Date().toISOString() })
    .eq('id', authUser.id)
    .then(() => {})
    .catch((err: any) => console.error('Failed to update last_login_at:', err));

  return user;
}

/**
 * Update user profile and optionally trigger match recalculation
 */
export async function updateUserProfile(
  userId: string,
  updates: Partial<User>
): Promise<User> {
  const supabase = await createClient();

  const { data, error } = await (supabase as any)
    .from('users')
    .update({
      ...updates,
      updated_at: new Date().toISOString(),
    })
    .eq('id', userId)
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to update user profile: ${error.message}`);
  }

  return data;
}

/**
 * Get user preferences
 */
export async function getUserPreferences(userId: string) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('user_preferences')
    .select('*')
    .eq('user_id', userId)
    .single();

  // If no preferences exist yet, return null (not an error)
  if (error && error.code === 'PGRST116') {
    return null;
  }

  if (error) {
    throw new Error(`Failed to fetch user preferences: ${error.message}`);
  }

  return data;
}


