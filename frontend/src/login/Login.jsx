import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { apiClient } from '../api/Client.jsx'
import style from './login.module.css'

const dashboardPaths = {
  ROLE_ADMIN: '/admin-dashboard',
  ROLE_STAFF: '/staff-dashboard',
  ROLE_FACULTY: '/faculty-dashboard',
  ROLE_STUDENT: '/student-dashboard',
}

function Login() {
  const [userId, setUserId] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  function handleUserIdChange(event) {
    setUserId(event.target.value)
  }

  function handlePasswordChange(event) {
    setPassword(event.target.value)
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setLoading(true)
    try {
      const response = await apiClient.post('/api/v1/auth/login', {
        username: userId.trim(),
        password,
      })
      const result = response.data

      const dashboardPath = dashboardPaths[result?.role]
      if (!result?.token || !dashboardPath) {
        throw new Error('The server returned an invalid sign-in response.')
      }

      localStorage.setItem('jwt', result.token)
      localStorage.setItem('role', result.role)
      localStorage.setItem('userId', String(result.userId))
      localStorage.setItem('accountId', String(result.accountId))
      navigate(dashboardPath, { replace: true })
    } catch (loginError) {
      setError(
        !loginError.response
          ? 'Could not connect to the API. Check that the backend is running.'
          : loginError.response?.data?.error?.message || loginError.message || 'Sign in failed.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className={style.page}>
      <section className={style.loginCard}>
        <div className={style.brandMark} aria-hidden="true">
          S
        </div>
        <p className={style.eyebrow}>WELCOME BACK</p>
        <h1 className={style.title}>Sign in to your account</h1>

        {error && <p className={style.error} role="alert">{error}</p>}

        <form className={style.form} onSubmit={handleSubmit}>
          <div className={style.field}>
            <label htmlFor="userId">Email</label>
            <input
              autoComplete="username"
              id="userId"
              name="userId"
              onChange={handleUserIdChange}
              placeholder="Enter your email"
              required
              type="email"
              value={userId}
            />
          </div>

          <div className={style.field}>
            <label htmlFor="password">Password</label>
            <input
              autoComplete="current-password"
              id="password"
              name="password"
              onChange={handlePasswordChange}
              placeholder="Enter your password"
              required
              type="password"
              value={password}
            />
          </div>

          <button className={style.submitButton} disabled={loading} type="submit">
            {loading ? 'Signing in…' : 'Sign in'}
            <span aria-hidden="true">→</span>
          </button>
        </form>
      </section>
    </main>
  )
}

export default Login
