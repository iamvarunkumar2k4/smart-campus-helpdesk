import { useOutletContext } from 'react-router-dom'
import style from './admin-profile.module.css'

function AdminProfile() {
  const { userId, profile } = useOutletContext()

  return (
    <section className={style.page}>
      <div className={style.heading}>
        <div>
          <h2>Profile</h2>
          <p>Your administrator account information.</p>
        </div>
      </div>

      <div className={style.profileCard}>
        <div className={style.avatar} aria-hidden="true">
          <img src="/Sample_User_Icon.png" alt="" />
        </div>
        <div className={style.details}>
          <div className={style.field}>
            <span className={style.label}>Name</span>
            <span className={style.value}>{profile.name || 'Not provided'}</span>
          </div>
          <div className={style.field}>
            <span className={style.label}>Role</span>
            <span className={style.value}>Administrator</span>
          </div>
          <div className={style.field}>
            <span className={style.label}>Account ID</span>
            <span className={style.value}>{userId}</span>
          </div>
          <div className={style.field}>
            <span className={style.label}>Email</span>
            <span className={style.value}>{profile.email || 'Not provided'}</span>
          </div>
        </div>
      </div>
    </section>
  )
}

export default AdminProfile
