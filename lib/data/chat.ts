import { createClient } from '@/lib/supabase/server';
import type { AIChatMessage } from '@/types/database.types';

/**
 * Get chat messages for a specific session
 */
export async function getChatMessages(
  sessionId: string,
  limit: number = 50
): Promise<AIChatMessage[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('ai_chat_messages')
    .select('id, user_id, product_id, session_id, role, content, created_at')
    .eq('session_id', sessionId)
    .order('created_at', { ascending: true })
    .limit(limit);

  if (error) {
    throw new Error(`Failed to fetch chat messages: ${error.message}`);
  }

  return data || [];
}

/**
 * Save a chat message (user or assistant) to the database
 */
export async function saveChatMessage(
  userId: string,
  productId: string,
  sessionId: string,
  role: 'user' | 'assistant',
  content: string
): Promise<AIChatMessage> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('ai_chat_messages')
    .insert({
      user_id: userId,
      product_id: productId,
      session_id: sessionId,
      role,
      content,
    } as any)
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to save chat message: ${error.message}`);
  }

  return data as AIChatMessage;
}


