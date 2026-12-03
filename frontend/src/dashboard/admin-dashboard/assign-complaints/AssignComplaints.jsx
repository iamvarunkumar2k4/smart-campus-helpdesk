import { useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import style from './assign-complaints.module.css'

function AssignComplaints() {
  const { complaints, availableStaff, onAssignComplaint } = useOutletContext()
  const [selectedStaff, setSelectedStaff] = useState({})
  const unassignedComplaints = complaints.filter(
    (complaint) =>
      (complaint.status === 'Raised' && !complaint.assignedTo) ||
      complaint.status === 'Reassigned',
  )

  function handleStaffChange(event) {
    const { name, value } = event.target
    setSelectedStaff({ ...selectedStaff, [name]: value })
  }

  function handleAssignClick(complaintId) {
    const staffId = selectedStaff[complaintId]

    if (!staffId) {
      return
    }

    onAssignComplaint(complaintId, staffId)
    setSelectedStaff({ ...selectedStaff, [complaintId]: '' })
  }

  return (
    <section className={style.page}>
      <div className={style.heading}>
        <div>
          <h2>Assign complaints</h2>
          <p>Choose a staff member for new and reassigned complaints.</p>
        </div>
        <span className={style.count}>{unassignedComplaints.length} to assign</span>
      </div>

      <div className={style.complaintList}>
        {unassignedComplaints.length === 0 ? (
          <div className={style.emptyState}>
            <h3>All caught up</h3>
            <p>There are no raised complaints waiting for assignment.</p>
          </div>
        ) : (
          unassignedComplaints.map((complaint) => (
            <article className={style.complaintCard} key={complaint.id}>
              <div className={style.cardHeader}>
                <div>
                  <span className={style.complaintId}>{complaint.id}</span>
                  <h3>{complaint.subject}</h3>
                </div>
                <span className={style.status}>{complaint.status}</span>
              </div>
              <p className={style.description}>{complaint.description}</p>
              <div className={style.details}>
                <span>Category: {complaint.category}</span>
                <span>Submitted by: {complaint.submittedBy}</span>
                <span>Date: {complaint.submittedDate}</span>
              </div>
              <div className={style.assignActions}>
                <label className={style.visuallyHidden} htmlFor={`staff-${complaint.id}`}>
                  Assign {complaint.id} to staff
                </label>
                <select
                  id={`staff-${complaint.id}`}
                  name={complaint.id}
                  onChange={handleStaffChange}
                  value={selectedStaff[complaint.id] || ''}
                >
                  <option disabled value="">
                    Select staff member
                  </option>
                  {availableStaff.map((staff) => (
                    <option key={staff.id} value={staff.id}>
                      {staff.name} — {staff.department}
                    </option>
                  ))}
                </select>
                <button
                  className={style.assignButton}
                  disabled={!selectedStaff[complaint.id]}
                  onClick={() => handleAssignClick(complaint.id)}
                  type="button"
                >
                  Assign
                </button>
              </div>
            </article>
          ))
        )}
      </div>
    </section>
  )
}

export default AssignComplaints
