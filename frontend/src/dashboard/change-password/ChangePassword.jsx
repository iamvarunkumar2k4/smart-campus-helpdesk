import { useState } from 'react'
import { apiJson } from '../../api/Client.jsx'
import style from './change-password.module.css'

function ChangePassword() {
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [passwordMessage, setPasswordMessage] = useState('')
  const [passwordLoading, setPasswordLoading] = useState(false)

  async function handlePasswordSubmit(event) {
    event.preventDefault()
    setPasswordError('')
    setPasswordMessage('')
    if (newPassword !== confirmPassword) {
      setPasswordError('The new passwords do not match.')
      return
    }

    setPasswordLoading(true)
    try {
      const result = await apiJson('/api/v1/auth/password', {
        method: 'POST',
        body: { currentPassword, newPassword, confirmPassword },
      })
      setPasswordMessage(result.message)
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
    } catch (error) {
      setPasswordError(error.message || 'Password could not be updated.')
    } finally {
      setPasswordLoading(false)
    }
  }

  return (
    <section className={style.page}>
      <div className={style.heading}>
        <h2>Change password</h2>
        <p>Confirm your current password before choosing a new one.</p>
      </div>

      <section className={style.passwordCard} aria-labelledby="password-heading">
        <h3 id="password-heading">Update your password</h3>
        {passwordError && <p className={style.passwordError} role="alert">{passwordError}</p>}
        {passwordMessage && <p className={style.passwordSuccess} role="status">{passwordMessage}</p>}
        <form className={style.passwordForm} onSubmit={handlePasswordSubmit}>
          <label className={style.passwordField}>
            <span>Current password</span>
            <input
              autoComplete="current-password"
              onChange={(event) => setCurrentPassword(event.target.value)}
              required
              type="password"
              value={currentPassword}
            />
          </label>
          <label className={style.passwordField}>
            <span>New password</span>
            <input
              autoComplete="new-password"
              maxLength={72}
              minLength={6}
              onChange={(event) => setNewPassword(event.target.value)}
              required
              type="password"
              value={newPassword}
            />
          </label>
          <label className={style.passwordField}>
            <span>Confirm new password</span>
            <input
              autoComplete="new-password"
              maxLength={72}
              minLength={6}
              onChange={(event) => setConfirmPassword(event.target.value)}
              required
              type="password"
              value={confirmPassword}
            />
          </label>
          <button className={style.passwordButton} disabled={passwordLoading} type="submit">
            {passwordLoading ? 'Updating…' : 'Update password'}
          </button>
        </form>
      </section>
    </section>
  )
}

export default ChangePassword
