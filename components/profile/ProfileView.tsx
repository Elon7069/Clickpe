'use client';

import { useState } from 'react';
import { ProfileForm } from './ProfileForm';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Edit2, X } from 'lucide-react';
import type { User } from '@/types/database.types';

interface ProfileViewProps {
  user: User;
}

export function ProfileView({ user }: ProfileViewProps) {
  const [isEditing, setIsEditing] = useState(false);

  const formatCurrency = (amount: number | null | undefined) => {
    if (!amount) return 'Not set';
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatLoanTypes = (types: string[] | null | undefined) => {
    if (!types || types.length === 0) return 'None selected';
    const labels: Record<string, string> = {
      personal: 'Personal Loan',
      home: 'Home Loan',
      vehicle: 'Vehicle Loan',
      education: 'Education Loan',
      credit_line: 'Credit Line',
      debt_consolidation: 'Debt Consolidation',
    };
    return types.map(t => labels[t] || t).join(', ');
  };

  const formatEmploymentType = (type: string | null | undefined) => {
    if (!type) return 'Not set';
    const labels: Record<string, string> = {
      salaried: 'Salaried',
      self_employed: 'Self Employed',
      business: 'Business Owner',
      retired: 'Retired',
      student: 'Student',
    };
    return labels[type] || type;
  };

  if (isEditing) {
    return (
      <div className="bg-card rounded-lg shadow-md p-4 sm:p-6 lg:p-8">
        <div className="flex items-center justify-between mb-6 sm:mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-foreground mb-2">
              Edit Profile
            </h1>
            <p className="text-sm sm:text-base text-muted-foreground">
              Update your information to get better loan recommendations
            </p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsEditing(false)}
            aria-label="Cancel editing"
            className="h-11 w-11 focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          >
            <X className="h-5 w-5" />
          </Button>
        </div>

        {/* Profile Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6 sm:mb-8 p-4 bg-muted rounded-lg">
          <div className="text-center">
            <p className="text-sm text-muted-foreground mb-1">Email</p>
            <p className="text-sm font-medium text-foreground truncate">
              {user.email}
            </p>
          </div>
          <div className="text-center">
            <p className="text-sm text-muted-foreground mb-1">Member Since</p>
            <p className="text-sm font-medium text-foreground">
              {user.created_at
                ? new Date(user.created_at).toLocaleDateString('en-US', {
                    month: 'short',
                    year: 'numeric',
                  })
                : 'N/A'}
            </p>
          </div>
          <div className="text-center">
            <p className="text-sm text-muted-foreground mb-1">Last Updated</p>
            <p className="text-sm font-medium text-foreground">
              {user.updated_at
                ? new Date(user.updated_at).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                  })
                : 'Never'}
            </p>
          </div>
        </div>

        <ProfileForm 
          user={user} 
          isOnboarding={false}
          onSuccess={() => setIsEditing(false)}
        />

        {/* Information Card */}
        <div className="mt-6 bg-primary/5 border border-primary/20 rounded-lg p-4">
          <h3 className="text-sm font-semibold text-foreground mb-2">
            💡 Why update your profile?
          </h3>
          <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
            <li>Get more accurate loan matches based on your current situation</li>
            <li>Your income and credit score help us find the best rates</li>
            <li>Preferred loan types ensure you see relevant products</li>
            <li>All information is secure and never shared without consent</li>
          </ul>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Profile Card */}
      <div className="bg-card rounded-lg shadow-md p-4 sm:p-6 lg:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6 sm:mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-foreground mb-2">
              My Profile
            </h1>
            <p className="text-sm sm:text-base text-muted-foreground">
              View your profile information and preferences
            </p>
          </div>
          <Button
            onClick={() => setIsEditing(true)}
            className="bg-primary hover:opacity-90 text-primary-foreground transition-opacity focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 h-11 w-full sm:w-auto"
          >
            <Edit2 className="mr-2 h-4 w-4" />
            Edit Profile
          </Button>
        </div>

        {/* Profile Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6 sm:mb-8 p-4 bg-muted rounded-lg">
          <div className="text-center">
            <p className="text-sm text-muted-foreground mb-1">Email</p>
            <p className="text-sm font-medium text-foreground truncate">
              {user.email}
            </p>
          </div>
          <div className="text-center">
            <p className="text-sm text-muted-foreground mb-1">Member Since</p>
            <p className="text-sm font-medium text-foreground">
              {user.created_at
                ? new Date(user.created_at).toLocaleDateString('en-US', {
                    month: 'short',
                    year: 'numeric',
                  })
                : 'N/A'}
            </p>
          </div>
          <div className="text-center">
            <p className="text-sm text-muted-foreground mb-1">Last Updated</p>
            <p className="text-sm font-medium text-foreground">
              {user.updated_at
                ? new Date(user.updated_at).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                  })
                : 'Never'}
            </p>
          </div>
        </div>

        {/* Profile Information */}
        <div className="space-y-4 sm:space-y-6">
          <Card>
            <CardContent className="pt-4 sm:pt-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                {/* Display Name */}
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-1">
                    Full Name
                  </p>
                  <p className="text-base font-semibold text-foreground">
                    {user.display_name || 'Not set'}
                  </p>
                </div>

                {/* Phone */}
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-1">
                    Phone Number
                  </p>
                  <p className="text-base font-semibold text-foreground">
                    {user.phone || 'Not set'}
                  </p>
                </div>

                {/* Annual Income */}
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-1">
                    Annual Income
                  </p>
                  <p className="text-base font-semibold text-foreground">
                    {formatCurrency(user.annual_income)}
                  </p>
                </div>

                {/* Credit Score */}
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-1">
                    Credit Score
                  </p>
                  <p className="text-base font-semibold text-foreground">
                    {user.credit_score || 'Not set'}
                  </p>
                </div>

                {/* Employment Type */}
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-1">
                    Employment Type
                  </p>
                  <p className="text-base font-semibold text-foreground">
                    {formatEmploymentType(user.employment_type)}
                  </p>
                </div>

                {/* Preferred Loan Types */}
                <div className="sm:col-span-2">
                  <p className="text-sm font-medium text-muted-foreground mb-1">
                    Preferred Loan Types
                  </p>
                  <p className="text-base font-semibold text-foreground">
                    {formatLoanTypes(user.preferred_loan_types)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Information Card */}
      <div className="mt-4 sm:mt-6 bg-primary/5 border border-primary/20 rounded-lg p-4">
        <h3 className="text-sm font-semibold text-foreground mb-2">
          💡 Why update your profile?
        </h3>
        <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
          <li>Get more accurate loan matches based on your current situation</li>
          <li>Your income and credit score help us find the best rates</li>
          <li>Preferred loan types ensure you see relevant products</li>
          <li>All information is secure and never shared without consent</li>
        </ul>
      </div>
    </>
  );
}

