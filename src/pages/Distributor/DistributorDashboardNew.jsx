import React, { useState } from 'react'
import { Truck, Search, Plus, QrCode, Download, X } from 'lucide-react'
import LoadingSpinner from '../../components/LoadingSpinner'
import ErrorMessage from '../../components/ErrorMessage'
import Toast from '../../components/Toast'

const DistributorDashboardNew = () => {
  const [activeTab, setActiveTab] = useState('search')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)
  const [searchBatchId, setSearchBatchId] = useState('')
  const [batchData, setBatchData] = useState(null)
  const [qrCodeData, setQrCodeData] = useState(null)
  const [showQrModal, setShowQrModal] = useState(false)
  
  const [formData, setFormData] = useState({
    batchId: '',
    warehouseLocation: '',
    storageConditions: '',
    distributionDate: '',
    latitude: '',
    longitude: '',
    transportMethod: '',
    estimatedDelivery: '',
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
      
      if (!data.canDistribute) {
        setError('This batch cannot be distributed. It may not be tested yet, failed testing, or already distributed.')
      } else {
        setFormData({...formData, batchId: searchBatchId})
        setActiveTab('distribute')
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
      const response = await fetch('http://localhost:3000/api/herb/distributor/distribute', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          batchId: formData.batchId,
          warehouseLocation: formData.warehouseLocation,
          storageConditions: formData.storageConditions,
          distributionDate: formData.distributionDate,
          location: {
            latitude: parseFloat(formData.latitude),
            longitude: parseFloat(formData.longitude)
          },
          additionalDetails: {
            transportMethod: formData.transportMethod,
            estimatedDelivery: formData.estimatedDelivery,
            notes: formData.additionalNotes
          }
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to add distribution details')
      }

      // Show QR code modal
      setQrCodeData({
        qrCode: data.qrCode,
        batchId: data.batchId
      })
      setShowQrModal(true)
      
      setSuccess(`Distribution completed! QR Code generated for Batch ${formData.batchId}!`)
      setFormData({
        batchId: '',
        warehouseLocation: '',
        storageConditions: '',
        distributionDate: '',
        latitude: '',
        longitude: '',
        transportMethod: '',
        estimatedDelivery: '',
        additionalNotes: ''
      })
      setBatchData(null)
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

  const downloadQRCode = () => {
    if (!qrCodeData) return
    
    const link = document.createElement('a')
    link.href = qrCodeData.qrCode
    link.download = `QR_${qrCodeData.batchId}.png`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const closeModal = () => {
    setShowQrModal(false)
    setActiveTab('search')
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

      {/* QR Code Modal */}
      {showQrModal && qrCodeData && (
        <div style={styles.modalOverlay} onClick={closeModal}>
          <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
            <button style={styles.closeBtn} onClick={closeModal}>
              <X size={24} />
            </button>
            
            <div style={styles.modalContent}>
              <div style={styles.modalHeader}>
                <QrCode size={48} color="#9c27b0" />
                <h2 style={styles.modalTitle}>QR Code Generated!</h2>
              </div>
              
              <p style={styles.modalDesc}>
                Batch ID: <strong>{qrCodeData.batchId}</strong>
              </p>
              
              <div style={styles.qrCodeContainer}>
                <img 
                  src={qrCodeData.qrCode} 
                  alt="QR Code" 
                  style={styles.qrCodeImage}
                />
              </div>
              
              <p style={styles.modalInfo}>
                This QR code contains the complete herb journey. Consumers can scan it to verify authenticity and view all details.
              </p>
              
              <div style={styles.modalButtons}>
                <button style={styles.downloadBtn} onClick={downloadQRCode}>
                  <Download size={20} />
                  Download QR Code
                </button>
                <button style={styles.doneBtn} onClick={closeModal}>
                  Done
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div style={styles.header}>
        <Truck size={40} color="#9c27b0" />
        <div>
          <h1 style={styles.title}>Distributor Dashboard</h1>
          <p style={styles.subtitle}>Search batches, add distribution details & generate QR codes</p>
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
          style={{...styles.tab, ...(activeTab === 'distribute' ? styles.activeTab : {})}}
          onClick={() => setActiveTab('distribute')}
          disabled={!batchData || !batchData.canDistribute}
        >
          <Plus size={20} />
          Add Distribution Details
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
          <p style={styles.contentDesc}>Enter the batch ID that has been tested and approved</p>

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
                  <strong>Next Stage:</strong> {batchData.nextStage || 'Final Stage'}
                </div>
                <div style={styles.infoItem}>
                  <strong>Total Steps:</strong> {batchData.chain.length}
                </div>
              </div>

              <div style={styles.completionStatus}>
                <h4 style={styles.completionTitle}>Journey Completion Status</h4>
                <div style={styles.progressBar}>
                  <div style={{...styles.progressFill, width: `${(batchData.chain.length / 5) * 100}%`}}></div>
                </div>
                <p style={styles.progressText}>{batchData.chain.length} of 5 stages completed</p>
              </div>

              <div style={styles.stagesList}>
                {['farming', 'processing', 'manufacturing', 'testing', 'distribution'].map((stage, idx) => {
                  const completed = batchData.chain.some(s => s.step === stage)
                  return (
                    <div key={idx} style={{...styles.stageItem, ...(completed ? styles.stageCompleted : {})}}>
                      <div style={styles.stageNumber}>{idx + 1}</div>
                      <span style={styles.stageName}>{stage}</span>
                      {completed && <span style={styles.checkmark}>✓</span>}
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === 'distribute' && batchData && batchData.canDistribute && (
        <div style={styles.content}>
          <h2 style={styles.contentTitle}>Add Distribution Details</h2>
          <p style={styles.contentDesc}>Batch ID: <strong>{formData.batchId}</strong></p>

          <div style={styles.finalStageNotice}>
            <QrCode size={24} color="#9c27b0" />
            <p>This is the final stage! After submission, a QR code will be generated for consumer verification.</p>
          </div>

          <form onSubmit={handleSubmit} style={styles.form}>
            <div style={styles.formGrid}>
              <div style={styles.inputGroup}>
                <label style={styles.label}>Warehouse Location *</label>
                <input
                  type="text"
                  name="warehouseLocation"
                  value={formData.warehouseLocation}
                  onChange={handleChange}
                  style={styles.input}
                  placeholder="e.g., Warehouse A, Jaipur"
                  required
                />
              </div>

              <div style={styles.inputGroup}>
                <label style={styles.label}>Storage Conditions *</label>
                <input
                  type="text"
                  name="storageConditions"
                  value={formData.storageConditions}
                  onChange={handleChange}
                  style={styles.input}
                  placeholder="e.g., Cool, dry place at 15-25°C"
                  required
                />
              </div>

              <div style={styles.inputGroup}>
                <label style={styles.label}>Distribution Date *</label>
                <input
                  type="date"
                  name="distributionDate"
                  value={formData.distributionDate}
                  onChange={handleChange}
                  style={styles.input}
                  required
                />
              </div>

              <div style={styles.inputGroup}>
                <label style={styles.label}>Transport Method</label>
                <input
                  type="text"
                  name="transportMethod"
                  value={formData.transportMethod}
                  onChange={handleChange}
                  style={styles.input}
                  placeholder="e.g., Refrigerated truck"
                />
              </div>

              <div style={styles.inputGroup}>
                <label style={styles.label}>Estimated Delivery</label>
                <input
                  type="date"
                  name="estimatedDelivery"
                  value={formData.estimatedDelivery}
                  onChange={handleChange}
                  style={styles.input}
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
                placeholder="Any additional distribution information..."
              />
            </div>

            <button 
              type="submit" 
              style={styles.submitBtn}
              disabled={loading}
            >
              {loading ? 'Submitting...' : '🎉 Complete Distribution & Generate QR Code'}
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
    color: '#7b1fa2',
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
    color: '#7b1fa2',
    borderBottom: '3px solid #7b1fa2',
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
    background: 'linear-gradient(135deg, #9c27b0 0%, #7b1fa2 100%)',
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
  completionStatus: {
    marginTop: '1.5rem',
    padding: '1rem',
    background: 'white',
    borderRadius: '6px',
  },
  completionTitle: {
    fontSize: '1rem',
    marginBottom: '1rem',
    color: '#333',
  },
  progressBar: {
    width: '100%',
    height: '12px',
    background: '#e0e0e0',
    borderRadius: '6px',
    overflow: 'hidden',
    marginBottom: '0.5rem',
  },
  progressFill: {
    height: '100%',
    background: 'linear-gradient(90deg, #9c27b0 0%, #7b1fa2 100%)',
    transition: 'width 0.5s ease',
  },
  progressText: {
    fontSize: '0.9rem',
    color: '#666',
    textAlign: 'center',
  },
  stagesList: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
    gap: '0.75rem',
    marginTop: '1.5rem',
  },
  stageItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    padding: '0.75rem',
    background: 'white',
    borderRadius: '6px',
    border: '2px solid #e0e0e0',
  },
  stageCompleted: {
    borderColor: '#4caf50',
    background: '#e8f5e9',
  },
  stageNumber: {
    width: '24px',
    height: '24px',
    borderRadius: '50%',
    background: '#e0e0e0',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '0.85rem',
    fontWeight: '600',
  },
  stageName: {
    flex: 1,
    fontSize: '0.9rem',
    textTransform: 'capitalize',
  },
  checkmark: {
    color: '#4caf50',
    fontSize: '1.2rem',
    fontWeight: 'bold',
  },
  finalStageNotice: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
    padding: '1rem',
    background: '#f3e5f5',
    borderRadius: '8px',
    marginBottom: '2rem',
    border: '1px solid #9c27b0',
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
    background: 'linear-gradient(135deg, #9c27b0 0%, #7b1fa2 100%)',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '1.1rem',
    fontWeight: '600',
    cursor: 'pointer',
  },
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: 'rgba(0,0,0,0.7)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 9999,
    padding: '1rem',
  },
  modal: {
    background: 'white',
    borderRadius: '16px',
    maxWidth: '500px',
    width: '100%',
    position: 'relative',
    animation: 'fadeIn 0.3s ease-out',
  },
  closeBtn: {
    position: 'absolute',
    top: '1rem',
    right: '1rem',
    background: 'transparent',
    border: 'none',
    cursor: 'pointer',
    padding: '0.5rem',
    borderRadius: '50%',
    transition: 'background 0.3s',
  },
  modalContent: {
    padding: '2rem',
    textAlign: 'center',
  },
  modalHeader: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '1rem',
    marginBottom: '1rem',
  },
  modalTitle: {
    fontSize: '1.8rem',
    color: '#7b1fa2',
    margin: 0,
  },
  modalDesc: {
    color: '#666',
    marginBottom: '2rem',
    fontSize: '1.1rem',
  },
  qrCodeContainer: {
    display: 'flex',
    justifyContent: 'center',
    padding: '2rem',
    background: '#f5f5f5',
    borderRadius: '12px',
    marginBottom: '1.5rem',
  },
  qrCodeImage: {
    maxWidth: '250px',
    width: '100%',
    height: 'auto',
  },
  modalInfo: {
    color: '#666',
    fontSize: '0.95rem',
    lineHeight: '1.6',
    marginBottom: '2rem',
  },
  modalButtons: {
    display: 'flex',
    gap: '1rem',
    flexWrap: 'wrap',
  },
  downloadBtn: {
    flex: 1,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.5rem',
    padding: '1rem',
    background: 'linear-gradient(135deg, #9c27b0 0%, #7b1fa2 100%)',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '1rem',
    fontWeight: '600',
    cursor: 'pointer',
  },
  doneBtn: {
    flex: 1,
    padding: '1rem',
    background: '#e0e0e0',
    color: '#333',
    border: 'none',
    borderRadius: '8px',
    fontSize: '1rem',
    fontWeight: '600',
    cursor: 'pointer',
  },
}

export default DistributorDashboardNew
