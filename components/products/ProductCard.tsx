'use client';

import { useState, useEffect, useRef, memo, useMemo, useCallback, lazy, Suspense } from 'react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MessageCircle, Trophy, TrendingUp, Percent, Wallet, Award, Clock } from '@/lib/icons';
import { generateProductBadges, formatAPR, formatTenure, getLoanTypeLabel } from '@/lib/badge-generator';
import type { ProductWithMatch } from '@/types/database.types';

// Lazy load the chat component to reduce initial bundle size
const ProductChatSheet = lazy(() => import('@/components/chat/ProductChatSheet').then(module => ({ default: module.ProductChatSheet })));

interface ProductCardProps {
  product: ProductWithMatch;
  isBestMatch?: boolean;
  source: 'dashboard' | 'all_products' | 'search';
  userAnnualIncome?: number | null;
}

export const ProductCard = memo(function ProductCard({ product, isBestMatch = false, source, userAnnualIncome }: ProductCardProps) {
  const [isChatOpen, setIsChatOpen] = useState(false);
  const hasTrackedRef = useRef(false);
  
  const badges = generateProductBadges(product, userAnnualIncome);

  const getDeviceType = (): 'mobile' | 'tablet' | 'desktop' => {
    if (typeof window === 'undefined') return 'desktop';
    const width = window.innerWidth;
    if (width < 768) return 'mobile';
    if (width < 1024) return 'tablet';
    return 'desktop';
  };

  const trackView = useCallback(async (duration: number) => {
    try {
      await fetch('/api/tracking/view', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: product.id,
          source,
          viewDuration: duration,
          deviceType: getDeviceType(),
        }),
      });
    } catch (error) {
      console.error('Failed to track view:', error);
    }
  }, [product.id, source]);

  useEffect(() => {
    const startTime = Date.now();
    
    return () => {
      const duration = Math.floor((Date.now() - startTime) / 1000);
      // Only track if viewed for more than 2 seconds to avoid noise
      if (duration > 2 && !hasTrackedRef.current) {
        trackView(duration);
        hasTrackedRef.current = true;
      }
    };
  }, [trackView]);

  // Memoize expensive currency formatter
  const formatCurrency = useMemo(() => {
    const formatter = new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    });
    return (amount: number) => formatter.format(amount);
  }, []);

  // Best Match card - Premium styling
  if (isBestMatch) {
    return (
      <>
        <Card className="border-2 border-accent bg-gradient-to-br from-accent/5 to-white rounded-lg p-10 shadow-[0_4px_12px_rgba(245,158,11,0.15)] hover:shadow-[0_8px_24px_rgba(245,158,11,0.25)] hover:-translate-y-1 transition-all duration-200 animate-fadeIn">
          <div className="space-y-8">
            {/* Premium Header */}
            <div className="flex flex-wrap items-center gap-3">
              <Badge className="bg-accent text-accent-foreground px-3 py-1 shadow-sm">
                <Trophy className="h-3.5 w-3.5 mr-1.5" />
                Best Match
              </Badge>
              {product.match_score !== undefined && (
                <Badge className="bg-success text-white px-3 py-1 shadow-sm">
                  <TrendingUp className="h-3.5 w-3.5 mr-1.5" />
                  {product.match_score}% Match
                </Badge>
              )}
              <Badge variant="outline" className="px-2 py-1">
                {getLoanTypeLabel(product.type)}
              </Badge>
            </div>

            {/* Title Section */}
            <div className="space-y-2">
              <h3 className="text-2xl font-bold tracking-tight">{product.name}</h3>
              <p className="text-sm text-muted-foreground">{product.bank}</p>
            </div>

            {/* Premium Stats Grid */}
            <div className="grid grid-cols-2 gap-6">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-lg bg-white shadow-sm">
                  <Percent size={20} className="text-primary" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">APR</p>
                  <p className="font-semibold text-xl">{formatAPR(product.rate_apr)}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-lg bg-white shadow-sm">
                  <Wallet size={20} className="text-primary" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Min Income</p>
                  <p className="font-semibold text-xl">{formatCurrency(product.min_income)}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-lg bg-white shadow-sm">
                  <Award size={20} className="text-primary" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Credit Score</p>
                  <p className="font-semibold text-xl">{product.min_credit_score}+</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-lg bg-white shadow-sm">
                  <Clock size={20} className="text-primary" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Tenure</p>
                  <p className="font-semibold text-xl">
                    {formatTenure(product.tenure_min_months, product.tenure_max_months)}
                  </p>
                </div>
              </div>
            </div>

            {/* Feature Badges - Max 3 */}
            {badges.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {badges.slice(0, 3).map((badge, index) => (
                  <Badge key={index} variant="secondary" className="text-[11px] px-2 py-0.5">
                    {badge.label}
                  </Badge>
                ))}
              </div>
            )}

            {/* Match Reasons */}
            {product.match_reasons && product.match_reasons.length > 0 && (
              <div className="p-4 bg-white rounded-lg border space-y-2">
                <p className="text-sm font-semibold">Why this matches you:</p>
                <ul className="space-y-1.5">
                  {product.match_reasons.slice(0, 3).map((reason, index) => (
                    <li key={index} className="text-xs text-muted-foreground leading-relaxed flex items-start">
                      <span className="text-primary mr-2 mt-0.5">•</span>
                      {reason}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Premium CTA */}
            <Button 
              onClick={() => setIsChatOpen(true)} 
              className="w-full shadow-sm hover:shadow-md h-11 transition-all duration-200"
              size="lg"
            >
              <MessageCircle className="h-4 w-4 mr-2" />
              Ask About Product
            </Button>
          </div>
        </Card>

        {isChatOpen && (
          <Suspense fallback={<div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"><div className="bg-white p-4 rounded-lg">Loading chat...</div></div>}>
            <ProductChatSheet
              product={product}
              isOpen={isChatOpen}
              onClose={() => setIsChatOpen(false)}
              userAnnualIncome={userAnnualIncome}
            />
          </Suspense>
        )}
      </>
    );
  }

  // Regular card - Premium clean design
  return (
    <>
      <Card className="p-8 bg-white shadow-[0_2px_8px_rgba(0,0,0,0.08)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.12)] hover:border-primary/20 hover:-translate-y-1 transition-all duration-200 rounded-xl animate-fadeIn">
        <div className="space-y-6">
          {/* Header */}
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-2">
              <Badge variant="outline" className="text-xs px-2 py-0.5">
                {getLoanTypeLabel(product.type)}
              </Badge>
              {product.match_score !== undefined && (
                <Badge className="bg-success text-white text-[11px] px-2 py-0.5">
                  {product.match_score}% Match
                </Badge>
              )}
            </div>
            
            <div>
              <h3 className="text-lg font-semibold leading-tight tracking-tight">{product.name}</h3>
              <p className="text-sm text-muted-foreground mt-1">{product.bank}</p>
            </div>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 gap-4">
            <div className="flex items-center gap-2">
              <Percent size={16} className="text-primary" />
              <div>
                <p className="text-xs text-muted-foreground">APR</p>
                <p className="font-semibold text-lg">{formatAPR(product.rate_apr)}</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Wallet size={16} className="text-primary" />
              <div>
                <p className="text-xs text-muted-foreground">Min Income</p>
                <p className="font-semibold text-sm">{formatCurrency(product.min_income)}</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Award size={16} className="text-primary" />
              <div>
                <p className="text-xs text-muted-foreground">Credit Score</p>
                <p className="font-semibold text-lg">{product.min_credit_score}+</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Clock size={16} className="text-primary" />
              <div>
                <p className="text-xs text-muted-foreground">Tenure</p>
                <p className="font-semibold text-sm">
                  {formatTenure(product.tenure_min_months, product.tenure_max_months)}
                </p>
              </div>
            </div>
          </div>

          {/* Feature Badges - Max 3 */}
          {badges.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {badges.slice(0, 3).map((badge, index) => (
                <Badge key={index} variant="secondary" className="text-[11px] px-2 py-0.5">
                  {badge.label}
                </Badge>
              ))}
            </div>
          )}

          {/* CTA */}
          <Button 
            onClick={() => setIsChatOpen(true)} 
            className="w-full shadow-sm hover:shadow-md h-11 transition-all duration-200"
          >
            <MessageCircle className="h-4 w-4 mr-2" />
            Ask About Product
          </Button>
        </div>
      </Card>

      {isChatOpen && (
        <Suspense fallback={<div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"><div className="bg-white p-4 rounded-lg">Loading chat...</div></div>}>
          <ProductChatSheet
            product={product}
            isOpen={isChatOpen}
            onClose={() => setIsChatOpen(false)}
            userAnnualIncome={userAnnualIncome}
          />
        </Suspense>
      )}
    </>
  );
}, (prevProps, nextProps) => {
  // Custom comparison - only re-render if product actually changed
  return (
    prevProps.product.id === nextProps.product.id &&
    prevProps.isBestMatch === nextProps.isBestMatch &&
    prevProps.source === nextProps.source &&
    prevProps.userAnnualIncome === nextProps.userAnnualIncome
  );
});

ProductCard.displayName = 'ProductCard';
