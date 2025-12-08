'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';
import type { User } from '@/types/database.types';

interface ProfileFormProps {
  user: User;
  isOnboarding?: boolean;
  onSuccess?: () => void;
}

const LOAN_TYPES = [
  { value: 'personal', label: 'Personal Loan' },
  { value: 'home', label: 'Home Loan' },
  { value: 'vehicle', label: 'Vehicle Loan' },
  { value: 'education', label: 'Education Loan' },
  { value: 'credit_line', label: 'Credit Line' },
  { value: 'debt_consolidation', label: 'Debt Consolidation' },
];

export function ProfileForm({ user, isOnboarding = false, onSuccess }: ProfileFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    display_name: user.display_name || '',
    phone: user.phone || '',
    annual_income: user.annual_income?.toString() || '',
    credit_score: user.credit_score?.toString() || '',
    employment_type: user.employment_type || '',
    preferred_loan_types: user.preferred_loan_types || [],
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Validate required fields for onboarding
      if (isOnboarding) {
        if (!formData.display_name || !formData.annual_income || !formData.credit_score || !formData.employment_type) {
          toast.error('Please fill in all required fields');
          setLoading(false);
          return;
        }
      }

      const response = await fetch('/api/user/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          display_name: formData.display_name || undefined,
          phone: formData.phone || undefined,
          annual_income: formData.annual_income ? Number(formData.annual_income) : undefined,
          credit_score: formData.credit_score ? Number(formData.credit_score) : undefined,
          employment_type: formData.employment_type || undefined,
          preferred_loan_types: formData.preferred_loan_types.length > 0 ? formData.preferred_loan_types : undefined,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to update profile');
      }

      toast.success('Profile updated successfully!');
      
      if (isOnboarding) {
        router.push('/dashboard');
      } else {
        router.refresh();
        if (onSuccess) {
          onSuccess();
        }
      }
    } catch (error) {
      console.error('Profile update error:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const toggleLoanType = (loanType: string) => {
    setFormData(prev => ({
      ...prev,
      preferred_loan_types: prev.preferred_loan_types.includes(loanType)
        ? prev.preferred_loan_types.filter(t => t !== loanType)
        : [...prev.preferred_loan_types, loanType],
    }));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6" aria-label={isOnboarding ? "Complete your profile" : "Edit profile"}>
      {/* Display Name */}
      <div>
        <Label htmlFor="display_name">
          Full Name {isOnboarding && <span className="text-destructive" aria-label="required">*</span>}
        </Label>
        <Input
          id="display_name"
          name="display_name"
          value={formData.display_name}
          onChange={(e) => setFormData({ ...formData, display_name: e.target.value })}
          placeholder="Enter your full name"
          required={isOnboarding}
          disabled={loading}
          aria-required={isOnboarding}
          className="mt-1 h-11 w-full"
        />
      </div>

      {/* Phone */}
      <div>
        <Label htmlFor="phone">Phone Number</Label>
        <Input
          id="phone"
          name="phone"
          type="tel"
          value={formData.phone}
          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
          placeholder="10-digit mobile number"
          pattern="[6-9][0-9]{9}"
          maxLength={10}
          disabled={loading}
          className="mt-1 h-11 w-full"
          aria-describedby="phone-help"
        />
        <p id="phone-help" className="text-sm text-muted-foreground mt-1">
          Enter a 10-digit mobile number starting with 6-9
        </p>
      </div>

      {/* Annual Income */}
      <div>
        <Label htmlFor="annual_income">
          Annual Income (₹) {isOnboarding && <span className="text-destructive" aria-label="required">*</span>}
        </Label>
        <Input
          id="annual_income"
          name="annual_income"
          type="number"
          value={formData.annual_income}
          onChange={(e) => setFormData({ ...formData, annual_income: e.target.value })}
          placeholder="Enter your annual income"
          required={isOnboarding}
          disabled={loading}
          aria-required={isOnboarding}
          min="0"
          className="mt-1 h-11 w-full focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          aria-describedby="income-help"
        />
        <p id="income-help" className="text-sm text-muted-foreground mt-1">
          This helps us match you with eligible loan products
        </p>
      </div>

      {/* Credit Score */}
      <div>
        <Label htmlFor="credit_score">
          Credit Score {isOnboarding && <span className="text-destructive" aria-label="required">*</span>}
        </Label>
        <Input
          id="credit_score"
          name="credit_score"
          type="number"
          value={formData.credit_score}
          onChange={(e) => setFormData({ ...formData, credit_score: e.target.value })}
          placeholder="Enter your credit score (300-900)"
          required={isOnboarding}
          disabled={loading}
          aria-required={isOnboarding}
          min="300"
          max="900"
          className="mt-1 h-11 w-full focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          aria-describedby="credit-help"
        />
        <p id="credit-help" className="text-sm text-muted-foreground mt-1">
          Don&apos;t know your score? You can update it later
        </p>
      </div>

      {/* Employment Type */}
      <div>
        <Label htmlFor="employment_type">
          Employment Type {isOnboarding && <span className="text-destructive" aria-label="required">*</span>}
        </Label>
        <Select
          value={formData.employment_type}
          onValueChange={(value) => setFormData({ ...formData, employment_type: value })}
          disabled={loading}
        >
          <SelectTrigger 
            id="employment_type"
            className="mt-1 h-11 w-full focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
            aria-label="Select employment type"
          >
            <SelectValue placeholder="Select employment type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="salaried">Salaried</SelectItem>
            <SelectItem value="self_employed">Self Employed</SelectItem>
            <SelectItem value="business">Business Owner</SelectItem>
            <SelectItem value="retired">Retired</SelectItem>
            <SelectItem value="student">Student</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Preferred Loan Types */}
      <fieldset disabled={loading}>
        <legend className="text-sm font-medium mb-3 block">Preferred Loan Types</legend>
        <div className="space-y-3">
          {LOAN_TYPES.map((type) => (
            <div key={type.value} className="flex items-center space-x-3 min-h-[44px] py-1">
              <Checkbox
                id={type.value}
                checked={formData.preferred_loan_types.includes(type.value)}
                onCheckedChange={() => toggleLoanType(type.value)}
                disabled={loading}
                className="h-5 w-5 focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                aria-labelledby={`label-${type.value}`}
              />
              <Label
                id={`label-${type.value}`}
                htmlFor={type.value}
                className="text-sm text-foreground cursor-pointer leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
              >
                {type.label}
              </Label>
            </div>
          ))}
        </div>
      </fieldset>

      <Button 
        type="submit" 
        className="w-full bg-primary hover:opacity-90 text-primary-foreground transition-opacity focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 h-11" 
        disabled={loading}
        aria-busy={loading}
      >
        {loading ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Saving...
          </>
        ) : (
          isOnboarding ? 'Continue to Dashboard' : 'Save Changes'
        )}
      </Button>
    </form>
  );
}

