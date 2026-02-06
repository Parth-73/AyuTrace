import React, { useState } from 'react'
import { Factory, Search, Plus } from 'lucide-react'
import LoadingSpinner from '../../components/LoadingSpinner'
import ErrorMessage from '../../components/ErrorMessage'
import Toast from '../../components/Toast'

const ManufacturerDashboardNew = () => {
  const [activeTab, setActiveTab] = useState('search')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)
  const [searchBatchId, setSearchBatchId] = useState('')
  const [batchData, setBatchData] = useState(null)
  
  const [formData, setFormData] = useState({
    batchId: '',
    drugPurpose: '',
    preservation: '',
    nutritionalValue: '',
    manufacturingDate: '',
    latitude: '',
    longitude: '',
    expiryDate: '',
    batchSize: '',
    additionalNotes: ''
  })

  const handleSearch = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setBatchData(null)

    try {
      const token = localStorage.getItem('ayutrace_auth_token')
      const response = await fetch(`http://localhost:3000/api/herb/search/${searchBatchId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Batch not found')
      }

      setBatchData(data)
      
      if (!data.canManufacture) {
        setError('This batch cannot be manufactured. It may not be processed yet or already manufactured.')
      } else {
        setFormData({...formData, batchId: searchBatchId})
        setActiveTab('manufacture')
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      const token = localStorage.getItem('ayutrace_auth_token')
      const response = await fetch('http://localhost:3000/api/herb/manufacturer/manufacture', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          batchId: formData.batchId,
          drugPurpose: formData.drugPurpose,
          preservation: formData.preservation,
          nutritionalValue: formData.nutritionalValue,
          manufacturingDate: formData.manufacturingDate,
          location: {
            latitude: parseFloat(formData.latitude),
            longitude: parseFloat(formData.longitude)
          },
          additionalDetails: {
            expiryDate: formData.expiryDate,
            batchSize: formData.batchSize,
            notes: formData.additionalNotes
          }
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to add manufacturing details')
      }

      setSuccess(`Manufacturing details added successfully for Batch ${formData.batchId}!`)
      setFormData({
        batchId: '',
        drugPurpose: '',
        preservation: '',
        nutritionalValue: '',
        manufacturingDate: '',
        latitude: '',
        longitude: '',
        expiryDate: '',
        batchSize: '',
        additionalNotes: ''
      })
      setBatchData(null)
      setActiveTab('search')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  return (
    <div style={styles.container}>
      {success && (
        <Toast 
          message={success}
          type="success"
          onClose={() => setSuccess(null)}
        />
      )}

      <div style={styles.header}>
        <Factory size={40} color="#ff9800" />
        <div>
          <h1 style={styles.title}>Manufacturer Dashboard</h1>
          <p style={styles.subtitle}>Search batches and add manufacturing details</p>
        </div>
      </div>

      <div style={styles.tabs}>
        <button
          style={{...styles.tab, ...(activeTab === 'search' ? styles.activeTab : {})}}
          onClick={() => setActiveTab('search')}
        >
          <Search size={20} />
          Search Batch
        </button>
        <button
          style={{...styles.tab, ...(activeTab === 'manufacture' ? styles.activeTab : {})}}
          onClick={() => setActiveTab('manufacture')}
          disabled={!batchData || !batchData.canManufacture}
        >
          <Plus size={20} />
          Add Manufacturing Details
        </button>
      </div>

      {error && (
        <ErrorMessage 
          message={error}
          type="error"
          onClose={() => setError(null)}
        />
      )}

      {activeTab === 'search' && (
        <div style={styles.content}>
          <h2 style={styles.contentTitle}>Search for Batch ID</h2>
          <p style={styles.contentDesc}>Enter the batch ID that has been processed</p>

          <form onSubmit={handleSearch} style={styles.searchForm}>
            <input
              type="text"
              value={searchBatchId}
              onChange={(e) => setSearchBatchId(e.target.value)}
              style={styles.searchInput}
              placeholder="Enter Batch ID (e.g., HB_1733334567_123)"
              required
            />
            <button type="submit" style={styles.searchBtn} disabled={loading}>
              {loading ? 'Searching...' : 'Search'}
            </button>
          </form>

          {batchData && (
            <div style={styles.batchInfo}>
              <h3 style={styles.batchInfoTitle}>Batch Information</h3>
              <div style={styles.infoGrid}>
                <div style={styles.infoItem}>
                  <strong>Batch ID:</strong> {batchData.batchId}
                </div>
                <div style={styles.infoItem}>
                  <strong>Current Stage:</strong> <span style={styles.stageBadge}>{batchData.currentStage}</span>
                </div>
                <div style={styles.infoItem}>
                  <strong>Next Stage:</strong> {batchData.nextStage || 'Completed'}
                </div>
                <div style={styles.infoItem}>
                  <strong>Total Steps:</strong> {batchData.chain.length}
                </div>
              </div>

              <div style={styles.timeline}>
                {batchData.chain.map((step, idx) => (
                  <div key={idx} style={styles.timelineItem}>
                    <div style={styles.timelineDot}></div>
                    <div style={styles.timelineContent}>
                      <div style={styles.timelineHeader}>
                        <span style={styles.timelineStep}>{step.step}</span>
                        <span style={styles.timelineDate}>{new Date(step.time).toLocaleDateString()}</span>
                      </div>
                      <p style={styles.timelineActor}>{step.username} ({step.role})</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === 'manufacture' && batchData && batchData.canManufacture && (
        <div style={styles.content}>
          <h2 style={styles.contentTitle}>Add Manufacturing Details</h2>
          <p style={styles.contentDesc}>Batch ID: <strong>{formData.batchId}</strong></p>

          <form onSubmit={handleSubmit} style={styles.form}>
            <div style={styles.formGrid}>
              <div style={styles.inputGroup}>
                <label style={styles.label}>Drug Purpose *</label>
                <input
                  type="text"
                  name="drugPurpose"
                  value={formData.drugPurpose}
                  onChange={handleChange}
                  style={styles.input}
                  placeholder="e.g., Immunity booster, Stress relief"
                  required
                />
              </div>

              <div style={styles.inputGroup}>
                <label style={styles.label}>Preservation Method *</label>
                <input
                  type="text"
                  name="preservation"
                  value={formData.preservation}
                  onChange={handleChange}
                  style={styles.input}
                  placeholder="e.g., Freeze-dried, Cold storage"
                  required
                />
              </div>

              <div style={styles.inputGroup}>
                <label style={styles.label}>Nutritional Value *</label>
                <input
                  type="text"
                  name="nutritionalValue"
                  value={formData.nutritionalValue}
                  onChange={handleChange}
                  style={styles.input}
                  placeholder="e.g., Vitamin C: 50mg, Protein: 10g"
                  required
                />
              </div>

              <div style={styles.inputGroup}>
                <label style={styles.label}>Manufacturing Date *</label>
                <input
                  type="date"
                  name="manufacturingDate"
                  value={formData.manufacturingDate}
                  onChange={handleChange}
                  style={styles.input}
                  required
                />
              </div>

              <div style={styles.inputGroup}>
                <label style={styles.label}>Expiry Date</label>
                <input
                  type="date"
                  name="expiryDate"
                  value={formData.expiryDate}
                  onChange={handleChange}
                  style={styles.input}
                />
              </div>

              <div style={styles.inputGroup}>
                <label style={styles.label}>Batch Size</label>
                <input
                  type="text"
                  name="batchSize"
                  value={formData.batchSize}
                  onChange={handleChange}
                  style={styles.input}
                  placeholder="e.g., 1000 units"
                />
              </div>

              <div style={styles.inputGroup}>
                <label style={styles.label}>Latitude *</label>
                <input
                  type="number"
                  name="latitude"
                  value={formData.latitude}
                  onChange={handleChange}
                  style={styles.input}
                  placeholder="e.g., 26.9124"
                  step="any"
                  required
                />
              </div>

              <div style={styles.inputGroup}>
                <label style={styles.label}>Longitude *</label>
                <input
                  type="number"
                  name="longitude"
                  value={formData.longitude}
                  onChange={handleChange}
                  style={styles.input}
                  placeholder="e.g., 75.7873"
                  step="any"
                  required
                />
              </div>
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>Additional Notes</label>
              <textarea
                name="additionalNotes"
                value={formData.additionalNotes}
                onChange={handleChange}
                style={{...styles.input, minHeight: '80px'}}
                placeholder="Any additional manufacturing information..."
              />
            </div>

            <button 
              type="submit" 
              style={styles.submitBtn}
              disabled={loading}
            >
              {loading ? 'Submitting...' : 'Submit Manufacturing Details'}
            </button>
          </form>
        </div>
      )}
    </div>
  )
}

const styles = {
  container: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '2rem 1rem',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
    marginBottom: '2rem',
  },
  title: {
    fontSize: '2rem',
    color: '#f57c00',
    margin: 0,
    fontWeight: '700',
  },
  subtitle: {
    color: '#666',
    margin: '0.5rem 0 0 0',
  },
  tabs: {
    display: 'flex',
    gap: '1rem',
    marginBottom: '2rem',
    borderBottom: '2px solid #e0e0e0',
    flexWrap: 'wrap',
  },
  tab: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    padding: '0.8rem 1.5rem',
    background: 'transparent',
    border: 'none',
    fontSize: '1rem',
    fontWeight: '500',
    color: '#666',
    cursor: 'pointer',
    borderBottom: '3px solid transparent',
    transition: 'all 0.3s',
  },
  activeTab: {
    color: '#f57c00',
    borderBottom: '3px solid #f57c00',
  },
  content: {
    background: 'white',
    padding: '2rem',
    borderRadius: '12px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
  },
  contentTitle: {
    fontSize: '1.5rem',
    color: '#333',
    marginBottom: '0.5rem',
  },
  contentDesc: {
    color: '#666',
    marginBottom: '2rem',
  },
  searchForm: {
    display: 'flex',
    gap: '1rem',
    marginBottom: '2rem',
    flexWrap: 'wrap',
  },
  searchInput: {
    flex: 1,
    minWidth: '250px',
    padding: '0.8rem',
    border: '2px solid #e0e0e0',
    borderRadius: '6px',
    fontSize: '0.95rem',
  },
  searchBtn: {
    padding: '0.8rem 2rem',
    background: 'linear-gradient(135deg, #ff9800 0%, #f57c00 100%)',
    color: 'white',
    border: 'none',
    borderRadius: '6px',
    fontSize: '1rem',
    fontWeight: '600',
    cursor: 'pointer',
  },
  batchInfo: {
    marginTop: '2rem',
    padding: '1.5rem',
    background: '#f5f5f5',
    borderRadius: '8px',
  },
  batchInfoTitle: {
    fontSize: '1.2rem',
    marginBottom: '1rem',
    color: '#333',
  },
  infoGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '1rem',
    marginBottom: '1.5rem',
  },
  infoItem: {
    padding: '0.75rem',
    background: 'white',
    borderRadius: '6px',
    fontSize: '0.9rem',
  },
  stageBadge: {
    display: 'inline-block',
    padding: '0.25rem 0.75rem',
    background: '#e8f5e9',
    color: '#689f38',
    borderRadius: '12px',
    fontSize: '0.85rem',
    fontWeight: '600',
  },
  timeline: {
    position: 'relative',
    paddingLeft: '2rem',
  },
  timelineItem: {
    position: 'relative',
    paddingBottom: '1.5rem',
  },
  timelineDot: {
    position: 'absolute',
    left: '-2rem',
    top: '0.5rem',
    width: '12px',
    height: '12px',
    borderRadius: '50%',
    background: '#ff9800',
    border: '3px solid white',
    boxShadow: '0 0 0 2px #ff9800',
  },
  timelineContent: {
    background: 'white',
    padding: '1rem',
    borderRadius: '6px',
    border: '1px solid #e0e0e0',
  },
  timelineHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '0.5rem',
  },
  timelineStep: {
    fontWeight: '600',
    color: '#ff9800',
    textTransform: 'capitalize',
  },
  timelineDate: {
    fontSize: '0.85rem',
    color: '#666',
  },
  timelineActor: {
    fontSize: '0.9rem',
    color: '#666',
    margin: 0,
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
  },
  formGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 250px), 1fr))',
    gap: '1.5rem',
  },
  inputGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  },
  label: {
    fontWeight: '500',
    color: '#333',
    fontSize: '0.95rem',
  },
  input: {
    padding: '0.8rem',
    border: '2px solid #e0e0e0',
    borderRadius: '6px',
    fontSize: '0.95rem',
  },
  submitBtn: {
    padding: '1rem',
    background: 'linear-gradient(135deg, #ff9800 0%, #f57c00 100%)',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '1.1rem',
    fontWeight: '600',
    cursor: 'pointer',
  },
}

export default ManufacturerDashboardNew
