import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { TrackViewSchema } from '@/lib/validations/schemas';
import { trackProductView } from '@/lib/data/tracking';
import { ZodError } from 'zod';

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient();

    // Verify authentication
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Parse and validate request body
    const body = await req.json();
    const validatedData = TrackViewSchema.parse(body);

    // Track the product view (won't throw on error)
    await trackProductView(
      user.id,
      validatedData.productId,
      validatedData.source,
      validatedData.viewDuration,
      validatedData.deviceType
    );

    return NextResponse.json({ success: true });

  } catch (error) {
    console.error('Tracking error:', error);

    // Don't fail the request even if tracking fails
    if (error instanceof ZodError) {
      return NextResponse.json({ success: false }, { status: 200 });
    }

    return NextResponse.json({ success: false }, { status: 200 });
  }
}


