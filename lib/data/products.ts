import { createClient } from '@/lib/supabase/server';
import type { Product, ProductWithMatch, TopProductForUser } from '@/types/database.types';

/**
 * Get top personalized products for a user using the database function
 */
export async function getTopProductsForUser(
  userId: string,
  limit: number = 5
): Promise<ProductWithMatch[]> {
  const supabase = await createClient();

  // First, ensure matches are calculated (call database function)
  // This will calculate matches if they don't exist or are outdated
  // @ts-ignore - RPC function exists in database but not in generated types
  const { error: rpcError } = await supabase.rpc('recalculate_user_matches', {
    p_user_id: userId,
  });

  if (rpcError) {
    console.error('Error calculating matches:', rpcError);
    // Continue anyway - might have cached matches
  }

  // Now fetch the top products with match data
  const { data, error } = await supabase
    .from('user_product_matches')
    .select(`
      match_score,
      match_reasons,
      is_eligible,
      product:products (*)
    `)
    .eq('user_id', userId)
    .eq('is_eligible', true)
    .order('match_score', { ascending: false })
    .limit(limit);

  if (error) {
    throw new Error(`Failed to fetch top products: ${error.message}`);
  }

  if (!data || data.length === 0) {
    return [];
  }

  // Transform the data to ProductWithMatch format
  return data.map((item: any) => ({
    ...item.product,
    match_score: item.match_score,
    match_reasons: item.match_reasons,
    is_eligible: item.is_eligible,
  }));
}

/**
 * Get all active products with optional filters
 */
export async function getAllProducts(filters?: {
  bank?: string;
  type?: string;
  minApr?: number;
  maxApr?: number;
  minIncome?: number;
  maxIncome?: number;
  minCreditScore?: number;
}): Promise<Product[]> {
  const supabase = await createClient();

  let query = supabase
    .from('products')
    .select('*')
    .is('deleted_at', null)
    .order('rate_apr', { ascending: true });

  // Apply filters if provided
  if (filters?.bank) {
    query = query.ilike('bank', `%${filters.bank}%`);
  }

  if (filters?.type) {
    query = query.eq('type', filters.type);
  }

  if (filters?.minApr !== undefined) {
    query = query.gte('rate_apr', filters.minApr);
  }

  if (filters?.maxApr !== undefined) {
    query = query.lte('rate_apr', filters.maxApr);
  }

  if (filters?.minIncome !== undefined) {
    query = query.lte('min_income', filters.minIncome);
  }

  if (filters?.minCreditScore !== undefined) {
    query = query.lte('min_credit_score', filters.minCreditScore);
  }

  const { data, error } = await query;

  if (error) {
    throw new Error(`Failed to fetch products: ${error.message}`);
  }

  return data || [];
}

/**
 * Get a single product by ID
 */
export async function getProductById(productId: string): Promise<Product | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('products')
    .select('*')
    .eq('id', productId)
    .single();

  if (error) {
    console.error('Error fetching product:', error);
    return null;
  }

  return data;
}

