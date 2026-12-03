
import { NavLink, Link } from 'react-router-dom'
import style from './sidebar.module.css'

function Sidebar({ role }) {
  const roleName = role.charAt(0).toUpperCase() + role.slice(1)
  const dashboardPath = `/${role}-dashboard`
  const studentLinks = [
    { label: 'Raise Complaint', path: `${dashboardPath}/raise-complaint` },
    { label: 'My Complaints', path: `${dashboardPath}/my-complaints` },
    { label: 'Profile', path: `${dashboardPath}/profile` },
    { label: 'Change Password', path: `${dashboardPath}/change-password` },
    { label: 'Logout', path: '/logout' },
  ]

  const facultyLinks = [
    { label: 'Raise Complaint', path: `${dashboardPath}/raise-complaint` },
    { label: 'My Complaints', path: `${dashboardPath}/my-complaints` },
    { label: 'Profile', path: `${dashboardPath}/profile` },
    { label: 'Change Password', path: `${dashboardPath}/change-password` },
    { label: 'Logout', path: '/logout' },
  ]

  const staffLinks = [
    { label: 'New Complaints', path: dashboardPath },
    { label: 'Assigned Complaints', path: `${dashboardPath}/assigned-complaints` },
    { label: 'Profile', path: `${dashboardPath}/profile` },
    { label: 'Change Password', path: `${dashboardPath}/change-password` },
    { label: 'Logout', path: '/logout' },
  ]

  const adminLinks = [
    { label: 'Assign Complaints', path: `${dashboardPath}/assign-complaints` },
    { label: 'All Complaints', path: `${dashboardPath}/all-complaints` },
    { label: 'User Management', path: `${dashboardPath}/staff-management` },
    { label: 'Campus Setup', path: `${dashboardPath}/campus-setup` },
    { label: 'Profile', path: `${dashboardPath}/profile` },
    { label: 'Change Password', path: `${dashboardPath}/change-password` },
    { label: 'Logout', path: '/logout' },
  ]

  // Select links according to role
  let navigationLinks = []

  if (role === 'student') {
    navigationLinks = studentLinks
  }
  else if (role === 'faculty') {
    navigationLinks = facultyLinks
  }
  else if (role === 'staff') {
    navigationLinks = staffLinks
  }
  else if (role === 'admin') {
    navigationLinks = adminLinks
  }

  return (
    <aside className={style.sidebar}>

      <div className={style.brand}>
        Campus Helpdesk
      </div>

      <div className={style.sectionLabel}>MENU</div>

      <nav aria-label="Dashboard navigation" className={style.navigation}>
        {navigationLinks.map((item) => (
          item.label === 'Logout' ? (
            <Link
              className={style.navLink}
              key={item.path}
              to={item.path}
            >
              {item.label}
            </Link>
          ) : (
            <NavLink
              className={({ isActive }) =>
                isActive
                  ? `${style.navLink} ${style.active}`
                  : style.navLink
              }
              end={item.path === dashboardPath}
              key={item.path}
              to={item.path}
            >
              {item.label}
            </NavLink>
          )
        ))}
      </nav>

      <div className={style.sidebarFooter}>
        <div className={style.roleBadge}>
          <span className={style.avatar} aria-hidden="true">
            <img src="/Sample_User_Icon.png" alt="" />
          </span>
          <span>
            <strong>{roleName}</strong>
          </span>
        </div>
      </div>
    </aside>
  )
}

export default Sidebar
