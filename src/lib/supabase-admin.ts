'use client';

import { createClient, type SupabaseClient, type User } from '@supabase/supabase-js';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? '';
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? '';

let adminClient: SupabaseClient | null = null;

/**
 * Client Supabase dengan session persistence untuk kebutuhan dashboard admin.
 * Memakai NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY.
 */
export function getAdminClient(): SupabaseClient {
  if (!adminClient) {
    if (!url || !key) {
      throw new Error('Supabase URL atau Publishable Key belum dikonfigurasi di environment');
    }
    adminClient = createClient(url, key, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });
  }
  return adminClient;
}

/**
 * Cek apakah user yang login saat ini tercatat di tabel public.admins
 */
export async function checkIsAdmin(supabase: SupabaseClient): Promise<boolean> {
  try {
    const { data, error } = await supabase.rpc('is_admin');
    if (error) {
      // Fallback: cek manual ke tabel admins
      const { data: userRes } = await supabase.auth.getUser();
      if (!userRes.user) return false;
      const { data: adminRows, error: adminErr } = await supabase
        .from('admins')
        .select('user_id')
        .eq('user_id', userRes.user.id)
        .maybeSingle();
      if (adminErr || !adminRows) return false;
      return true;
    }
    return Boolean(data);
  } catch {
    return false;
  }
}
