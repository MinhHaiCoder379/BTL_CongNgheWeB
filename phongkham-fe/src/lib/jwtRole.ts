export type AppRole = 'Owner' | 'Staff'

function decodePayload(token: string): Record<string, unknown> | null {
  try {
    const part = token.split('.')[1]
    if (!part) return null
    const json = atob(part.replace(/-/g, '+').replace(/_/g, '/'))
    return JSON.parse(json) as Record<string, unknown>
  } catch {
    return null
  }
}

const ROLE_CLAIM = 'http://schemas.microsoft.com/ws/2008/06/identity/claims/role'

export function getRoleFromToken(token: string | null): AppRole | null {
  if (!token) return null
  const p = decodePayload(token)
  if (!p) return null
  const r = (p.role as string) || (p[ROLE_CLAIM] as string) || null
  if (r === 'Owner' || r === 'Staff') return r
  return null
}

export function isOwnerToken(token: string | null): boolean {
  return getRoleFromToken(token) === 'Owner'
}
