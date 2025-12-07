import type { Product, ProductBadge } from '@/types';

/**
 * Generates dynamic badges for a loan product based on its properties.
 * Returns 3-5 badges with appropriate colors and variants.
 */
export function generateProductBadges(product: Product): ProductBadge[] {
  const badges: ProductBadge[] = [];

  // Low APR badge (green) - if APR is below 10%
  if (product.rate_apr < 10) {
    badges.push({
      label: 'Low APR',
      variant: 'default',
      colorClass: 'bg-emerald-100 text-emerald-800 hover:bg-emerald-100',
    });
  }

  // No Prepayment Fee badge (green) - if prepayment is allowed
  if (product.prepayment_allowed) {
    badges.push({
      label: 'No Prepayment Fee',
      variant: 'default',
      colorClass: 'bg-emerald-100 text-emerald-800 hover:bg-emerald-100',
    });
  }

  // Fast Disbursal badge (green) - if disbursal speed is fast
  if (product.disbursal_speed === 'fast') {
    badges.push({
      label: 'Fast Disbursal',
      variant: 'default',
      colorClass: 'bg-emerald-100 text-emerald-800 hover:bg-emerald-100',
    });
  }

  // Low Docs badge (green) - if documentation level is minimal
  if (product.docs_level === 'minimal') {
    badges.push({
      label: 'Low Docs',
      variant: 'default',
      colorClass: 'bg-emerald-100 text-emerald-800 hover:bg-emerald-100',
    });
  }

  // Flexible Tenure badge (blue) - if max tenure is 60+ months
  if (product.tenure_max_months >= 60) {
    badges.push({
      label: 'Flexible Tenure',
      variant: 'secondary',
      colorClass: 'bg-blue-100 text-blue-800 hover:bg-blue-100',
    });
  }

  // Minimum Income badge (blue) - always show
  badges.push({
    label: `Salary ≥ ₹${formatIndianCurrency(product.min_income)}`,
    variant: 'secondary',
    colorClass: 'bg-blue-100 text-blue-800 hover:bg-blue-100',
  });

  // Minimum Credit Score badge (blue) - always show
  badges.push({
    label: `Credit Score ≥ ${product.min_credit_score}`,
    variant: 'secondary',
    colorClass: 'bg-blue-100 text-blue-800 hover:bg-blue-100',
  });

  // Limited Time Offer badge (orange) - show based on date (first week of month)
  const dayOfMonth = new Date().getDate();
  if (dayOfMonth <= 7) {
    badges.push({
      label: 'Limited Time Offer',
      variant: 'outline',
      colorClass: 'bg-amber-100 text-amber-800 border-amber-300 hover:bg-amber-100',
    });
  }

  // Return 3-5 badges, prioritizing the most relevant ones
  return badges.slice(0, 5);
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

