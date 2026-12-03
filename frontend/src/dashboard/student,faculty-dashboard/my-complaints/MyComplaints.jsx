import { useOutletContext } from 'react-router-dom'
import style from './my-complaints.module.css'

function MyComplaints() {
  const { complaints, userId } = useOutletContext()
  const myComplaints = complaints.filter((complaint) => complaint.submittedById === userId)

  return (
    <section className={style.page}>
      <div className={style.heading}>
        <div>
          <h2>My complaints</h2>
          <p>Your status updates appear automatically.</p>
        </div>
        <span className={style.count}>{myComplaints.length} complaints</span>
      </div>

      {myComplaints.length === 0 ? (
        <div className={style.emptyState}>
          <div aria-hidden="true" className={style.emptyIcon}>≡</div>
          <h3>No complaints yet</h3>
          <p>Complaints you submit will appear here.</p>
        </div>
      ) : (
        <div className={style.complaintList}>
          {myComplaints.map((complaint) => (
            <article className={style.complaintCard} key={complaint.id}>
              <div className={style.complaintHeader}>
                <h3>{complaint.subject}</h3>
                <span className={style.status}>{complaint.status}</span>
              </div>
              <p>{complaint.description}</p>
              <div className={style.complaintMeta}>
                <span>{complaint.category}</span>
                <span>{complaint.submittedDate}</span>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}

export default MyComplaints
