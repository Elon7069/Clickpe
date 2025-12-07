import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get('code');
  const origin = requestUrl.origin;

  if (code) {
    const cookieStore = await cookies();
    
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
              // Handle Server Component error silently
            }
          },
        },
      }
    );

    const { data, error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error && data.user) {
      // User profile is automatically created by database trigger (handle_new_user)
      // The trigger inserts into public.users table on auth.users INSERT
      
      // Verify user record exists (give trigger a moment to execute)
      const { data: userProfile, error: profileError } = await supabase
        .from('users')
        .select('id')
        .eq('id', data.user.id)
        .single();

      if (profileError && profileError.code === 'PGRST116') {
        // User doesn't exist yet, create manually as fallback
        await supabase.from('users').insert({
          id: data.user.id,
          email: data.user.email!,
          display_name: data.user.user_metadata?.full_name || 
                        data.user.user_metadata?.name || 
                        data.user.email!.split('@')[0],
          email_verified: data.user.email_confirmed_at ? true : false,
        });
      }

      return NextResponse.redirect(`${origin}/dashboard`);
    }
  }

  // Return to login page on error
  return NextResponse.redirect(`${origin}/login?error=auth_failed`);
}

