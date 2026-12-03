import { useEffect, useState } from 'react'
import { toast } from 'react-toastify'
import { useOutletContext } from 'react-router-dom'
import { apiJson } from '../../../api/Client.jsx'
import style from './raise-complaint.module.css'
import Dictaphone from '../../Microphone.jsx'

function RaiseComplaint() {
  const [subject, setSubject] = useState('')
  const [description, setDescription] = useState('')
  const [buildingId, setBuildingId] = useState('')
  const [floor, setFloor] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [deviceId, setDeviceId] = useState('')
  const [buildings, setBuildings] = useState([])
  const [categories, setCategories] = useState([])
  const [devices, setDevices] = useState([])
  const [loadingBuildings, setLoadingBuildings] = useState(true)
  const [loadingDevices, setLoadingDevices] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const { onCreateComplaint } = useOutletContext()
  const accountId = localStorage.getItem('accountId') || ''
  const selectedBuilding = buildings.find((building) => building._id === buildingId)
  const floorCount = Number(selectedBuilding?.floors) || 0
  const floors = Array.from({ length: floorCount + 1 }, (_, index) => index)
  const filteredDevices = devices.filter(
    (device) => Number(device.floor) === Number(floor) && device.category?._id === categoryId
  )

  useEffect(() => {
    let active = true
    async function loadBuildings() {
      try {
        if (!accountId) throw new Error('Your account session is missing. Please sign in again.')
        const [buildingRecords, categoryRecords] = await Promise.all([
          apiJson(`/api/v1/accounts/${accountId}/buildings?limit=100`),
          apiJson(`/api/v1/accounts/${accountId}/categories?limit=100`),
        ])
        if (active) {
          setBuildings(buildingRecords)
          setCategories(categoryRecords)
        }
      } catch (error) {
        if (active) toast.error(error.message || 'Could not load buildings.')
      } finally {
        if (active) setLoadingBuildings(false)
      }
    }

    loadBuildings()
    return () => {
      active = false
    }
  }, [accountId])

  useEffect(() => {
    if (!buildingId) {
      return undefined
    }

    let active = true
    async function loadDevices() {
      setLoadingDevices(true)
      try {
        const query = new URLSearchParams({ buildingId, limit: '100' })
        const records = await apiJson(`/api/v1/accounts/${accountId}/devices?${query}`)
        if (active) setDevices(records)
      } catch (error) {
        if (active) {
          setDevices([])
          toast.error(error.message || 'Could not load devices for this floor.')
        }
      } finally {
        if (active) setLoadingDevices(false)
      }
    }

    loadDevices()
    return () => {
      active = false
    }
  }, [accountId, buildingId])

  async function handleSubmit(event) {
    event.preventDefault()
    if (!deviceId || !accountId) {
      toast.error('Choose a device before submitting.')
      return
    }

    setSubmitting(true)
    try {
      await apiJson(`/api/v1/accounts/${accountId}/issues`, {
        method: 'POST',
        body: JSON.stringify({
          heading: subject.trim(),
          details: description.trim(),
          deviceId,
        }),
      })
      await onCreateComplaint()
      toast.success('Complaint submitted successfully.')
      setSubject('')
      setDescription('')
      setBuildingId('')
      setFloor('')
      setCategoryId('')
      setDeviceId('')
      setDevices([])
      setLoadingDevices(false)
    } catch (error) {
      toast.error(error.message || 'Could not submit complaint.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className={style.page}>
      <div className={style.heading}>
        <h2>Raise a complaint</h2>
        <p>Tell us what happened and we’ll help you find a solution.</p>
      </div>

      <form className={style.form} onSubmit={handleSubmit}>
        <div className={style.field}>
          <label htmlFor="complaint-subject">Subject</label>
          <input
            id="complaint-subject"
            onChange={(event) => setSubject(event.target.value)}
            maxLength={255}
            placeholder="Briefly describe your issue"
            required
            value={subject}
          />
        </div>

        <div className={style.field}>
          <label htmlFor="complaint-building">Building</label>
          <select
            id="complaint-building"
            onChange={(event) => {
              setBuildingId(event.target.value)
              setFloor('')
              setCategoryId('')
              setDeviceId('')
              setDevices([])
              setLoadingDevices(false)
            }}
            required
            value={buildingId}
            disabled={loadingBuildings || buildings.length === 0}
          >
            <option value="">Choose a building</option>
            {buildings.map((building) => (
              <option key={building._id} value={building._id}>{building.name}</option>
            ))}
          </select>
        </div>

        <div className={style.field}>
          <label htmlFor="complaint-floor">Floor</label>
          <select
            id="complaint-floor"
            onChange={(event) => {
              setFloor(event.target.value)
              setCategoryId('')
              setDeviceId('')
            }}
            required
            value={floor}
            disabled={!buildingId || floors.length === 0}
          >
            <option value="">Choose a floor</option>
            {floors.map((floorNumber) => (
              <option key={floorNumber} value={floorNumber}>
                {floorNumber === 0 ? 'Ground floor' : `Floor ${floorNumber}`}
              </option>
            ))}
          </select>
          {buildingId && floors.length === 0 && (
            <p className={style.demoNote}>No floors are configured for this building.</p>
          )}
        </div>

        <div className={style.field}>
          <label htmlFor="complaint-category">Category</label>
          <select
            id="complaint-category"
            onChange={(event) => {
              setCategoryId(event.target.value)
              setDeviceId('')
            }}
            required
            value={categoryId}
            disabled={!buildingId || floor === '' || loadingDevices || categories.length === 0}
          >
            <option value="">Choose a category</option>
            {categories.map((category) => (
              <option key={category._id} value={category._id}>{category.name}</option>
            ))}
          </select>
          {buildingId && floor !== '' && categories.length === 0 && (
            <p className={style.demoNote}>No categories are configured for this account yet.</p>
          )}
        </div>

        <div className={style.field}>
          <label htmlFor="complaint-device">Device</label>
          <select
            id="complaint-device"
            onChange={(event) => setDeviceId(event.target.value)}
            required
            value={deviceId}
            disabled={!categoryId || loadingDevices || filteredDevices.length === 0}
          >
            <option value="">Choose a device</option>
            {filteredDevices.map((device) => (
              <option key={device._id} value={device._id}>{device.name}</option>
            ))}
          </select>
          {categoryId && !loadingDevices && filteredDevices.length === 0 && (
            <p className={style.demoNote}>No devices are available for this category on this floor.</p>
          )}
        </div>

        <div className={style.field}>
          <label htmlFor="complaint-description">Description</label>
          <Dictaphone onTranscriptChange={setDescription}>
          <textarea
            id="complaint-description"
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Add details that will help us understand the issue"
            maxLength={255}
            required
            rows="5"
            value={description}
          />
          </Dictaphone>
        </div>

        <button className={style.submitButton} disabled={submitting || !deviceId} type="submit">
          {submitting ? 'Submitting…' : 'Submit complaint'}
        </button>
        {!loadingBuildings && buildings.length === 0 && (
          <p className={style.demoNote}>No buildings are configured for this account yet. Ask an Admin to add one.</p>
        )}
      </form>
    </section>
  )
}

export default RaiseComplaint
