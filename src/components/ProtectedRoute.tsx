
import { Navigate, Outlet } from 'react-router-dom'
import { getUserRole, type UserRole } from '../services/authService'

interface ProtectedRouteProps {
  allowedRoles: UserRole[]
}

function ProtectedRoute({ allowedRoles }: ProtectedRouteProps) {
  const token = sessionStorage.getItem('clinicflow_token')

  if (!token) {
    return <Navigate to="/login" replace />
  }

  const role = getUserRole(token)

  if (!role) {
    sessionStorage.removeItem('clinicflow_token')
    return <Navigate to="/login" replace />
  }

  if (!allowedRoles.includes(role)) {
    const destination =
      role === 'ADMIN' ? '/admin' : '/recepcionista'

    return <Navigate to={destination} replace />
  }

  return <Outlet />
}

export default ProtectedRoute
