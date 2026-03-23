import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { getAccessToken } from '@/lib/authToken'

export function RequireAuth() {
  const loc = useLocation()
  const token = getAccessToken()
  if (!token) {
    return <Navigate to="/login" replace state={{ from: loc.pathname }} />
  }
  return <Outlet />
}
