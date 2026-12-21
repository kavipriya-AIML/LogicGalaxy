import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { config, isSupabaseAdminConfigured } from './config.js';

let adminClient: SupabaseClient | null = null;

if (isSupabaseAdminConfigured) {
  adminClient = createClient(config.supabaseUrl, config.supabaseServiceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
} else {
  console.warn(
    '[LogicGalaxy API] SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY is not set. Protected database routes will return 503 until configured.'
  );
}

export function getSupabaseAdmin(): SupabaseClient | null {
  return adminClient;
}
