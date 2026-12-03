import { useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import style from './all-complaints.module.css'

function AllComplaints() {
  const { complaints, availableStaff } = useOutletContext()
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')

  const categories = [...new Set(complaints.map((complaint) => complaint.category).filter(Boolean))]
  const filteredComplaints = complaints.filter((complaint) => {
    return (
      (!search || complaint.subject.toLowerCase().includes(search.toLowerCase())) &&
      (!statusFilter || complaint.status === statusFilter) &&
      (!categoryFilter || complaint.category === categoryFilter) &&
      (!dateFrom || complaint.submittedAt >= dateFrom) &&
      (!dateTo || complaint.submittedAt <= dateTo)
    )
  })
  const counts = {
    total: complaints.length,
    needsAssignment: complaints.filter((complaint) => ['Raised', 'Reassigned'].includes(complaint.status)).length,
    processing: complaints.filter((complaint) => complaint.status === 'Processing').length,
    resolved: complaints.filter((complaint) => complaint.status === 'Resolved').length,
  }

  function getStaffName(staffId) {
    const staff = availableStaff.find((member) => member.id === staffId)
    return staff ? staff.name : staffId || 'Unassigned'
  }

  return (
    <section className={style.page}>
      <div className={style.heading}>
        <div>
          <h2>All complaints</h2>
          <p>Review complaint assignments and live status updates.</p>
        </div>
        <span className={style.count}>{filteredComplaints.length} of {complaints.length}</span>
      </div>

      <div aria-label="Issue summary" className={style.stats}>
        <article className={style.statCard}><span>Total issues</span><strong>{counts.total}</strong></article>
        <article className={style.statCard}><span>Needs assignment</span><strong>{counts.needsAssignment}</strong></article>
        <article className={style.statCard}><span>Processing</span><strong>{counts.processing}</strong></article>
        <article className={style.statCard}><span>Resolved</span><strong>{counts.resolved}</strong></article>
      </div>

      <div className={style.filters}>
        <label className={style.filterField}>
          Search
          <input
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by title"
            type="search"
            value={search}
          />
        </label>
        <label className={style.filterField}>
          Status
          <select onChange={(event) => setStatusFilter(event.target.value)} value={statusFilter}>
            <option value="">All statuses</option>
            {['Raised', 'Reassigned', 'Assigned', 'Processing', 'Resolved'].map((status) => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>
        </label>
        <label className={style.filterField}>
          Category
          <select onChange={(event) => setCategoryFilter(event.target.value)} value={categoryFilter}>
            <option value="">All categories</option>
            {categories.map((category) => <option key={category} value={category}>{category}</option>)}
          </select>
        </label>
        <label className={style.filterField}>
          From
          <input onChange={(event) => setDateFrom(event.target.value)} type="date" value={dateFrom} />
        </label>
        <label className={style.filterField}>
          To
          <input onChange={(event) => setDateTo(event.target.value)} type="date" value={dateTo} />
        </label>
      </div>

      <div className={style.tableCard}>
        <div className={style.tableScroll}>
          <table className={style.table}>
            <thead>
              <tr>
                <th scope="col">Complaint</th>
                <th scope="col">Submitted by</th>
                <th scope="col">Assigned staff</th>
                <th scope="col">Date</th>
                <th scope="col">Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredComplaints.map((complaint) => (
                <tr key={complaint.id}>
                  <td>
                    <strong>{complaint.subject}</strong>
                    <span className={style.complaintId}>{complaint.id}</span>
                    <span className={style.description}>{complaint.description}</span>
                  </td>
                  <td>{complaint.submittedBy}</td>
                  <td>{complaint.assignedToName || getStaffName(complaint.assignedTo)}</td>
                  <td>{complaint.submittedDate}</td>
                  <td>
                    <span className={style.status}>{complaint.status}</span>
                  </td>
                </tr>
              ))}
              {filteredComplaints.length === 0 && (
                <tr><td colSpan="5">No issues match these filters.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  )
}

export default AllComplaints
