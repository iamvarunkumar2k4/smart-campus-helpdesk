import { Navigate, Outlet } from 'react-router-dom'

function RequireRole({ allowedRoles }) {
  const token = localStorage.getItem('jwt')
  const role = localStorage.getItem('role')

  if (!token || !allowedRoles.includes(role)) {
    return <Navigate replace to="/" />
  }

  return <Outlet />
}

export default RequireRole
