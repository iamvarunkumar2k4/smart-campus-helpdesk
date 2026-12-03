import { useCallback, useEffect, useRef, useState } from 'react'
import { Outlet } from 'react-router-dom'
import { toast } from 'react-toastify'
import { io } from 'socket.io-client'
import { apiJson } from '../api/Client.jsx'
import Content from './content/Content.jsx'
import Sidebar from './sidebar/Sidebar.jsx'
import style from './dashboard.module.css'

function getPersonName(person) {
  if (!person) return ''
  return [person.first_name, person.last_name].filter(Boolean).join(' ') || person.email || ''
}

function toStaffMember(user) {
  return {
    id: user._id,
    name: getPersonName(user) || user.email,
    department: user.email,
  }
}

function formatComplaintDate(value) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Unknown'

  const day = String(date.getDate()).padStart(2, '0')
  const month = String(date.getMonth() + 1).padStart(2, '0')
  return `${day}-${month}-${date.getFullYear()}`
}

function toComplaint(issue) {
  const statusKey = String(issue.status || 'CREATED').toUpperCase()
  const statuses = {
    CREATED: 'Raised',
    NEW: 'Assigned',
    ASSIGNED: 'Assigned',
    PROCESSING: 'Processing',
    RESOLVED: 'Resolved',
    REASSIGNED: 'Reassigned',
  }
  const assignedTo = issue.assignedTo

  return {
    id: issue._id,
    subject: issue.heading,
    category: issue.device?.category?.name || 'General',
    description: issue.details || '',
    submittedBy: getPersonName(issue.createdBy) || 'Unknown',
    submittedById: issue.createdBy?._id || issue.createdBy,
    submittedDate: issue.createdAt ? formatComplaintDate(issue.createdAt) : 'Unknown',
    submittedAt: issue.createdAt ? new Date(issue.createdAt).toISOString().slice(0, 10) : '',
    status: statuses[statusKey] || issue.status || 'New',
    assignedTo: typeof assignedTo === 'object' ? assignedTo?._id || '' : assignedTo || '',
    assignedToName: getPersonName(assignedTo),
  }
}

