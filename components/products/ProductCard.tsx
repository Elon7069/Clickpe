'use client';

import { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MessageCircle, Trophy, Percent, Calendar, Wallet, CreditCard, TrendingUp } from 'lucide-react';
import { generateProductBadges, formatAPR, formatTenure, getLoanTypeLabel } from '@/lib/badge-generator';
import { ProductChatSheet } from '@/components/chat/ProductChatSheet';
import type { ProductWithMatch } from '@/types/database.types';

interface ProductCardProps {
  product: ProductWithMatch;
  isBestMatch?: boolean;
  source: 'dashboard' | 'all_products' | 'search';
}

export function ProductCard({ product, isBestMatch = false, source }: ProductCardProps) {
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [viewStartTime] = useState<number>(() => Date.now());
  const hasTrackedRef = useRef(false);
  
  const badges = generateProductBadges(product);

  // Helper to determine device type
  const getDeviceType = (): 'mobile' | 'tablet' | 'desktop' => {
    if (typeof window === 'undefined') return 'desktop';
    const width = window.innerWidth;
    if (width < 768) return 'mobile';
    if (width < 1024) return 'tablet';
    return 'desktop';
  };

  // Track product view on mount and unmount
  useEffect(() => {
    // Track initial view
    if (!hasTrackedRef.current) {
      trackView(0);
      hasTrackedRef.current = true;
    }

    // Track view duration on unmount
    return () => {
      const duration = Math.floor((Date.now() - viewStartTime) / 1000);
      trackView(duration);
    };
  }, [product.id, viewStartTime, source]);

  const trackView = async (duration: number) => {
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
      // Silently fail - tracking shouldn't break the UI
      console.error('Failed to track view:', error);
    }
  };

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <>
      <Card
        className={`group relative overflow-hidden transition-all duration-200 hover:shadow-lg hover:-translate-y-1 ${
          isBestMatch
            ? 'border-2 border-amber-400 bg-gradient-to-br from-amber-50 to-white shadow-amber-100/50'
            : 'border border-gray-200 bg-white'
        }`}
      >
        {/* Best Match Badge */}
        {isBestMatch && (
          <div className="absolute top-0 left-0 right-0 bg-gradient-to-r from-amber-500 to-amber-400 text-white text-sm font-semibold py-1.5 px-4 flex items-center justify-center gap-2">
            <Trophy className="h-4 w-4" />
            Best Match
          </div>
        )}

        <CardHeader className={`pb-3 ${isBestMatch ? 'pt-12' : 'pt-6'}`}>
          {/* Match Score Badge */}
          {product.match_score !== undefined && (
            <div className="mb-2">
              <Badge className="bg-emerald-500 hover:bg-emerald-600 text-white flex items-center gap-1 w-fit">
                <TrendingUp className="h-3 w-3" />
                {product.match_score}% Match
              </Badge>
            </div>
          )}

          {/* Loan Type Tag */}
          <div className="mb-2">
            <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-200 text-xs">
              {getLoanTypeLabel(product.type)}
            </Badge>
          </div>

          {/* Product Name & Bank */}
          <h3 className={`font-bold text-[#111827] leading-tight ${isBestMatch ? 'text-xl' : 'text-lg'}`}>
            {product.name}
          </h3>
          <p className="text-sm text-[#6B7280] mt-1">{product.bank}</p>
        </CardHeader>

        <CardContent className="pb-4">
          {/* Key Stats Grid */}
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-lg bg-blue-50">
                <Percent className="h-4 w-4 text-[#2563EB]" />
              </div>
              <div>
                <p className="text-xs text-[#6B7280]">APR</p>
                <p className="font-semibold text-[#111827]">{formatAPR(product.rate_apr)}</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="p-2 rounded-lg bg-emerald-50">
                <Wallet className="h-4 w-4 text-emerald-600" />
              </div>
              <div>
                <p className="text-xs text-[#6B7280]">Min Income</p>
                <p className="font-semibold text-[#111827]">{formatCurrency(product.min_income)}</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="p-2 rounded-lg bg-purple-50">
                <CreditCard className="h-4 w-4 text-purple-600" />
              </div>
              <div>
                <p className="text-xs text-[#6B7280]">Credit Score</p>
                <p className="font-semibold text-[#111827]">{product.min_credit_score}+</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="p-2 rounded-lg bg-amber-50">
                <Calendar className="h-4 w-4 text-amber-600" />
              </div>
              <div>
                <p className="text-xs text-[#6B7280]">Tenure</p>
                <p className="font-semibold text-[#111827]">
                  {formatTenure(product.tenure_min_months, product.tenure_max_months)}
                </p>
              </div>
            </div>
          </div>

          {/* Dynamic Badges */}
          <div className="flex flex-wrap gap-2 mb-4">
            {badges.slice(0, isBestMatch ? 5 : 3).map((badge, index) => (
              <Badge
                key={index}
                variant={badge.variant}
                className={`text-xs ${badge.colorClass}`}
              >
                {badge.label}
              </Badge>
            ))}
          </div>

          {/* Match Reasons */}
          {product.match_reasons && product.match_reasons.length > 0 && (
            <div className="mb-4 p-3 bg-emerald-50 rounded-lg border border-emerald-100">
              <p className="text-sm font-medium text-emerald-900 mb-2">
                Why this matches you:
              </p>
              <ul className="space-y-1">
                {product.match_reasons.slice(0, 3).map((reason, index) => (
                  <li key={index} className="text-sm text-emerald-800 flex items-start">
                    <span className="text-emerald-600 mr-2">•</span>
                    {reason}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Summary */}
          <p className="text-sm text-[#6B7280] line-clamp-2">{product.summary}</p>
        </CardContent>

        <CardFooter className="pt-0 pb-6">
          <Button
            onClick={() => setIsChatOpen(true)}
            className={`w-full ${
              isBestMatch
                ? 'bg-amber-500 hover:bg-amber-600 text-white'
                : 'bg-[#2563EB] hover:bg-[#1d4ed8] text-white'
            }`}
          >
            <MessageCircle className="h-4 w-4 mr-2" />
            Ask About Product
          </Button>
        </CardFooter>
      </Card>

      {/* Chat Sheet */}
      <ProductChatSheet
        product={product}
        isOpen={isChatOpen}
        onClose={() => setIsChatOpen(false)}
      />
    </>
  );
}

