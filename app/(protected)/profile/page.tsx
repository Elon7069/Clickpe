import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/data/user';
import { ProfileView } from '@/components/profile/ProfileView';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import ProfileLoading from './loading';

export const metadata = {
  title: 'Profile | ClickPe',
  description: 'View and manage your profile information',
};

// Revalidate every minute since profile changes should be reflected quickly
export const revalidate = 60;

async function ProfileContent() {
  const user = await getCurrentUser();

  if (!user) {
    redirect('/login');
  }

  return <ProfileView user={user} />;
}

export default function ProfilePage() {
  return (
    <div className="min-h-screen bg-background py-6 sm:py-8">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Back Button */}
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-4 sm:mb-6 transition-colors h-11"
        >
          <ArrowLeft className="h-4 w-4" />
          <span className="text-sm font-medium">Back to Dashboard</span>
        </Link>

        <Suspense fallback={<ProfileLoading />}>
          <ProfileContent />
        </Suspense>
      </div>
    </div>
  );
}

