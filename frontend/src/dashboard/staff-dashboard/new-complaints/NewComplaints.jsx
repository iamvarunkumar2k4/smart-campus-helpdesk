import { useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import style from './new-complaints.module.css'

function NewComplaints() {
  const { complaints, userId, onAcceptComplaint, onRejectComplaint } = useOutletContext()
  const [selectedComplaintId, setSelectedComplaintId] = useState('')
  const newComplaints = complaints.filter(
    (complaint) => complaint.status === 'Assigned' && complaint.assignedTo === userId,
  )

  function handleViewClick(complaintId) {
    if (selectedComplaintId === complaintId) {
      setSelectedComplaintId('')
      return
    }

    setSelectedComplaintId(complaintId)
  }

  return (
    <section className={style.page}>
      <div className={style.heading}>
        <div>
          <h2>New complaints</h2>
          <p>Accept a complaint to start work, or reject it to send it to the next staff member.</p>
        </div>
        <span className={style.count}>{newComplaints.length} new</span>
      </div>

      <div className={style.complaintList}>
        {newComplaints.length === 0 ? (
          <div className={style.emptyState}>
            <h3>No new complaints</h3>
            <p>New complaints assigned to you will appear here.</p>
          </div>
        ) : (
          newComplaints.map((complaint) => (
            <article className={style.complaintCard} key={complaint.id}>
              <div className={style.cardHeader}>
                <div>
                  <span className={style.complaintId}>{complaint.id}</span>
                  <h3>{complaint.subject}</h3>
                </div>
                <span className={style.status}>{complaint.status}</span>
              </div>

              <div className={style.summary}>
                <span>{complaint.category}</span>
                <span>Submitted by {complaint.submittedBy}</span>
                <span>{complaint.submittedDate}</span>
              </div>

              {selectedComplaintId === complaint.id && (
                <div className={style.details}>
                  <h4>Complaint details</h4>
                  <p>{complaint.description}</p>
                </div>
              )}

              <div className={style.actions}>
                <button
                  className={style.viewButton}
                  onClick={() => handleViewClick(complaint.id)}
                  type="button"
                >
                  {selectedComplaintId === complaint.id ? 'Hide details' : 'View'}
                </button>
                <button
                  className={style.rejectButton}
                  onClick={() => onRejectComplaint(complaint.id)}
                  type="button"
                >
                  Reject
                </button>
                <button
                  className={style.acceptButton}
                  onClick={() => onAcceptComplaint(complaint.id)}
                  type="button"
                >
                  Accept
                </button>
              </div>
            </article>
          ))
        )}
      </div>
    </section>
  )
}

export default NewComplaints
