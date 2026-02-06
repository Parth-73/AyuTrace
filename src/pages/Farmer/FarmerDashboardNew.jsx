import React, { useState, useEffect } from 'react'
import { Sprout, Plus, Search, Package, Wifi, Settings } from 'lucide-react'
import LoadingSpinner from '../../components/LoadingSpinner'
import ErrorMessage from '../../components/ErrorMessage'
import Toast from '../../components/Toast'
import IoTDashboard from '../../components/IoTDashboard'
import ESP8266Manager from '../../components/ESP8266Manager'

const FarmerDashboardNew = () => {
  const [activeTab, setActiveTab] = useState('register')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)
  const [myBatches, setMyBatches] = useState([])
  
  const [formData, setFormData] = useState({
    herbName: '',
    weight: '',
    harvestDate: '',
    latitude: '',
    longitude: '',
    soilType: '',
    irrigationMethod: '',
    fertilizers: '',
    pesticides: ''
  })

  useEffect(() => {
    if (activeTab === 'myBatches') {
      fetchMyBatches()
    }
  }, [activeTab])

  const fetchMyBatches = async () => {
    setLoading(true)
    try {
      const token = localStorage.getItem('ayutrace_auth_token')
      const response = await fetch('http://localhost:3000/api/herb/batches?myBatches=true', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
      const data = await response.json()
      setMyBatches(data.batches || [])
    } catch (err) {
      setError('Failed to fetch batches')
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
      const response = await fetch('http://localhost:3000/api/herb/farmer/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          herbName: formData.herbName,
          weight: parseFloat(formData.weight),
          harvestDate: formData.harvestDate,
          location: {
            latitude: parseFloat(formData.latitude),
            longitude: parseFloat(formData.longitude)
          },
          farmDetails: {
            soilType: formData.soilType,
            irrigationMethod: formData.irrigationMethod,
            fertilizers: formData.fertilizers,
            pesticides: formData.pesticides,
            quality: {}
          }
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to register herb')
      }

      setSuccess(`Herb registered successfully! Batch ID: ${data.batchId}`)
      setFormData({
        herbName: '',
        weight: '',
        harvestDate: '',
        latitude: '',
        longitude: '',
        soilType: '',
        irrigationMethod: '',
        fertilizers: '',
        pesticides: ''
      })
      
      // Refresh batches
      fetchMyBatches()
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
        <Sprout size={40} color="#8bc34a" />
        <div>
          <h1 style={styles.title}>Farmer Dashboard</h1>
          <p style={styles.subtitle}>Register herbs and track your batches</p>
        </div>
      </div>

      <div style={styles.tabs}>
        <button
          style={{...styles.tab, ...(activeTab === 'register' ? styles.activeTab : {})}}
          onClick={() => setActiveTab('register')}
        >
          <Plus size={20} />
          Register Herb
        </button>
        <button
          style={{...styles.tab, ...(activeTab === 'myBatches' ? styles.activeTab : {})}}
          onClick={() => setActiveTab('myBatches')}
        >
          <Package size={20} />
          My Batches
        </button>
        <button
          style={{...styles.tab, ...(activeTab === 'iot' ? styles.activeTab : {})}}
          onClick={() => setActiveTab('iot')}
        >
          <Wifi size={20} />
          IoT Dashboard
        </button>
        <button
          style={{...styles.tab, ...(activeTab === 'esp8266' ? styles.activeTab : {})}}
          onClick={() => setActiveTab('esp8266')}
        >
          <Settings size={20} />
          ESP8266 Manager
        </button>
      </div>

      {error && (
        <ErrorMessage 
          message={error}
          type="error"
          onClose={() => setError(null)}
        />
      )}

      {activeTab === 'register' && (
        <div style={styles.content}>
          <h2 style={styles.contentTitle}>Register New Herb Batch</h2>
          <p style={styles.contentDesc}>Fill in the details to create a unique batch ID on the blockchain</p>

          <form onSubmit={handleSubmit} style={styles.form}>
            <div style={styles.formGrid}>
              <div style={styles.inputGroup}>
                <label style={styles.label}>Herb Name *</label>
                <select
                  name="herbName"
                  value={formData.herbName}
                  onChange={handleChange}
                  style={styles.input}
                  required
                >
                  <option value="">Select Herb</option>
                  <option value="Ashwagandha">Ashwagandha</option>
                  <option value="Tulsi">Tulsi</option>
                  <option value="Brahmi">Brahmi</option>
                  <option value="Turmeric">Turmeric</option>
                  <option value="Neem">Neem</option>
                  <option value="Amla">Amla</option>
                  <option value="Giloy">Giloy</option>
                  <option value="Shatavari">Shatavari</option>
                </select>
              </div>

              <div style={styles.inputGroup}>
                <label style={styles.label}>Weight (kg) *</label>
                <input
                  type="number"
                  name="weight"
                  value={formData.weight}
                  onChange={handleChange}
                  style={styles.input}
                  placeholder="Enter weight in kg"
                  step="0.01"
                  required
                />
              </div>

              <div style={styles.inputGroup}>
                <label style={styles.label}>Harvest Date *</label>
                <input
                  type="date"
                  name="harvestDate"
                  value={formData.harvestDate}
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
                <label style={styles.label}>Soil Type</label>
                <input
                  type="text"
                  name="soilType"
                  value={formData.soilType}
                  onChange={handleChange}
                  style={styles.input}
                  placeholder="e.g., Loamy"
                />
              </div>

              <div style={styles.inputGroup}>
                <label style={styles.label}>Irrigation Method</label>
                <input
                  type="text"
                  name="irrigationMethod"
                  value={formData.irrigationMethod}
                  onChange={handleChange}
                  style={styles.input}
                  placeholder="e.g., Drip irrigation"
                />
              </div>

              <div style={styles.inputGroup}>
                <label style={styles.label}>Fertilizers Used</label>
                <input
                  type="text"
                  name="fertilizers"
                  value={formData.fertilizers}
                  onChange={handleChange}
                  style={styles.input}
                  placeholder="e.g., Organic compost"
                />
              </div>
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>Pesticides Used (if any)</label>
              <textarea
                name="pesticides"
                value={formData.pesticides}
                onChange={handleChange}
                style={{...styles.input, minHeight: '80px'}}
                placeholder="List any pesticides used or write 'None'"
              />
            </div>

            <button 
              type="submit" 
              style={styles.submitBtn}
              disabled={loading}
            >
              {loading ? 'Registering...' : 'Register Herb & Create Batch ID'}
            </button>
          </form>
        </div>
      )}

      {activeTab === 'myBatches' && (
        <div style={styles.content}>
          <h2 style={styles.contentTitle}>My Registered Batches</h2>
          
          {loading ? (
            <LoadingSpinner message="Loading batches..." />
          ) : myBatches.length === 0 ? (
            <div style={styles.emptyState}>
              <Package size={60} color="#ccc" />
              <p>No batches registered yet</p>
            </div>
          ) : (
            <div style={styles.batchGrid}>
              {myBatches.map((batch, idx) => (
                <div key={idx} style={styles.batchCard}>
                  <div style={styles.batchHeader}>
                    <Sprout size={24} color="#8bc34a" />
                    <span style={styles.batchId}>{batch.batch_id}</span>
                  </div>
                  <div style={styles.batchDetails}>
                    <p><strong>Herb:</strong> {batch.details?.herbName || 'N/A'}</p>
                    <p><strong>Weight:</strong> {batch.details?.weight || 'N/A'} kg</p>
                    <p><strong>Stage:</strong> <span style={styles.stageBadge}>{batch.current_stage}</span></p>
                    <p><strong>Created:</strong> {new Date(batch.created_at).toLocaleDateString()}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'iot' && (
        <IoTDashboard farmerId={JSON.parse(localStorage.getItem('ayutrace_user'))?.id} />
      )}

      {activeTab === 'esp8266' && (
        <ESP8266Manager farmerId={JSON.parse(localStorage.getItem('ayutrace_user'))?.id} />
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
    color: '#689f38',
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
    color: '#689f38',
    borderBottom: '3px solid #689f38',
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
    transition: 'border-color 0.3s',
  },
  submitBtn: {
    padding: '1rem',
    background: 'linear-gradient(135deg, #8bc34a 0%, #689f38 100%)',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '1.1rem',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.3s',
  },
  batchGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 300px), 1fr))',
    gap: '1.5rem',
  },
  batchCard: {
    border: '2px solid #e0e0e0',
    borderRadius: '8px',
    padding: '1.5rem',
    transition: 'all 0.3s',
  },
  batchHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    marginBottom: '1rem',
    paddingBottom: '1rem',
    borderBottom: '1px solid #e0e0e0',
  },
  batchId: {
    fontSize: '0.9rem',
    fontWeight: '600',
    color: '#689f38',
  },
  batchDetails: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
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
  emptyState: {
    textAlign: 'center',
    padding: '3rem',
    color: '#999',
  },
}

export default FarmerDashboardNew
