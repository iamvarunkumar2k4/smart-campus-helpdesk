import { useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { toast } from 'react-toastify'
import { apiJson } from '../../../api/Client.jsx'
import style from './staff-management.module.css'

const initialForm = {
  firstName: '',
  lastName: '',
  email: '',
  password: '',
  roleName: 'ROLE_STAFF',
}

function StaffManagement() {
  const { availableStaff, complaints, onStaffCreated } = useOutletContext()
  const [form, setForm] = useState(initialForm)
  const [saving, setSaving] = useState(false)
  const accountId = localStorage.getItem('accountId') || ''

  function getAssignedCount(staffId) {
    return complaints.filter(
      (complaint) =>
        complaint.assignedTo === staffId &&
        (complaint.status === 'Processing' || complaint.status === 'Assigned'),
    ).length
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (!accountId) {
      toast.error('Your account session is missing. Please sign in again.')
      return
    }

    setSaving(true)
    try {
      await apiJson(`/api/v1/accounts/${accountId}/users`, {
        method: 'POST',
        body: JSON.stringify(form),
      })
      toast.success('Account member added. They can now sign in with their email and password.')
      setForm({ ...initialForm })
      if (form.roleName === 'ROLE_STAFF' && onStaffCreated) {
        try {
          await onStaffCreated()
        } catch (error) {
          toast.error(`Member added, but the staff list could not be refreshed: ${error.message}`)
        }
      }
    } catch (error) {
      toast.error(error.message || 'Could not add account member.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className={style.page}>
      <div className={style.heading}>
        <div>
          <h2>User management</h2>
          <p>Add staff, student, or faculty accounts and review staff assignments.</p>
        </div>
      </div>

      <form className={style.memberForm} onSubmit={handleSubmit}>
        <h3>Add an account member</h3>
        <div className={style.formGrid}>
          <label className={style.field}>
            First name
            <input
              autoComplete="given-name"
              maxLength={120}
              onChange={(event) => setForm({ ...form, firstName: event.target.value })}
              required
              value={form.firstName}
            />
          </label>
          <label className={style.field}>
            Last name
            <input
              autoComplete="family-name"
              maxLength={120}
              onChange={(event) => setForm({ ...form, lastName: event.target.value })}
              required
              value={form.lastName}
            />
          </label>
          <label className={style.field}>
            Email
            <input
              autoComplete="email"
              maxLength={254}
              onChange={(event) => setForm({ ...form, email: event.target.value })}
              required
              type="email"
              value={form.email}
            />
          </label>
          <label className={style.field}>
            Password
            <input
              autoComplete="new-password"
              minLength={6}
              onChange={(event) => setForm({ ...form, password: event.target.value })}
              required
              type="password"
              value={form.password}
            />
          </label>
          <label className={style.field}>
            Role
            <select
              onChange={(event) => setForm({ ...form, roleName: event.target.value })}
              required
              value={form.roleName}
            >
              <option value="ROLE_STAFF">Staff</option>
              <option value="ROLE_STUDENT">Student</option>
              <option value="ROLE_FACULTY">Faculty</option>
            </select>
          </label>
        </div>
        <button className={style.submitButton} disabled={saving} type="submit">
          {saving ? 'Adding member…' : 'Add member'}
        </button>
      </form>

      <div className={style.staffHeading}>
        <h3>Staff members</h3>
        <span className={style.count}>{availableStaff.length} staff members</span>
      </div>

      {availableStaff.length === 0 ? (
        <p className={style.emptyState}>No staff members have been added to this account yet.</p>
      ) : (
        <div className={style.staffList}>
          {availableStaff.map((staff) => (
            <article className={style.staffCard} key={staff.id}>
              <div className={style.avatar} aria-hidden="true">
                {staff.name.charAt(0)}
              </div>
              <div className={style.staffInfo}>
                <h3>{staff.name}</h3>
                <p>{staff.id}</p>
              </div>
              <span className={style.department}>{staff.department}</span>
              <span className={style.workload}>
                {getAssignedCount(staff.id)} active complaints
              </span>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}

export default StaffManagement
