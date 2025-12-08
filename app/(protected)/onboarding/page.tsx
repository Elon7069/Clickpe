import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/data/user';
import { ProfileForm } from '@/components/profile/ProfileForm';

export const metadata = {
  title: 'Complete Your Profile | ClickPe',
  description: 'Complete your profile to get personalized loan recommendations',
};

// Don't cache onboarding page - always get fresh data
export const revalidate = 0;

export default async function OnboardingPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect('/login');
  }

  // If profile is already complete, redirect to dashboard
  const isComplete = user.annual_income && user.credit_score;
  if (isComplete) {
    redirect('/dashboard');
  }

  return (
    <div className="min-h-screen bg-gray-50 py-6 sm:py-8">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-lg shadow-md p-4 sm:p-6 lg:p-8">
          <div className="mb-6 sm:mb-8">
            <h1 className="text-2xl sm:text-3xl font-bold text-foreground mb-2">
              Complete Your Profile
            </h1>
            <p className="text-sm sm:text-base text-muted-foreground">
              Help us find the best loan matches for you by providing some basic information
            </p>
          </div>

          <ProfileForm user={user} isOnboarding={true} />
        </div>
      </div>
    </div>
  );
}


