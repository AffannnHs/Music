import type { Role } from '@/lib/types'
import { createRouteSupabaseClient } from '@/lib/supabase/route'
import { HttpError } from '@/lib/httpError'
import { SUPER_ADMIN_EMAIL } from '@/lib/config'

export async function getAuthedUser() {
  const supabase = await createRouteSupabaseClient()
  const { data, error } = await supabase.auth.getUser()
  if (error) {
    if (error.message === 'Auth session missing!') return null
    throw error
  }
  return data.user
}

export async function requireUser() {
  const user = await getAuthedUser()
  if (!user) {
    throw new HttpError(401, 'Unauthorized')
  }
  return user
}

export async function requireRole(required: Role) {
  const supabase = await createRouteSupabaseClient()
  const { data: userData, error: userErr } = await supabase.auth.getUser()
  if (userErr) {
    if (userErr.message === 'Auth session missing!') {
      throw new HttpError(401, 'Unauthorized')
    }
    throw userErr
  }
  if (!userData.user) {
    throw new HttpError(401, 'Unauthorized')
  }

  const isHardcodedSuperAdmin =
    (userData.user.email ?? '').toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase()
  if (isHardcodedSuperAdmin) {
    return { user: userData.user, role: 'super_admin' as Role }
  }

  const { data: profile, error: profileErr } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', userData.user.id)
    .single()

  if (profileErr) throw profileErr
  if (!profile || profile.role !== required) {
    throw new HttpError(403, 'Forbidden')
  }

  return { user: userData.user, role: profile.role as Role }
}
