import React, { useState } from 'react'
import { FlaskConical, Search, CheckCircle, XCircle } from 'lucide-react'
import LoadingSpinner from '../../components/LoadingSpinner'
import ErrorMessage from '../../components/ErrorMessage'
import Toast from '../../components/Toast'

const LabDashboardNew = () => {
  const [activeTab, setActiveTab] = useState('search')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)
  const [searchBatchId, setSearchBatchId] = useState('')
  const [batchData, setBatchData] = useState(null)
  
  const [formData, setFormData] = useState({
    batchId: '',
    testType: '',
    testResults: '',
    status: '',
    certificateUrl: '',
    testDate: '',
    latitude: '',
    longitude: '',
    purityLevel: '',
    contaminants: '',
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
      
      if (!data.canTest) {
        setError('This batch cannot be tested. It may not be manufactured yet or already tested.')
      } else {
        setFormData({...formData, batchId: searchBatchId})
        setActiveTab('test')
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
      const response = await fetch('http://localhost:3000/api/herb/lab/test', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          batchId: formData.batchId,
          testType: formData.testType,
          testResults: {
            purityLevel: formData.purityLevel,
            contaminants: formData.contaminants,
            summary: formData.testResults
          },
          status: formData.status,
          certificateUrl: formData.certificateUrl,
          testDate: formData.testDate,
          location: {
            latitude: parseFloat(formData.latitude),
            longitude: parseFloat(formData.longitude)
          }
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to add lab test')
      }

      const statusText = formData.status === 'pass' ? 'PASSED ✓' : 'FAILED ✗'
      setSuccess(`Lab test completed - Status: ${statusText} for Batch ${formData.batchId}!`)
      setFormData({
        batchId: '',
        testType: '',
        testResults: '',
        status: '',
        certificateUrl: '',
        testDate: '',
        latitude: '',
        longitude: '',
        purityLevel: '',
        contaminants: '',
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
        <FlaskConical size={40} color="#2196f3" />
        <div>
          <h1 style={styles.title}>Laboratory Dashboard</h1>
          <p style={styles.subtitle}>Search batches and authenticate with Pass/Fail approval</p>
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
          style={{...styles.tab, ...(activeTab === 'test' ? styles.activeTab : {})}}
          onClick={() => setActiveTab('test')}
          disabled={!batchData || !batchData.canTest}
        >
          <FlaskConical size={20} />
          Add Test Results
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
          <p style={styles.contentDesc}>Enter the batch ID that has been manufactured</p>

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

              <div style={styles.journeyCards}>
                {batchData.chain.map((step, idx) => (
                  <div key={idx} style={styles.journeyCard}>
                    <div style={styles.journeyHeader}>
                      <span style={styles.journeyStep}>{step.step}</span>
                      <span style={styles.journeyDate}>{new Date(step.time).toLocaleDateString()}</span>
                    </div>
                    <p style={styles.journeyActor}><strong>By:</strong> {step.username}</p>
                    {step.details.herbName && <p><strong>Herb:</strong> {step.details.herbName}</p>}
                    {step.details.weight && <p><strong>Weight:</strong> {step.details.weight} kg</p>}
                    {step.details.drugPurpose && <p><strong>Purpose:</strong> {step.details.drugPurpose}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === 'test' && batchData && batchData.canTest && (
        <div style={styles.content}>
          <h2 style={styles.contentTitle}>Add Lab Test Results</h2>
          <p style={styles.contentDesc}>Batch ID: <strong>{formData.batchId}</strong></p>

          <div style={styles.approvalNotice}>
            <FlaskConical size={24} color="#2196f3" />
            <p>Your approval decision will determine if this batch can proceed to distribution</p>
          </div>

          <form onSubmit={handleSubmit} style={styles.form}>
            <div style={styles.formGrid}>
              <div style={styles.inputGroup}>
                <label style={styles.label}>Test Type *</label>
                <select
                  name="testType"
                  value={formData.testType}
                  onChange={handleChange}
                  style={styles.input}
                  required
                >
                  <option value="">Select Test Type</option>
                  <option value="Quality Analysis">Quality Analysis</option>
                  <option value="Pesticide Testing">Pesticide Testing</option>
                  <option value="DNA Barcoding">DNA Barcoding</option>
                  <option value="Heavy Metal Testing">Heavy Metal Testing</option>
                  <option value="Microbial Testing">Microbial Testing</option>
                  <option value="Purity Testing">Purity Testing</option>
                </select>
              </div>

              <div style={styles.inputGroup}>
                <label style={styles.label}>Purity Level (%)</label>
                <input
                  type="number"
                  name="purityLevel"
                  value={formData.purityLevel}
                  onChange={handleChange}
                  style={styles.input}
                  placeholder="e.g., 98.5"
                  step="0.1"
                  min="0"
                  max="100"
                />
              </div>

              <div style={styles.inputGroup}>
                <label style={styles.label}>Contaminants Detected</label>
                <input
                  type="text"
                  name="contaminants"
                  value={formData.contaminants}
                  onChange={handleChange}
                  style={styles.input}
                  placeholder="e.g., None, or list contaminants"
                />
              </div>

              <div style={styles.inputGroup}>
                <label style={styles.label}>Test Date *</label>
                <input
                  type="date"
                  name="testDate"
                  value={formData.testDate}
                  onChange={handleChange}
                  style={styles.input}
                  required
                />
              </div>

              <div style={styles.inputGroup}>
                <label style={styles.label}>Certificate URL</label>
                <input
                  type="url"
                  name="certificateUrl"
                  value={formData.certificateUrl}
                  onChange={handleChange}
                  style={styles.input}
                  placeholder="https://example.com/certificate.pdf"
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
              <label style={styles.label}>Test Results Summary *</label>
              <textarea
                name="testResults"
                value={formData.testResults}
                onChange={handleChange}
                style={{...styles.input, minHeight: '100px'}}
                placeholder="Detailed test results and observations..."
                required
              />
            </div>

            <div style={styles.approvalSection}>
              <h3 style={styles.approvalTitle}>Approval Decision *</h3>
              <p style={styles.approvalDesc}>Select Pass or Fail based on test results</p>
              
              <div style={styles.approvalButtons}>
                <button
                  type="button"
                  style={{
                    ...styles.approvalBtn,
                    ...styles.passBtn,
                    ...(formData.status === 'pass' ? styles.selectedBtn : {})
                  }}
                  onClick={() => setFormData({...formData, status: 'pass'})}
                >
                  <CheckCircle size={24} />
                  PASS
                </button>
                <button
                  type="button"
                  style={{
                    ...styles.approvalBtn,
                    ...styles.failBtn,
                    ...(formData.status === 'fail' ? styles.selectedBtn : {})
                  }}
                  onClick={() => setFormData({...formData, status: 'fail'})}
                >
                  <XCircle size={24} />
                  FAIL
                </button>
              </div>
            </div>

            <button 
              type="submit" 
              style={styles.submitBtn}
              disabled={loading || !formData.status}
            >
              {loading ? 'Submitting...' : 'Submit Test Results & Approval'}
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
    color: '#1976d2',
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
    color: '#1976d2',
    borderBottom: '3px solid #1976d2',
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
    background: 'linear-gradient(135deg, #2196f3 0%, #1976d2 100%)',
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
  journeyCards: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
    gap: '1rem',
  },
  journeyCard: {
    background: 'white',
    padding: '1rem',
    borderRadius: '6px',
    border: '1px solid #e0e0e0',
    fontSize: '0.9rem',
  },
  journeyHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    marginBottom: '0.75rem',
    paddingBottom: '0.75rem',
    borderBottom: '1px solid #e0e0e0',
  },
  journeyStep: {
    fontWeight: '600',
    color: '#2196f3',
    textTransform: 'capitalize',
  },
  journeyDate: {
    fontSize: '0.85rem',
    color: '#666',
  },
  journeyActor: {
    marginBottom: '0.5rem',
  },
  approvalNotice: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
    padding: '1rem',
    background: '#e3f2fd',
    borderRadius: '8px',
    marginBottom: '2rem',
    border: '1px solid #2196f3',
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
  approvalSection: {
    padding: '1.5rem',
    background: '#f5f5f5',
    borderRadius: '8px',
    marginTop: '1rem',
  },
  approvalTitle: {
    fontSize: '1.2rem',
    color: '#333',
    marginBottom: '0.5rem',
  },
  approvalDesc: {
    color: '#666',
    marginBottom: '1.5rem',
  },
  approvalButtons: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '1rem',
  },
  approvalBtn: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.75rem',
    padding: '1.5rem',
    border: '3px solid',
    borderRadius: '8px',
    fontSize: '1.2rem',
    fontWeight: '700',
    cursor: 'pointer',
    transition: 'all 0.3s',
    background: 'white',
  },
  passBtn: {
    borderColor: '#4caf50',
    color: '#4caf50',
  },
  failBtn: {
    borderColor: '#f44336',
    color: '#f44336',
  },
  selectedBtn: {
    transform: 'scale(1.05)',
    boxShadow: '0 8px 16px rgba(0,0,0,0.15)',
  },
  submitBtn: {
    padding: '1rem',
    background: 'linear-gradient(135deg, #2196f3 0%, #1976d2 100%)',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '1.1rem',
    fontWeight: '600',
    cursor: 'pointer',
  },
}

export default LabDashboardNew
