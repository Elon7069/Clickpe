import { createClient } from '@/lib/supabase/server';

/**
 * Track a product view in the database
 */
export async function trackProductView(
  userId: string,
  productId: string,
  source: 'dashboard' | 'all_products' | 'search',
  viewDuration?: number,
  deviceType?: 'mobile' | 'tablet' | 'desktop'
): Promise<void> {
  const supabase = await createClient();

  const { error } = await supabase
    .from('user_product_views')
    .insert({
      user_id: userId,
      product_id: productId,
      source,
      view_duration_seconds: viewDuration || null,
      device_type: deviceType || null,
    } as any);

  if (error) {
    // Log but don't throw - tracking failures shouldn't break the app
    console.error('Error tracking product view:', error);
  }
}


