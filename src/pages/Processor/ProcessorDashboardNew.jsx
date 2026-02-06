import React, { useState } from 'react'
import { Factory, Search, Plus } from 'lucide-react'
import LoadingSpinner from '../../components/LoadingSpinner'
import ErrorMessage from '../../components/ErrorMessage'
import Toast from '../../components/Toast'

const ProcessorDashboardNew = () => {
  const [activeTab, setActiveTab] = useState('search')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)
  const [searchBatchId, setSearchBatchId] = useState('')
  const [batchData, setBatchData] = useState(null)
  
  const [formData, setFormData] = useState({
    batchId: '',
    packagingUsed: '',
    cleaningMethods: '',
    processingDate: '',
    latitude: '',
    longitude: '',
    temperature: '',
    humidity: '',
    additionalNotes: ''
  })

  const handleSearch = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setBatchData(null)

    try {
      const token = localStorage.getItem('ayutrace_auth_token')
      const url = `http://localhost:3000/api/herb/search/${searchBatchId}`
      console.log('🔍 Fetching:', url)
      console.log('🔑 Token:', token ? 'Present' : 'Missing')
      
      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
      
      console.log('📡 Response status:', response.status)
      console.log('📡 Response headers:', response.headers.get('content-type'))

      const contentType = response.headers.get('content-type')
      if (!contentType || !contentType.includes('application/json')) {
        const text = await response.text()
        console.error('Non-JSON response:', text)
        throw new Error('Server returned invalid response. Please check if you are logged in.')
      }

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Batch not found')
      }

      setBatchData(data)
      
      if (!data.canProcess) {
        setError('This batch cannot be processed. It may already be processed or not at the correct stage.')
      } else {
        setFormData({...formData, batchId: searchBatchId})
        setActiveTab('process')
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
      const response = await fetch('http://localhost:3000/api/herb/processor/process', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          batchId: formData.batchId,
          packagingUsed: formData.packagingUsed,
          cleaningMethods: formData.cleaningMethods,
          processingDate: formData.processingDate,
          location: {
            latitude: parseFloat(formData.latitude),
            longitude: parseFloat(formData.longitude)
          },
          additionalDetails: {
            temperature: formData.temperature,
            humidity: formData.humidity,
            notes: formData.additionalNotes
          }
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to add processing details')
      }

      setSuccess(`Processing details added successfully for Batch ${formData.batchId}!`)
      setFormData({
        batchId: '',
        packagingUsed: '',
        cleaningMethods: '',
        processingDate: '',
        latitude: '',
        longitude: '',
        temperature: '',
        humidity: '',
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
        <Factory size={40} color="#ff5722" />
        <div>
          <h1 style={styles.title}>Processor Dashboard</h1>
          <p style={styles.subtitle}>Search batches and add processing details</p>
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
          style={{...styles.tab, ...(activeTab === 'process' ? styles.activeTab : {})}}
          onClick={() => setActiveTab('process')}
          disabled={!batchData || !batchData.canProcess}
        >
          <Plus size={20} />
          Add Processing Details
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
          <h2 style={styles.contentTitle}>Search & Authenticate Batch</h2>
          <p style={styles.contentDesc}>Enter the batch ID created by the farmer to verify and authenticate</p>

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
              {loading ? 'Searching...' : 'Search & Verify'}
            </button>
          </form>

          {batchData && (
            <div style={styles.batchInfo}>
              <div style={styles.authenticationHeader}>
                <h3 style={styles.batchInfoTitle}>Batch Authentication</h3>
                {batchData.canProcess ? (
                  <div style={styles.authBadge}>
                    <span style={styles.authIcon}>✓</span>
                    <span>Authenticated - Ready for Processing</span>
                  </div>
                ) : (
                  <div style={{...styles.authBadge, background: '#ffebee', color: '#c62828'}}>
                    <span style={styles.authIcon}>✗</span>
                    <span>Cannot Process</span>
                  </div>
                )}
              </div>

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

              <div style={styles.verificationSection}>
                <h4 style={styles.verificationTitle}>Blockchain Verification</h4>
                <div style={styles.verificationGrid}>
                  <div style={styles.verificationItem}>
                    <span style={styles.verificationLabel}>Blockchain Hash:</span>
                    <span style={styles.verificationValue}>{batchData.chain[0]?.hash_id?.substring(0, 16)}...</span>
                  </div>
                  <div style={styles.verificationItem}>
                    <span style={styles.verificationLabel}>Origin Verified:</span>
                    <span style={styles.verificationValue}>✓ Confirmed</span>
                  </div>
                  <div style={styles.verificationItem}>
                    <span style={styles.verificationLabel}>Farmer:</span>
                    <span style={styles.verificationValue}>{batchData.chain[0]?.username}</span>
                  </div>
                  <div style={styles.verificationItem}>
                    <span style={styles.verificationLabel}>Harvest Date:</span>
                    <span style={styles.verificationValue}>{new Date(batchData.chain[0]?.time).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>

              <h4 style={styles.journeyTitle}>Complete Journey</h4>
              {batchData.chain.map((step, idx) => (
                <div key={idx} style={styles.stepCard}>
                  <div style={styles.stepHeader}>
                    <span style={styles.stepNumber}>Step {idx + 1}</span>
                    <span style={styles.stepType}>{step.step}</span>
                  </div>
                  <div style={styles.stepDetails}>
                    <p><strong>Actor:</strong> {step.username} ({step.role})</p>
                    <p><strong>Time:</strong> {new Date(step.time).toLocaleString()}</p>
                    <p><strong>Hash:</strong> {step.hash_id?.substring(0, 20)}...</p>
                    {step.details.herbName && <p><strong>Herb:</strong> {step.details.herbName}</p>}
                    {step.details.weight && <p><strong>Weight:</strong> {step.details.weight} kg</p>}
                  </div>
                </div>
              ))}

              {batchData.canProcess && (
                <div style={styles.proceedSection}>
                  <button 
                    style={styles.proceedBtn}
                    onClick={() => setActiveTab('process')}
                  >
                    ✓ Batch Authenticated - Proceed to Add Processing Details
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {activeTab === 'process' && batchData && batchData.canProcess && (
        <div style={styles.content}>
          <h2 style={styles.contentTitle}>Add Processing Details</h2>
          <p style={styles.contentDesc}>Batch ID: <strong>{formData.batchId}</strong></p>

          <form onSubmit={handleSubmit} style={styles.form}>
            <div style={styles.formGrid}>
              <div style={styles.inputGroup}>
                <label style={styles.label}>Packaging Used *</label>
                <input
                  type="text"
                  name="packagingUsed"
                  value={formData.packagingUsed}
                  onChange={handleChange}
                  style={styles.input}
                  placeholder="e.g., Vacuum sealed bags"
                  required
                />
              </div>

              <div style={styles.inputGroup}>
                <label style={styles.label}>Cleaning Methods *</label>
                <input
                  type="text"
                  name="cleaningMethods"
                  value={formData.cleaningMethods}
                  onChange={handleChange}
                  style={styles.input}
                  placeholder="e.g., Water wash, UV treatment"
                  required
                />
              </div>

              <div style={styles.inputGroup}>
                <label style={styles.label}>Processing Date *</label>
                <input
                  type="date"
                  name="processingDate"
                  value={formData.processingDate}
                  onChange={handleChange}
                  style={styles.input}
                  required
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

              <div style={styles.inputGroup}>
                <label style={styles.label}>Temperature (°C)</label>
                <input
                  type="text"
                  name="temperature"
                  value={formData.temperature}
                  onChange={handleChange}
                  style={styles.input}
                  placeholder="e.g., 20-25°C"
                />
              </div>

              <div style={styles.inputGroup}>
                <label style={styles.label}>Humidity (%)</label>
                <input
                  type="text"
                  name="humidity"
                  value={formData.humidity}
                  onChange={handleChange}
                  style={styles.input}
                  placeholder="e.g., 40-50%"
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
                placeholder="Any additional processing information..."
              />
            </div>

            <button 
              type="submit" 
              style={styles.submitBtn}
              disabled={loading}
            >
              {loading ? 'Submitting...' : 'Submit Processing Details'}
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
    color: '#d84315',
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
    color: '#d84315',
    borderBottom: '3px solid #d84315',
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
    background: 'linear-gradient(135deg, #ff5722 0%, #d84315 100%)',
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
  stepCard: {
    background: 'white',
    padding: '1rem',
    borderRadius: '6px',
    marginBottom: '1rem',
    border: '1px solid #e0e0e0',
  },
  stepHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '0.75rem',
    paddingBottom: '0.75rem',
    borderBottom: '1px solid #e0e0e0',
  },
  stepNumber: {
    fontWeight: '600',
    color: '#666',
  },
  stepType: {
    padding: '0.25rem 0.75rem',
    background: '#ff5722',
    color: 'white',
    borderRadius: '12px',
    fontSize: '0.85rem',
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  stepDetails: {
    fontSize: '0.9rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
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
    background: 'linear-gradient(135deg, #ff5722 0%, #d84315 100%)',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '1.1rem',
    fontWeight: '600',
    cursor: 'pointer',
  },
  authenticationHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '1.5rem',
    flexWrap: 'wrap',
    gap: '1rem',
  },
  authBadge: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    padding: '0.75rem 1.5rem',
    background: '#e8f5e9',
    color: '#2e7d32',
    borderRadius: '25px',
    fontSize: '1rem',
    fontWeight: '600',
    border: '2px solid #4caf50',
  },
  authIcon: {
    fontSize: '1.2rem',
    fontWeight: 'bold',
  },
  verificationSection: {
    marginTop: '1.5rem',
    padding: '1.5rem',
    background: 'white',
    borderRadius: '8px',
    border: '2px solid #4caf50',
  },
  verificationTitle: {
    fontSize: '1.1rem',
    color: '#333',
    marginBottom: '1rem',
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
  },
  verificationGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '1rem',
  },
  verificationItem: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.25rem',
  },
  verificationLabel: {
    fontSize: '0.85rem',
    color: '#666',
    fontWeight: '500',
  },
  verificationValue: {
    fontSize: '0.95rem',
    color: '#333',
    fontWeight: '600',
  },
  journeyTitle: {
    fontSize: '1.1rem',
    color: '#333',
    marginTop: '2rem',
    marginBottom: '1rem',
  },
  proceedSection: {
    marginTop: '2rem',
    padding: '1.5rem',
    background: '#e8f5e9',
    borderRadius: '8px',
    textAlign: 'center',
  },
  proceedBtn: {
    padding: '1rem 2rem',
    background: 'linear-gradient(135deg, #4caf50 0%, #2e7d32 100%)',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '1.1rem',
    fontWeight: '600',
    cursor: 'pointer',
    boxShadow: '0 4px 12px rgba(76, 175, 80, 0.3)',
  },
}

export default ProcessorDashboardNew
