import React, { useState, useEffect } from 'react'
import { Sprout, Package, Truck, CheckCircle, Plus, Search, Download } from 'lucide-react'
import { blockchainAPI, authAPI } from '../../services/api'
import { useNavigate } from 'react-router-dom'

const FarmerDashboard = () => {
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('overview')
  const [searchTerm, setSearchTerm] = useState('')
  const [batches, setBatches] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [herbForm, setHerbForm] = useState({
    herbName: '',
    herbType: '',
    weight: '',
    description: '',
    latitude: '',
    longitude: ''
  })

  useEffect(() => {
    const user = authAPI.getCurrentUser()
    if (!user || user.role !== 'farmer') {
      navigate('/farmer/login')
    }
    loadBatches()
  }, [])

  const loadBatches = async () => {
    try {
      const response = await blockchainAPI.getAllBatches()
      setBatches(response.batches)
    } catch (err) {
      console.error('Failed to load batches:', err)
    }
  }

  const stats = [
    { label: 'Total Herbs', value: batches.length.toString(), icon: Sprout, color: '#8bc34a' },
    { label: 'In Processing', value: '0', icon: Package, color: '#ff9800' },
    { label: 'Export Ready', value: '0', icon: Truck, color: '#2196f3' },
    { label: 'Blockchain Verified', value: batches.length.toString(), icon: CheckCircle, color: '#4caf50' },
  ]

  const handleRegisterHerb = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const batchId = `BB_${new Date().toISOString().split('T')[0].replace(/-/g, '')}_${Math.floor(Math.random() * 1000)}`
      
      const blockData = {
        batch_id: batchId,
        step: 'plantation',
        latitude: parseFloat(herbForm.latitude) || 28.6139,
        longitude: parseFloat(herbForm.longitude) || 77.2090,
        details: {
          herb: herbForm.herbName,
          type: herbForm.herbType,
          weight: herbForm.weight,
          description: herbForm.description
        }
      }

      const response = await blockchainAPI.addBlock(blockData)
      
      // Show success with QR code
      if (response.qrCode) {
        const qrWindow = window.open('', 'QR Code', 'width=400,height=500')
        qrWindow.document.write(`
          <html>
            <head><title>QR Code - ${batchId}</title></head>
            <body style="text-align:center; padding:20px; font-family:Arial;">
              <h2>Herb Registered Successfully!</h2>
              <p><strong>Batch ID:</strong> ${batchId}</p>
              <img src="${response.qrCode}" alt="QR Code" style="max-width:300px;"/>
              <p>Scan this QR code to verify the product</p>
              <button onclick="window.print()" style="padding:10px 20px; margin:10px; cursor:pointer;">Print</button>
              <button onclick="window.close()" style="padding:10px 20px; margin:10px; cursor:pointer;">Close</button>
            </body>
          </html>
        `)
      } else {
        alert(`Herb registered successfully! Batch ID: ${batchId}`)
      }
      
      setHerbForm({ herbName: '', herbType: '', weight: '', description: '', latitude: '', longitude: '' })
      await loadBatches() // Wait for batches to reload
      
      // Show success message
      setTimeout(() => {
        setActiveTab('overview') // Switch to overview tab to see the new herb
      }, 100)
    } catch (err) {
      setError(err.message || 'Failed to register herb')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1 style={styles.title}>Welcome, Farmer!</h1>
        <p style={styles.subtitle}>Manage your herb inventory and track blockchain verification</p>
      </div>

      <div style={styles.statsGrid}>
        {stats.map((stat, idx) => (
          <div key={idx} style={styles.statCard}>
            <stat.icon size={32} color={stat.color} />
            <div>
              <p style={styles.statValue}>{stat.value}</p>
              <p style={styles.statLabel}>{stat.label}</p>
            </div>
          </div>
        ))}
      </div>

      <div style={styles.tabs}>
        <button
          style={{...styles.tab, ...(activeTab === 'overview' ? styles.activeTab : {})}}
          onClick={() => setActiveTab('overview')}
        >
          My Herbs
        </button>
        <button
          style={{...styles.tab, ...(activeTab === 'register' ? styles.activeTab : {})}}
          onClick={() => setActiveTab('register')}
        >
          Register New Herb
        </button>
      </div>

      {activeTab === 'overview' && (
        <div style={styles.content}>
          <div style={styles.toolbar}>
            <div style={styles.searchBox}>
              <Search size={20} color="#666" />
              <input
                type="text"
                placeholder="Search by name or type..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={styles.searchInput}
              />
            </div>
            <button style={styles.exportBtn}>
              <Download size={18} />
              Export CSV
            </button>
          </div>

          <div style={styles.table}>
            <div style={styles.tableHeader}>
              <div>Batch ID</div>
              <div>Date</div>
              <div>Status</div>
            </div>
            {batches.length === 0 ? (
              <div style={styles.tableRow}>
                <div style={{gridColumn: '1 / -1', textAlign: 'center', color: '#666'}}>
                  No herbs registered yet. Click "Register New Herb" to add one.
                </div>
              </div>
            ) : (
              batches.map((batch, idx) => (
                <div key={idx} style={styles.tableRow}>
                  <div>{batch.batch_id}</div>
                  <div>{new Date(batch.created_at).toLocaleDateString()}</div>
                  <div>
                    <span style={{...styles.badge, background: '#4caf50'}}>
                      Verified
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {activeTab === 'register' && (
        <div style={styles.content}>
          {error && <div style={styles.error}>{error}</div>}
          <form onSubmit={handleRegisterHerb} style={styles.form}>
            <div style={styles.formGrid}>
              <div style={styles.inputGroup}>
                <label style={styles.label}>Herb Name</label>
                <input 
                  type="text" 
                  style={styles.input} 
                  placeholder="e.g., Ashwagandha"
                  value={herbForm.herbName}
                  onChange={(e) => setHerbForm({...herbForm, herbName: e.target.value})}
                  required
                />
              </div>
              <div style={styles.inputGroup}>
                <label style={styles.label}>Herb Type</label>
                <select 
                  style={styles.input}
                  value={herbForm.herbType}
                  onChange={(e) => setHerbForm({...herbForm, herbType: e.target.value})}
                  required
                >
                  <option value="">Select type</option>
                  <option value="Root">Root</option>
                  <option value="Leaf">Leaf</option>
                  <option value="Seed">Seed</option>
                  <option value="Rhizome">Rhizome</option>
                </select>
              </div>
              <div style={styles.inputGroup}>
                <label style={styles.label}>Weight (kg)</label>
                <input 
                  type="number" 
                  style={styles.input} 
                  placeholder="Enter weight"
                  value={herbForm.weight}
                  onChange={(e) => setHerbForm({...herbForm, weight: e.target.value})}
                  required
                />
              </div>
              <div style={styles.inputGroup}>
                <label style={styles.label}>Latitude</label>
                <input 
                  type="number" 
                  step="any"
                  style={styles.input} 
                  placeholder="e.g., 28.6139"
                  value={herbForm.latitude}
                  onChange={(e) => setHerbForm({...herbForm, latitude: e.target.value})}
                />
              </div>
              <div style={styles.inputGroup}>
                <label style={styles.label}>Longitude</label>
                <input 
                  type="number" 
                  step="any"
                  style={styles.input} 
                  placeholder="e.g., 77.2090"
                  value={herbForm.longitude}
                  onChange={(e) => setHerbForm({...herbForm, longitude: e.target.value})}
                />
              </div>
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>Description</label>
              <textarea 
                style={{...styles.input, minHeight: '80px'}} 
                placeholder="Enter herb description"
                value={herbForm.description}
                onChange={(e) => setHerbForm({...herbForm, description: e.target.value})}
              ></textarea>
            </div>

            <button type="submit" style={styles.submitBtn} disabled={loading}>
              <Plus size={20} />
              {loading ? 'Registering...' : 'Register Herb on Blockchain'}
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
    marginBottom: '2rem',
  },
  title: {
    fontSize: '2rem',
    color: '#2e7d32',
    marginBottom: '0.5rem',
  },
  subtitle: {
    color: '#666',
    fontSize: '1rem',
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 240px), 1fr))',
    gap: 'clamp(1rem, 2vw, 1.5rem)',
    marginBottom: '2rem',
  },
  statCard: {
    background: 'white',
    padding: '1.5rem',
    borderRadius: '8px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
  },
  statValue: {
    fontSize: '1.8rem',
    fontWeight: 'bold',
    color: '#333',
  },
  statLabel: {
    color: '#666',
    fontSize: '0.9rem',
  },
  tabs: {
    display: 'flex',
    gap: '1rem',
    marginBottom: '2rem',
    borderBottom: '2px solid #e0e0e0',
  },
  tab: {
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
    color: '#2e7d32',
    borderBottom: '3px solid #2e7d32',
  },
  content: {
    background: 'white',
    padding: '2rem',
    borderRadius: '8px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
  },
  toolbar: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '1.5rem',
    gap: '1rem',
    flexWrap: 'wrap',
  },
  searchBox: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    padding: '0.6rem 1rem',
    border: '2px solid #e0e0e0',
    borderRadius: '6px',
    flex: 1,
    minWidth: '250px',
  },
  searchInput: {
    border: 'none',
    outline: 'none',
    flex: 1,
    fontSize: '0.95rem',
  },
  exportBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    padding: '0.6rem 1.2rem',
    background: '#2e7d32',
    color: 'white',
    borderRadius: '6px',
    fontWeight: '500',
    cursor: 'pointer',
  },
  table: {
    width: '100%',
  },
  tableHeader: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(100px, 1fr))',
    padding: 'clamp(0.5rem, 2vw, 1rem)',
    background: '#f5f5f5',
    fontWeight: '600',
    color: '#333',
    borderRadius: '6px 6px 0 0',
    fontSize: 'clamp(0.8rem, 1.5vw, 1rem)',
    gap: '0.5rem',
  },
  tableRow: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(100px, 1fr))',
    padding: 'clamp(0.5rem, 2vw, 1rem)',
    borderBottom: '1px solid #e0e0e0',
    alignItems: 'center',
    fontSize: 'clamp(0.8rem, 1.5vw, 1rem)',
    gap: '0.5rem',
  },
  badge: {
    display: 'inline-block',
    padding: '0.3rem 0.8rem',
    borderRadius: '12px',
    color: 'white',
    fontSize: '0.85rem',
    fontWeight: '500',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
  },
  formGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 250px), 1fr))',
    gap: 'clamp(1rem, 2vw, 1.5rem)',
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
    padding: '0.7rem',
    border: '2px solid #e0e0e0',
    borderRadius: '6px',
    fontSize: '0.95rem',
  },
  submitBtn: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.5rem',
    padding: '1rem',
    background: 'linear-gradient(135deg, #66bb6a 0%, #43a047 100%)',
    color: 'white',
    borderRadius: '6px',
    fontSize: '1.1rem',
    fontWeight: '600',
    cursor: 'pointer',
    border: 'none',
  },
  error: {
    padding: '0.8rem',
    background: '#ffebee',
    color: '#c62828',
    borderRadius: '6px',
    marginBottom: '1rem',
    fontSize: '0.9rem',
  },
}

export default FarmerDashboard
