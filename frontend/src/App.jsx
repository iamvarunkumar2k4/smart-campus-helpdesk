import { Navigate, Route, Routes } from 'react-router-dom'
import { ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import RequireRole from './auth/RequireRole.jsx'
import Dashboard from './dashboard/Dashboard.jsx'
import Logout from './dashboard/logout/Logout.jsx'
import AdminProfile from './dashboard/admin-dashboard/profile/AdminProfile.jsx'
import AllComplaints from './dashboard/admin-dashboard/all-complaints/AllComplaints.jsx'
import AssignComplaints from './dashboard/admin-dashboard/assign-complaints/AssignComplaints.jsx'
import StaffManagement from './dashboard/admin-dashboard/staff-management/StaffManagement.jsx'
import CampusSetup from './dashboard/admin-dashboard/campus-setup/CampusSetup.jsx'
import AssignedComplaints from './dashboard/staff-dashboard/assigned-complaints/AssignedComplaints.jsx'
import NewComplaints from './dashboard/staff-dashboard/new-complaints/NewComplaints.jsx'
import StaffProfile from './dashboard/staff-dashboard/profile/StaffProfile.jsx'
import MyComplaints from './dashboard/student,faculty-dashboard/my-complaints/MyComplaints.jsx'
import Profile from './dashboard/student,faculty-dashboard/profile/Profile.jsx'
import RaiseComplaint from './dashboard/student,faculty-dashboard/raise-complaint/RaiseComplaint.jsx'
import ChangePassword from './dashboard/change-password/ChangePassword.jsx'
import Login from './login/Login.jsx'
import InstallPrompt from './pwa/InstallPrompt.jsx'

function App() {
  return (
    <>
      <Routes>
        <Route element={<Login />} path="/" />

        <Route element={<RequireRole allowedRoles={['ROLE_ADMIN']} />}>
          <Route element={<Dashboard role="admin" />} path="/admin-dashboard">
            <Route element={<Navigate replace to="all-complaints" />} index />
            <Route element={<AssignComplaints />} path="assign-complaints" />
            <Route element={<AllComplaints />} path="all-complaints" />
            <Route element={<StaffManagement />} path="staff-management" />
            <Route element={<CampusSetup />} path="campus-setup" />
            <Route element={<AdminProfile />} path="profile" />
            <Route element={<ChangePassword />} path="change-password" />
          </Route>
        </Route>

        <Route element={<RequireRole allowedRoles={['ROLE_STAFF']} />}>
          <Route element={<Dashboard role="staff" />} path="/staff-dashboard">
            <Route element={<NewComplaints />} index />
            <Route element={<NewComplaints />} path="new-complaints" />
            <Route element={<AssignedComplaints />} path="assigned-complaints" />
            <Route element={<StaffProfile />} path="profile" />
            <Route element={<ChangePassword />} path="change-password" />
            <Route element={<Navigate replace to="/logout" />} path="logout" />
          </Route>
        </Route>

        <Route element={<RequireRole allowedRoles={['ROLE_FACULTY']} />}>
          <Route element={<Dashboard role="faculty" />} path="/faculty-dashboard">
            <Route element={<Navigate replace to="raise-complaint" />} index />
            <Route element={<RaiseComplaint />} path="raise-complaint" />
            <Route element={<MyComplaints />} path="my-complaints" />
            <Route element={<Profile />} path="profile" />
            <Route element={<ChangePassword />} path="change-password" />
            <Route element={<Navigate replace to="/logout" />} path="logout" />
          </Route>
        </Route>

        <Route element={<RequireRole allowedRoles={['ROLE_STUDENT']} />}>
          <Route element={<Dashboard role="student" />} path="/student-dashboard">
            <Route element={<RaiseComplaint />} path="raise-complaint" />
            <Route element={<MyComplaints />} path="my-complaints" />
            <Route element={<Profile />} path="profile" />
            <Route element={<ChangePassword />} path="change-password" />
            <Route element={<Navigate replace to="/logout" />} path="logout" />
            <Route element={<MyComplaints />} index />
          </Route>
        </Route>

        <Route element={<Logout />} path="/logout" />
        <Route element={<Navigate replace to="/" />} path="*" />
      </Routes>
      <ToastContainer autoClose={3500} position="top-center" />
      <InstallPrompt />
    </>
  )
}

export default App
