import { createClient } from '@supabase/supabase-js'
import { getRequiredEnv } from '@/lib/env'

export function createAdminSupabaseClient() {
  const url = getRequiredEnv('NEXT_PUBLIC_SUPABASE_URL')
  const serviceRoleKey = getRequiredEnv('SUPABASE_SERVICE_ROLE_KEY')
  const looksLikeJwt = serviceRoleKey.split('.').length === 3
  const looksLikeSecretKey = serviceRoleKey.startsWith('sb_secret_')
  if (!looksLikeJwt && !looksLikeSecretKey) {
    throw new Error('SUPABASE_SERVICE_ROLE_KEY tidak valid. Gunakan Service Role key dari Supabase Dashboard (bukan UUID).')
  }
  return createClient(url, serviceRoleKey)
}
