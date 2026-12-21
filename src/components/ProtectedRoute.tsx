
import { Navigate, Outlet } from 'react-router-dom'

function ProtectedRoute() {
  const token = sessionStorage.getItem('clinicflow_token')

  if (!token) {
    return <Navigate to="/login" replace />
  }

  return <Outlet />
}

export default ProtectedRoute
