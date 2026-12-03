import { useEffect } from 'react'
import { toast } from 'react-toastify'
import { useNavigate } from 'react-router-dom'
import style from './logout.module.css'

function Logout() {
  const navigate = useNavigate()

  useEffect(() => {
    ;['jwt', 'role', 'userId', 'accountId'].forEach((key) => localStorage.removeItem(key))
    toast.success('You have been signed out.', { toastId: 'logout' })
    navigate('/', { replace: true })
  }, [navigate])

  return (
    <section className={style.page}>
      <div aria-hidden="true" className={style.icon}>
        ↪
      </div>
      <h2>Signing out</h2>
      <p>Your session is being cleared. Returning to sign in…</p>
    </section>
  )
}

export default Logout
