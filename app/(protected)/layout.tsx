import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { LoadingBar } from '@/components/ui/loading-bar';
import type { User } from '@/types';

export default async function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  
  const { data: { user: authUser } } = await supabase.auth.getUser();
  
  if (!authUser) {
    redirect('/login');
  }

  // Fetch minimal user data for header only - select only what Header needs
  const { data: userData } = await supabase
    .from('users')
    .select('id, email, display_name')
    .eq('id', authUser.id)
    .single() as { data: Pick<User, 'id' | 'email' | 'display_name'> | null };

  const user = userData;

  return (
    <div className="min-h-screen flex flex-col">
      <LoadingBar />
      <Header user={user} />
      <main id="main-content" className="flex-1 page-transition">
        {children}
      </main>
      <Footer />
    </div>
  );
}

