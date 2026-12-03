import { useEffect, useState } from 'react'
import styles from './installPrompt.module.css'

function isInstalled() {
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true
  )
}

function InstallPrompt() {
  const [installEvent, setInstallEvent] = useState(null)

  useEffect(() => {
    if (isInstalled()) return undefined

    function handleBeforeInstallPrompt(event) {
      event.preventDefault()
      setInstallEvent(event)
    }

    function handleAppInstalled() {
      setInstallEvent(null)
    }

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
    window.addEventListener('appinstalled', handleAppInstalled)

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
      window.removeEventListener('appinstalled', handleAppInstalled)
    }
  }, [])

  async function handleInstall() {
    if (!installEvent) return

    try {
      await installEvent.prompt()
      await installEvent.userChoice
      setInstallEvent(null)
    } catch (error) {
      console.error('Unable to show the app install prompt:', error)
    }
  }

  if (!installEvent) return null

  return (
    <button className={styles.installButton} onClick={handleInstall} type="button">
      Install app
    </button>
  )
}

export default InstallPrompt