function Dashboard({ role }) {
  const userId = localStorage.getItem('userId') || ''
  const accountId = localStorage.getItem('accountId') || ''
  const [complaints, setComplaints] = useState([])
  const [availableStaff, setAvailableStaff] = useState([])
  const [profile, setProfile] = useState({ name: '', email: '' })
  const [socketConnected, setSocketConnected] = useState(false)
  const refreshErrorNotified = useRef(false)
  const socketErrorNotified = useRef(false)

  const reloadIssues = useCallback(async () => {
    const records = await apiJson(`/api/v1/accounts/${accountId}/issues?limit=100`)
    setComplaints(records.map(toComplaint))
  }, [accountId])
  const reloadStaff = useCallback(async () => {
    const users = await apiJson(`/api/v1/accounts/${accountId}/users?roleName=ROLE_STAFF&limit=100`)
    setAvailableStaff(users.map(toStaffMember))
  }, [accountId])
  useEffect(() => {
    if (!accountId) {
      toast.error('Your account session is missing. Please sign in again.')
      return
    }

    let active = true
    async function loadDashboard() {
      try {
        const [currentUser, issueRecords, users] = await Promise.all([
          apiJson(`/api/v1/accounts/${accountId}/users/${userId}`),
          apiJson(`/api/v1/accounts/${accountId}/issues?limit=100`),
          role === 'admin'
            ? apiJson(`/api/v1/accounts/${accountId}/users?roleName=ROLE_STAFF&limit=100`)
            : Promise.resolve([]),
        ])
        if (!active) return

        setProfile({
          name: getPersonName(currentUser) || currentUser?.email || '',
          email: currentUser?.email || '',
        })
        setAvailableStaff(users.map(toStaffMember))
        setComplaints(issueRecords.map(toComplaint))
      } catch (error) {
        if (active) toast.error(error.message || 'Could not load dashboard data.')
      }
    }

    loadDashboard()
    return () => {
      active = false
    }
  }, [accountId, userId, role])

  useEffect(() => {
    const token = localStorage.getItem('jwt')
    if (!token || !accountId) return undefined

    const socket = io(import.meta.env.VITE_API_URL || 'http://localhost:3000', { auth: { token } })
    const refreshIssues = async () => {
      try {
        await reloadIssues()
        refreshErrorNotified.current = false
      } catch (error) {
        if (!refreshErrorNotified.current) {
          toast.error(error.message || 'Could not refresh complaint status.')
          refreshErrorNotified.current = true
        }
      }
    }
    const handleConnect = () => {
      setSocketConnected(true)
      socketErrorNotified.current = false
      refreshIssues()
    }
    const handleDisconnect = () => setSocketConnected(false)
    const handleConnectError = () => {
      setSocketConnected(false)
      if (!socketErrorNotified.current) {
        toast.error('Live updates are unavailable. Reconnecting…')
        socketErrorNotified.current = true
      }
    }

    socket.on('connect', handleConnect)
    socket.on('disconnect', handleDisconnect)
    socket.on('connect_error', handleConnectError)
    socket.on('issues:changed', refreshIssues)

    return () => {
      socket.off('connect', handleConnect)
      socket.off('disconnect', handleDisconnect)
      socket.off('connect_error', handleConnectError)
      socket.off('issues:changed', refreshIssues)
      socket.disconnect()
    }
  }, [accountId, reloadIssues])

  useEffect(() => {
    if (socketConnected) return undefined
    const intervalId = window.setInterval(() => {
      if (document.visibilityState !== 'visible') return
      reloadIssues()
        .then(() => {
          refreshErrorNotified.current = false
        })
        .catch((error) => {
          if (!refreshErrorNotified.current) {
            toast.error(error.message || 'Could not refresh complaint status.')
            refreshErrorNotified.current = true
          }
        })
    }, 15000)
    return () => window.clearInterval(intervalId)
  }, [reloadIssues, socketConnected])

  async function updateComplaint(complaintId, changes, message) {
    try {
      const updatedIssue = await apiJson(`/api/v1/accounts/${accountId}/issues/${complaintId}`, {
        method: 'PATCH',
        body: JSON.stringify(changes),
      })
      await reloadIssues()
      if (typeof message === 'function') message(updatedIssue)
      else toast.success(message)
      return updatedIssue
    } catch (error) {
      toast.error(error.message || 'Could not update complaint.')
      return null
    }
  }

  function handleAssignComplaint(complaintId, staffId) {
    return updateComplaint(
      complaintId,
      { assignedTo: staffId, status: 'ASSIGNED' },
      'Complaint assigned to staff.'
    )
  }

  function handleAcceptComplaint(complaintId) {
    return updateComplaint(
      complaintId,
      { status: 'PROCESSING' },
      'Complaint accepted and moved to Processing.'
    )
  }

  function handleRejectComplaint(complaintId) {
    return updateComplaint(
      complaintId,
      { status: 'REJECTED' },
      (updatedIssue) => {
        if (updatedIssue.status === 'ASSIGNED') {
          toast.success('Complaint reassigned to the next staff member.')
        } else {
          toast.info('No other staff member is available; the complaint returned to Admin.')
        }
      }
    )
  }

  function handleResolveComplaint(complaintId) {
    return updateComplaint(
      complaintId,
      { status: 'RESOLVED' },
      'Complaint marked as resolved.'
    )
  }

  return (
    <div className={style.dashboard}>
      <Sidebar role={role} />
      <Content>
        <Outlet
          context={{
            role,
            userId,
            complaints,
            availableStaff,
            profile,
            onAssignComplaint: handleAssignComplaint,
            onAcceptComplaint: handleAcceptComplaint,
            onRejectComplaint: handleRejectComplaint,
            onResolveComplaint: handleResolveComplaint,
            onCreateComplaint: reloadIssues,
            onStaffCreated: reloadStaff,
          }}
        />
      </Content>
    </div>
  )
}

export default Dashboard
