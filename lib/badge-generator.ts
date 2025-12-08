import type { Product, ProductBadge } from '@/types';

/**
 * Generates dynamic badges for a loan product based on its properties.
 * Returns 3-5 badges with appropriate colors and variants.
 * @param product - The product to generate badges for
 * @param userAnnualIncome - The user's annual income (optional)
 */
export function generateProductBadges(product: Product, userAnnualIncome?: number | null): ProductBadge[] {
  const badges: ProductBadge[] = [];

  // Best for Your Budget badge - if user's monthly income is < ₹20,000
  // and product min_income is suitable (within 1.5x of monthly income)
  if (userAnnualIncome) {
    const monthlyIncome = userAnnualIncome / 12;
    if (monthlyIncome < 20000 && product.min_income <= monthlyIncome * 1.5) {
      badges.push({
        label: 'Best for Your Budget',
        variant: 'default',
        colorClass: 'bg-green-600 hover:bg-green-700 text-white',
      });
    }
  }

  // Low APR badge (gray secondary) - if APR is below 10%
  if (product.rate_apr < 10) {
    badges.push({
      label: 'Low APR',
      variant: 'secondary',
      colorClass: '',
    });
  }

  // No Prepayment Fee badge (gray secondary) - if prepayment is allowed
  if (product.prepayment_allowed) {
    badges.push({
      label: 'No Prepayment Fee',
      variant: 'secondary',
      colorClass: '',
    });
  }

  // Fast Disbursal badge (gray secondary) - if disbursal speed is fast
  if (product.disbursal_speed === 'fast') {
    badges.push({
      label: 'Fast Disbursal',
      variant: 'secondary',
      colorClass: '',
    });
  }

  // Low Docs badge (gray secondary) - if documentation level is minimal
  if (product.docs_level === 'minimal') {
    badges.push({
      label: 'Low Docs',
      variant: 'secondary',
      colorClass: '',
    });
  }

  // Flexible Tenure badge (gray secondary) - if max tenure is 60+ months
  if (product.tenure_max_months >= 60) {
    badges.push({
      label: 'Flexible Tenure',
      variant: 'secondary',
      colorClass: '',
    });
  }

  // Minimum Income badge (gray secondary) - always show
  badges.push({
    label: `Salary ≥ ₹${formatIndianCurrency(product.min_income)}`,
    variant: 'secondary',
    colorClass: '',
  });

  // Minimum Credit Score badge (gray secondary) - always show
  badges.push({
    label: `Credit Score ≥ ${product.min_credit_score}`,
    variant: 'secondary',
    colorClass: '',
  });

  // Return max 4 badges for regular cards
  return badges.slice(0, 4);
}

/**
 * Formats a number in Indian currency format (lakhs, crores)
 */
function formatIndianCurrency(amount: number): string {
  if (amount >= 10000000) {
    // Crores
    return `${(amount / 10000000).toFixed(1)}Cr`;
  } else if (amount >= 100000) {
    // Lakhs
    return `${(amount / 100000).toFixed(1)}L`;
  } else if (amount >= 1000) {
    // Thousands
    return `${(amount / 1000).toFixed(0)}K`;
  }
  return amount.toString();
}

/**
 * Get the loan type display label
 */
export function getLoanTypeLabel(type: Product['type']): string {
  const labels: Record<Product['type'], string> = {
    personal: 'Personal Loan',
    education: 'Education Loan',
    vehicle: 'Vehicle Loan',
    home: 'Home Loan',
    credit_line: 'Credit Line',
    debt_consolidation: 'Debt Consolidation',
  };
  return labels[type];
}

/**
 * Get the disbursal speed display label
 */
export function getDisbursalLabel(speed: Product['disbursal_speed']): string {
  const labels: Record<Product['disbursal_speed'], string> = {
    fast: 'Same Day',
    standard: '2-3 Days',
    slow: '5-7 Days',
  };
  return labels[speed];
}

/**
 * Format APR percentage
 */
export function formatAPR(apr: number): string {
  return `${apr.toFixed(2)}%`;
}

/**
 * Format tenure range
 */
export function formatTenure(minMonths: number, maxMonths: number): string {
  const minYears = Math.floor(minMonths / 12);
  const maxYears = Math.floor(maxMonths / 12);
  
  if (minYears === maxYears) {
    return `${minYears} year${minYears > 1 ? 's' : ''}`;
  }
  
  return `${minYears}-${maxYears} years`;
}


