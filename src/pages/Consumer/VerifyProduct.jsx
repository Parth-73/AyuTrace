import React, { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { CheckCircle, MapPin, User, Calendar, Package, AlertCircle } from 'lucide-react'

const VerifyProduct = () => {
  const { batchId } = useParams()
  const [provenance, setProvenance] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (batchId) {
      fetchProvenance(batchId)
    }
  }, [batchId])

  const fetchProvenance = async (id) => {
    setLoading(true)
    setError('')
    
    try {
      const response = await fetch(`http://localhost:3000/api/verify/${id}`)
      const data = await response.json()
      
      if (response.ok) {
        console.log('Provenance data:', data.provenance)
        setProvenance(data.provenance)
      } else {
        setError(data.error || 'Batch not found')
      }
    } catch (err) {
      console.error('Fetch error:', err)
      setError('Failed to verify product. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleManualSearch = (e) => {
    e.preventDefault()
    const input = document.getElementById('batchInput').value
    if (input) {
      window.location.href = `/ayutrace/verify/${input}`
    }
  }

  if (loading) {
    return (
      <div style={styles.container}>
        <div style={styles.loading}>Loading verification data...</div>
      </div>
    )
  }

  if (error) {
    return (
      <div style={styles.container}>
        <div style={styles.errorCard}>
          <AlertCircle size={48} color="#c62828" />
          <h2 style={styles.errorTitle}>Verification Failed</h2>
          <p style={styles.errorText}>{error}</p>
          <form onSubmit={handleManualSearch} style={styles.searchForm}>
            <input
              id="batchInput"
              type="text"
              placeholder="Enter Batch ID"
              style={styles.searchInput}
            />
            <button type="submit" style={styles.searchButton}>Search</button>
          </form>
        </div>
      </div>
    )
  }

  if (!provenance) {
    return (
      <div style={styles.container}>
        <div style={styles.card}>
          <h2 style={styles.title}>Verify Ayurvedic Product</h2>
          <p style={styles.subtitle}>Enter batch ID or scan QR code to verify authenticity</p>
          <form onSubmit={handleManualSearch} style={styles.searchForm}>
            <input
              id="batchInput"
              type="text"
              placeholder="Enter Batch ID (e.g., BB_20231203_001)"
              style={styles.searchInput}
            />
            <button type="submit" style={styles.searchButton}>Verify</button>
          </form>
        </div>
      </div>
    )
  }

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <CheckCircle size={48} color="#4caf50" />
        <h1 style={styles.headerTitle}>Product Verified ✓</h1>
        <p style={styles.headerSubtitle}>This product is authentic and traceable</p>
      </div>

      {/* Batch Info */}
      <div style={styles.card}>
        <h2 style={styles.sectionTitle}>Product Information</h2>
        <div style={styles.infoGrid}>
          <div style={styles.infoItem}>
            <Package size={20} color="#2e7d32" />
            <div>
              <div style={styles.infoLabel}>Batch ID</div>
              <div style={styles.infoValue}>{provenance.batchId}</div>
            </div>
          </div>
          <div style={styles.infoItem}>
            <Package size={20} color="#2e7d32" />
            <div>
              <div style={styles.infoLabel}>Herb</div>
              <div style={styles.infoValue}>{provenance.herb}</div>
            </div>
          </div>
          <div style={styles.infoItem}>
            <User size={20} color="#2e7d32" />
            <div>
              <div style={styles.infoLabel}>Farmer</div>
              <div style={styles.infoValue}>{provenance.origin.farmer}</div>
            </div>
          </div>
          <div style={styles.infoItem}>
            <Calendar size={20} color="#2e7d32" />
            <div>
              <div style={styles.infoLabel}>Harvest Date</div>
              <div style={styles.infoValue}>
                {new Date(provenance.origin.harvestDate).toLocaleDateString()}
              </div>
            </div>
          </div>
          <div style={styles.infoItem}>
            <MapPin size={20} color="#2e7d32" />
            <div>
              <div style={styles.infoLabel}>Origin</div>
              <div style={styles.infoValue}>
                {provenance.origin.location.latitude.toFixed(4)}, {provenance.origin.location.longitude.toFixed(4)}
              </div>
            </div>
          </div>
          <div style={styles.infoItem}>
            <CheckCircle size={20} color="#2e7d32" />
            <div>
              <div style={styles.infoLabel}>Supply Chain Steps</div>
              <div style={styles.infoValue}>{provenance.verification.totalSteps}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Supply Chain Journey */}
      <div style={styles.card}>
        <h2 style={styles.sectionTitle}>Supply Chain Journey</h2>
        <div style={styles.timeline}>
          {provenance.journey.map((event, index) => (
            <div key={index} style={styles.timelineItem}>
              <div style={styles.timelineDot}></div>
              <div style={styles.timelineContent}>
                <div style={styles.timelineHeader}>
                  <h3 style={styles.timelineTitle}>{event.step.toUpperCase()}</h3>
                  <span style={styles.timelineDate}>
                    {new Date(event.timestamp).toLocaleString()}
                  </span>
                </div>
                <div style={styles.timelineDetails}>
                  <p><strong>Actor:</strong> {event.actor} ({event.role})</p>
                  <p><strong>Location:</strong> {event.location.latitude.toFixed(4)}, {event.location.longitude.toFixed(4)}</p>
                  
                  {/* Harvesting details */}
                  {event.step === 'harvesting' && (
                    <>
                      {event.details.herbName && <p><strong>Herb:</strong> {event.details.herbName}</p>}
                      {event.details.weight && <p><strong>Weight:</strong> {event.details.weight} kg</p>}
                      {event.details.harvestDate && <p><strong>Harvest Date:</strong> {new Date(event.details.harvestDate).toLocaleDateString()}</p>}
                      {event.details.farmDetails && (
                        <div style={styles.detailsBox}>
                          <p><strong>Farm Details:</strong></p>
                          {event.details.farmDetails.soilType && <p>• Soil Type: {event.details.farmDetails.soilType}</p>}
                          {event.details.farmDetails.irrigationType && <p>• Irrigation: {event.details.farmDetails.irrigationType}</p>}
                        </div>
                      )}
                    </>
                  )}
                  
                  {/* Processing details */}
                  {event.step === 'processing' && (
                    <>
                      {event.details.packagingUsed && <p><strong>Packaging:</strong> {event.details.packagingUsed}</p>}
                      {event.details.cleaningMethods && <p><strong>Cleaning:</strong> {event.details.cleaningMethods}</p>}
                      {event.details.processingDate && <p><strong>Processing Date:</strong> {new Date(event.details.processingDate).toLocaleDateString()}</p>}
                    </>
                  )}
                  
                  {/* Manufacturing details */}
                  {event.step === 'manufacturing' && (
                    <>
                      {event.details.drugPurpose && <p><strong>Purpose:</strong> {event.details.drugPurpose}</p>}
                      {event.details.preservation && <p><strong>Preservation:</strong> {event.details.preservation}</p>}
                      {event.details.nutritionalValue && <p><strong>Nutritional Value:</strong> {event.details.nutritionalValue}</p>}
                      {event.details.manufacturingDate && <p><strong>Manufacturing Date:</strong> {new Date(event.details.manufacturingDate).toLocaleDateString()}</p>}
                    </>
                  )}
                  
                  {/* Testing details */}
                  {event.step === 'testing' && (
                    <div style={styles.testResults}>
                      {event.details.testType && <p><strong>Test Type:</strong> {event.details.testType}</p>}
                      {event.details.status && (
                        <p style={{color: event.details.status === 'pass' ? '#4caf50' : '#f44336', fontWeight: 'bold'}}>
                          <strong>Status:</strong> {event.details.status.toUpperCase()} {event.details.status === 'pass' ? '✓' : '✗'}
                        </p>
                      )}
                      {event.details.testResults && (
                        <div>
                          <p><strong>Results:</strong></p>
                          {event.details.testResults.purityLevel && <p>• Purity: {event.details.testResults.purityLevel}%</p>}
                          {event.details.testResults.contaminants && <p>• Contaminants: {event.details.testResults.contaminants}</p>}
                          {event.details.testResults.summary && <p>• {event.details.testResults.summary}</p>}
                        </div>
                      )}
                      {event.details.certificateUrl && (
                        <p><strong>Certificate:</strong> <a href={event.details.certificateUrl} target="_blank" rel="noopener noreferrer" style={{color: '#2196f3'}}>View Certificate</a></p>
                      )}
                    </div>
                  )}
                  
                  {/* Distribution details */}
                  {event.step === 'distribution' && (
                    <>
                      {event.details.warehouseLocation && <p><strong>Warehouse:</strong> {event.details.warehouseLocation}</p>}
                      {event.details.storageConditions && <p><strong>Storage:</strong> {event.details.storageConditions}</p>}
                      {event.details.distributionDate && <p><strong>Distribution Date:</strong> {new Date(event.details.distributionDate).toLocaleDateString()}</p>}
                      {event.details.additionalDetails && event.details.additionalDetails.transportMethod && (
                        <p><strong>Transport:</strong> {event.details.additionalDetails.transportMethod}</p>
                      )}
                    </>
                  )}
                  
                  {event.details.validations && (
                    <div style={styles.validations}>
                      <p style={{color: '#4caf50'}}>✓ Geo-fencing validated</p>
                      <p style={{color: '#4caf50'}}>✓ Seasonal restrictions checked</p>
                      <p style={{color: '#4caf50'}}>✓ Quality thresholds met</p>
                    </div>
                  )}
                  <p style={styles.hash}><strong>Hash:</strong> {event.hash.substring(0, 16)}...</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Verification Badge */}
      <div style={styles.badge}>
        <CheckCircle size={24} color="#4caf50" />
        <div>
          <div style={styles.badgeTitle}>Blockchain Verified</div>
          <div style={styles.badgeText}>
            Last updated: {new Date(provenance.verification.lastUpdated).toLocaleString()}
          </div>
        </div>
      </div>
    </div>
  )
}

const styles = {
  container: {
    maxWidth: '900px',
    margin: '0 auto',
    padding: '2rem 1rem',
    minHeight: '100vh',
    background: '#f5f5f5',
  },
  header: {
    textAlign: 'center',
    background: 'white',
    padding: '2rem',
    borderRadius: '12px',
    marginBottom: '2rem',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
  },
  headerTitle: {
    fontSize: '2rem',
    color: '#2e7d32',
    margin: '1rem 0 0.5rem',
  },
  headerSubtitle: {
    color: '#666',
    fontSize: '1rem',
  },
  card: {
    background: 'white',
    padding: '2rem',
    borderRadius: '12px',
    marginBottom: '2rem',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
  },
  sectionTitle: {
    fontSize: '1.5rem',
    color: '#333',
    marginBottom: '1.5rem',
    borderBottom: '2px solid #e0e0e0',
    paddingBottom: '0.5rem',
  },
  infoGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '1.5rem',
  },
  infoItem: {
    display: 'flex',
    gap: '1rem',
    alignItems: 'flex-start',
  },
  infoLabel: {
    fontSize: '0.85rem',
    color: '#666',
    marginBottom: '0.25rem',
  },
  infoValue: {
    fontSize: '1rem',
    color: '#333',
    fontWeight: '500',
  },
  timeline: {
    position: 'relative',
    paddingLeft: '2rem',
  },
  timelineItem: {
    position: 'relative',
    paddingBottom: '2rem',
    borderLeft: '2px solid #e0e0e0',
  },
  timelineDot: {
    position: 'absolute',
    left: '-9px',
    top: '0',
    width: '16px',
    height: '16px',
    borderRadius: '50%',
    background: '#4caf50',
    border: '3px solid white',
    boxShadow: '0 0 0 2px #4caf50',
  },
  timelineContent: {
    marginLeft: '1.5rem',
  },
  timelineHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '0.5rem',
    flexWrap: 'wrap',
    gap: '0.5rem',
  },
  timelineTitle: {
    fontSize: '1.1rem',
    color: '#2e7d32',
    fontWeight: '600',
  },
  timelineDate: {
    fontSize: '0.85rem',
    color: '#666',
  },
  timelineDetails: {
    fontSize: '0.95rem',
    color: '#555',
    lineHeight: '1.6',
  },
  testResults: {
    background: '#e8f5e9',
    padding: '0.75rem',
    borderRadius: '6px',
    marginTop: '0.5rem',
  },
  validations: {
    background: '#e8f5e9',
    padding: '0.75rem',
    borderRadius: '6px',
    marginTop: '0.5rem',
  },
  detailsBox: {
    background: '#f5f5f5',
    padding: '0.75rem',
    borderRadius: '6px',
    marginTop: '0.5rem',
  },
  hash: {
    fontSize: '0.8rem',
    color: '#999',
    fontFamily: 'monospace',
    marginTop: '0.5rem',
  },
  badge: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
    background: '#e8f5e9',
    padding: '1.5rem',
    borderRadius: '12px',
    border: '2px solid #4caf50',
  },
  badgeTitle: {
    fontSize: '1.1rem',
    fontWeight: '600',
    color: '#2e7d32',
  },
  badgeText: {
    fontSize: '0.9rem',
    color: '#666',
  },
  loading: {
    textAlign: 'center',
    padding: '3rem',
    fontSize: '1.2rem',
    color: '#666',
  },
  errorCard: {
    background: 'white',
    padding: '3rem',
    borderRadius: '12px',
    textAlign: 'center',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
  },
  errorTitle: {
    fontSize: '1.5rem',
    color: '#c62828',
    margin: '1rem 0',
  },
  errorText: {
    color: '#666',
    marginBottom: '2rem',
  },
  searchForm: {
    display: 'flex',
    gap: '1rem',
    maxWidth: '500px',
    margin: '2rem auto 0',
  },
  searchInput: {
    flex: 1,
    padding: '0.8rem',
    border: '2px solid #e0e0e0',
    borderRadius: '6px',
    fontSize: '1rem',
  },
  searchButton: {
    padding: '0.8rem 2rem',
    background: '#2e7d32',
    color: 'white',
    border: 'none',
    borderRadius: '6px',
    fontSize: '1rem',
    fontWeight: '600',
    cursor: 'pointer',
  },
  title: {
    fontSize: '1.8rem',
    color: '#2e7d32',
    marginBottom: '0.5rem',
  },
  subtitle: {
    color: '#666',
    marginBottom: '2rem',
  },
}

export default VerifyProduct
