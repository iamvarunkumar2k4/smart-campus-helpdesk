import { useCallback, useEffect, useState } from 'react'
import { toast } from 'react-toastify'
import { apiJson } from '../../../api/Client.jsx'
import style from './campus-setup.module.css'

function CampusSetup() {
  const accountId = localStorage.getItem('accountId') || ''
  const [buildings, setBuildings] = useState([])
  const [categories, setCategories] = useState([])
  const [loadingLists, setLoadingLists] = useState(true)
  const [buildingBusy, setBuildingBusy] = useState(false)
  const [categoryBusy, setCategoryBusy] = useState(false)
  const [deviceBusy, setDeviceBusy] = useState(false)
  const [buildingForm, setBuildingForm] = useState({ name: '', description: '', floors: '' })
  const [categoryForm, setCategoryForm] = useState({ name: '', description: '' })
  const [deviceForm, setDeviceForm] = useState({
    name: '',
    description: '',
    floor: '',
    buildingId: '',
    categoryId: '',
  })

  const fetchSetupLists = useCallback(async () => {
    if (!accountId) throw new Error('Your account session is missing. Please sign in again.')
    return Promise.all([
      apiJson(`/api/v1/accounts/${accountId}/buildings?limit=100`),
      apiJson(`/api/v1/accounts/${accountId}/categories?limit=100`),
    ])
  }, [accountId])

  const loadSetupLists = useCallback(async () => {
    const [buildingRecords, categoryRecords] = await fetchSetupLists()
    setBuildings(buildingRecords)
    setCategories(categoryRecords)
  }, [fetchSetupLists])

  useEffect(() => {
    let active = true
    fetchSetupLists()
      .then(([buildingRecords, categoryRecords]) => {
        if (!active) return
        setBuildings(buildingRecords)
        setCategories(categoryRecords)
      })
      .catch((error) => {
        if (active) toast.error(error.message || 'Could not load campus setup data.')
      })
      .finally(() => {
        if (active) setLoadingLists(false)
      })
    return () => {
      active = false
    }
  }, [fetchSetupLists])

  async function refreshListsAfterCreate() {
    try {
      await loadSetupLists()
    } catch (error) {
      toast.error(`Saved, but could not refresh the lists: ${error.message}`)
    }
  }

  async function handleAddBuilding(event) {
    event.preventDefault()
    setBuildingBusy(true)
    try {
      await apiJson(`/api/v1/accounts/${accountId}/buildings`, {
        method: 'POST',
        body: JSON.stringify({
          ...buildingForm,
          floors: Number(buildingForm.floors),
        }),
      })
      setBuildingForm({ name: '', description: '', floors: '' })
      toast.success('Building added.')
      await refreshListsAfterCreate()
    } catch (error) {
      toast.error(error.message || 'Could not add building.')
    } finally {
      setBuildingBusy(false)
    }
  }

  async function handleAddCategory(event) {
    event.preventDefault()
    setCategoryBusy(true)
    try {
      await apiJson(`/api/v1/accounts/${accountId}/categories`, {
        method: 'POST',
        body: JSON.stringify(categoryForm),
      })
      setCategoryForm({ name: '', description: '' })
      toast.success('Category added.')
      await refreshListsAfterCreate()
    } catch (error) {
      toast.error(error.message || 'Could not add category.')
    } finally {
      setCategoryBusy(false)
    }
  }

  async function handleAddDevice(event) {
    event.preventDefault()
    setDeviceBusy(true)
    try {
      await apiJson(`/api/v1/accounts/${accountId}/devices`, {
        method: 'POST',
        body: JSON.stringify({
          ...deviceForm,
          floor: Number(deviceForm.floor),
        }),
      })
      setDeviceForm({
        name: '',
        description: '',
        floor: '',
        buildingId: '',
        categoryId: '',
      })
      toast.success('Device added.')
    } catch (error) {
      toast.error(error.message || 'Could not add device.')
    } finally {
      setDeviceBusy(false)
    }
  }

  return (
    <section className={style.page}>
      <header className={style.heading}>
        <div>
          <h2>Campus setup</h2>
          <p>Add the buildings, categories, and devices used when reporting issues.</p>
        </div>
        <span className={style.count}>
          {buildings.length} buildings · {categories.length} categories
        </span>
      </header>

      <div className={style.formGrid}>
        <form className={style.card} onSubmit={handleAddBuilding}>
          <h3>Add building</h3>
          <label className={style.field}>
            Building name
            <input
              maxLength={255}
              onChange={(event) => setBuildingForm({ ...buildingForm, name: event.target.value })}
              required
              value={buildingForm.name}
            />
          </label>
          <label className={style.field}>
            Description
            <textarea
              maxLength={255}
              onChange={(event) => setBuildingForm({ ...buildingForm, description: event.target.value })}
              value={buildingForm.description}
            />
          </label>
          <label className={style.field}>
            Number of floors
            <input
              min="0"
              onChange={(event) => setBuildingForm({ ...buildingForm, floors: event.target.value })}
              required
              step="1"
              type="number"
              value={buildingForm.floors}
            />
          </label>
          <button disabled={buildingBusy || loadingLists} type="submit">
            {buildingBusy ? 'Saving…' : 'Add building'}
          </button>
        </form>

        <form className={style.card} onSubmit={handleAddCategory}>
          <h3>Add category</h3>
          <label className={style.field}>
            Category name
            <input
              maxLength={255}
              onChange={(event) => setCategoryForm({ ...categoryForm, name: event.target.value })}
              required
              value={categoryForm.name}
            />
          </label>
          <label className={style.field}>
            Description
            <textarea
              maxLength={2550}
              onChange={(event) => setCategoryForm({ ...categoryForm, description: event.target.value })}
              required
              value={categoryForm.description}
            />
          </label>
          <button disabled={categoryBusy || loadingLists} type="submit">
            {categoryBusy ? 'Saving…' : 'Add category'}
          </button>
        </form>

        <form className={style.card} onSubmit={handleAddDevice}>
          <h3>Add device</h3>
          <label className={style.field}>
            Device name
            <input
              maxLength={255}
              onChange={(event) => setDeviceForm({ ...deviceForm, name: event.target.value })}
              required
              value={deviceForm.name}
            />
          </label>
          <label className={style.field}>
            Description
            <textarea
              maxLength={2550}
              onChange={(event) => setDeviceForm({ ...deviceForm, description: event.target.value })}
              required
              value={deviceForm.description}
            />
          </label>
          <label className={style.field}>
            Building
            <select
              onChange={(event) => setDeviceForm({ ...deviceForm, buildingId: event.target.value })}
              required
              value={deviceForm.buildingId}
            >
              <option disabled value="">Choose a building</option>
              {buildings.map((building) => (
                <option key={building._id} value={building._id}>{building.name}</option>
              ))}
            </select>
          </label>
          <label className={style.field}>
            Category
            <select
              onChange={(event) => setDeviceForm({ ...deviceForm, categoryId: event.target.value })}
              required
              value={deviceForm.categoryId}
            >
              <option disabled value="">Choose a category</option>
              {categories.map((category) => (
                <option key={category._id} value={category._id}>{category.name}</option>
              ))}
            </select>
          </label>
          <label className={style.field}>
            Floor
            <input
              min="0"
              onChange={(event) => setDeviceForm({ ...deviceForm, floor: event.target.value })}
              required
              step="1"
              type="number"
              value={deviceForm.floor}
            />
          </label>
          <button
            disabled={deviceBusy || loadingLists || buildings.length === 0 || categories.length === 0}
            type="submit"
          >
            {deviceBusy ? 'Saving…' : 'Add device'}
          </button>
          {(buildings.length === 0 || categories.length === 0) && (
            <p className={style.note}>Add at least one building and category before adding a device.</p>
          )}
        </form>
      </div>
    </section>
  )
}

export default CampusSetup
