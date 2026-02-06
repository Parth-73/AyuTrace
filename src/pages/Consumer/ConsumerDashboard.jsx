import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, Package, CheckCircle, AlertCircle, Eye } from 'lucide-react'

const ConsumerDashboard = () => {
  const navigate = useNavigate()
  const [searchTerm, setSearchTerm] = useState('')
  const [allBatches, setAllBatches] = useState([])
  const [filteredBatches, setFilteredBatches] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    loadAllBatches()
  }, [])

  useEffect(() => {
    if (searchTerm) {
      const filtered = allBatches.filter(batch => 
        batch.batch_id.toLowerCase().includes(searchTerm.toLowerCase())
      )
      setFilteredBatches(filtered)
    } else {
      setFilteredBatches(allBatches)
    }
  }, [searchTerm, allBatches])

  const loadAllBatches = async () => {
    setLoading(true)
    try {
      const response = await fetch('http://localhost:3000/api/blockchain/batches')
      const data = await response.json()
      
      if (response.ok) {
        setAllBatches(data.batches)
        setFilteredBatches(data.batches)
      } else {
        setError('Failed to load batches')
      }
    } catch (err) {
      setError('Failed to connect to server')
    } finally {
      setLoading(false)
    }
  }

  const handleVerify = (batchId) => {
    navigate(`/verify/${batchId}`)
  }

  const handleSearch = (e) => {
    e.preventDefault()
    // Search is handled by useEffect
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <Package size={48} color="#2196f3" />
        <h1 style={styles.title}>Consumer Portal</h1>
        <p style={styles.subtitle}>Search and verify any herbal product</p>
      </div>

      {/* Search Section */}
      <div style={styles.searchCard}>
        <h2 style={styles.sectionTitle}>Search Products</h2>
        <form onSubmit={handleSearch} style={styles.searchForm}>
          <div style={styles.searchBox}>
            <Search size={20} color="#666" />
            <input
              type="text"
              placeholder="Enter Batch ID (e.g., BB_20251203_181)"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={styles.searchInput}
            />
          </div>
          <button type="submit" style={styles.searchButton}>
            Search
          </button>
        </form>
      </div>

      {/* Stats */}
      <div style={styles.statsGrid}>
        <div style={styles.statCard}>
          <Package size={32} color="#2196f3" />
          <div>
            <p style={styles.statValue}>{allBatches.length}</p>
            <p style={styles.statLabel}>Total Products</p>
          </div>
        </div>
        <div style={styles.statCard}>
          <CheckCircle size={32} color="#4caf50" />
          <div>
            <p style={styles.statValue}>{allBatches.length}</p>
            <p style={styles.statLabel}>Verified</p>
          </div>
        </div>
        <div style={styles.statCard}>
          <Eye size={32} color="#ff9800" />
          <div>
            <p style={styles.statValue}>{filteredBatches.length}</p>
            <p style={styles.statLabel}>Search Results</p>
          </div>
        </div>
      </div>

      {/* Results Section */}
      <div style={styles.resultsCard}>
        <h2 style={styles.sectionTitle}>
          {searchTerm ? `Search Results (${filteredBatches.length})` : 'All Products'}
        </h2>

        {loading && (
          <div style={styles.loading}>Loading products...</div>
        )}

        {error && (
          <div style={styles.error}>
            <AlertCircle size={20} />
            {error}
          </div>
        )}

        {!loading && !error && filteredBatches.length === 0 && (
          <div style={styles.empty}>
            <Package size={48} color="#ccc" />
            <p>No products found</p>
            {searchTerm && <p style={styles.emptyHint}>Try a different search term</p>}
          </div>
        )}

        {!loading && !error && filteredBatches.length > 0 && (
          <div style={styles.table}>
            <div style={styles.tableHeader}>
              <div>Batch ID</div>
              <div>Registration Date</div>
              <div>Status</div>
              <div>Action</div>
            </div>
            {filteredBatches.map((batch, index) => (
              <div key={index} style={styles.tableRow}>
                <div style={styles.batchId}>{batch.batch_id}</div>
                <div>{new Date(batch.created_at).toLocaleDateString()}</div>
                <div>
                  <span style={styles.verifiedBadge}>
                    <CheckCircle size={16} />
                    Verified
                  </span>
                </div>
                <div>
                  <button
                    onClick={() => handleVerify(batch.batch_id)}
                    style={styles.viewButton}
                  >
                    <Eye size={16} />
                    View Details
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Info Section */}
      <div style={styles.infoCard}>
        <h3 style={styles.infoTitle}>How to Verify Products</h3>
        <div style={styles.infoGrid}>
          <div style={styles.infoItem}>
            <div style={styles.infoNumber}>1</div>
            <div>
              <h4 style={styles.infoItemTitle}>Find Batch ID</h4>
              <p style={styles.infoItemText}>Look for the Batch ID on product packaging or QR code</p>
            </div>
          </div>
          <div style={styles.infoItem}>
            <div style={styles.infoNumber}>2</div>
            <div>
              <h4 style={styles.infoItemTitle}>Search or Scan</h4>
              <p style={styles.infoItemText}>Enter Batch ID in search box or scan QR code</p>
            </div>
          </div>
          <div style={styles.infoItem}>
            <div style={styles.infoNumber}>3</div>
            <div>
              <h4 style={styles.infoItemTitle}>View Details</h4>
              <p style={styles.infoItemText}>See complete supply chain journey and lab results</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

const styles = {
  container: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '2rem 1rem',
    minHeight: '100vh',
  },
  header: {
    textAlign: 'center',
    marginBottom: '2rem',
  },
  title: {
    fontSize: '2.5rem',
    color: '#1976d2',
    margin: '1rem 0 0.5rem',
  },
  subtitle: {
    color: '#666',
    fontSize: '1.1rem',
  },
  searchCard: {
    background: 'white',
    padding: '2rem',
    borderRadius: '12px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
    marginBottom: '2rem',
  },
  sectionTitle: {
    fontSize: '1.5rem',
    color: '#333',
    marginBottom: '1.5rem',
  },
  searchForm: {
    display: 'flex',
    gap: '1rem',
    flexWrap: 'wrap',
  },
  searchBox: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    padding: '0.8rem 1rem',
    border: '2px solid #e0e0e0',
    borderRadius: '8px',
    flex: 1,
    minWidth: '300px',
    background: '#f9f9f9',
  },
  searchInput: {
    border: 'none',
    outline: 'none',
    flex: 1,
    fontSize: '1rem',
    background: 'transparent',
  },
  searchButton: {
    padding: '0.8rem 2rem',
    background: '#2196f3',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '1rem',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'background 0.3s',
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '1.5rem',
    marginBottom: '2rem',
  },
  statCard: {
    background: 'white',
    padding: '1.5rem',
    borderRadius: '12px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
  },
  statValue: {
    fontSize: '2rem',
    fontWeight: 'bold',
    color: '#333',
    margin: 0,
  },
  statLabel: {
    color: '#666',
    fontSize: '0.9rem',
    margin: 0,
  },
  resultsCard: {
    background: 'white',
    padding: '2rem',
    borderRadius: '12px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
    marginBottom: '2rem',
  },
  loading: {
    textAlign: 'center',
    padding: '3rem',
    color: '#666',
    fontSize: '1.1rem',
  },
  error: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    padding: '1rem',
    background: '#ffebee',
    color: '#c62828',
    borderRadius: '8px',
    justifyContent: 'center',
  },
  empty: {
    textAlign: 'center',
    padding: '3rem',
    color: '#999',
  },
  emptyHint: {
    fontSize: '0.9rem',
    marginTop: '0.5rem',
  },
  table: {
    width: '100%',
  },
  tableHeader: {
    display: 'grid',
    gridTemplateColumns: '2fr 1.5fr 1fr 1fr',
    padding: '1rem',
    background: '#f5f5f5',
    fontWeight: '600',
    color: '#333',
    borderRadius: '8px 8px 0 0',
    gap: '1rem',
  },
  tableRow: {
    display: 'grid',
    gridTemplateColumns: '2fr 1.5fr 1fr 1fr',
    padding: '1rem',
    borderBottom: '1px solid #e0e0e0',
    alignItems: 'center',
    gap: '1rem',
    transition: 'background 0.2s',
  },
  batchId: {
    fontFamily: 'monospace',
    fontSize: '0.9rem',
    color: '#1976d2',
    fontWeight: '500',
  },
  verifiedBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.3rem',
    padding: '0.3rem 0.8rem',
    background: '#e8f5e9',
    color: '#2e7d32',
    borderRadius: '12px',
    fontSize: '0.85rem',
    fontWeight: '500',
  },
  viewButton: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.3rem',
    padding: '0.5rem 1rem',
    background: '#2196f3',
    color: 'white',
    border: 'none',
    borderRadius: '6px',
    fontSize: '0.9rem',
    fontWeight: '500',
    cursor: 'pointer',
    transition: 'background 0.3s',
  },
  infoCard: {
    background: 'linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%)',
    padding: '2rem',
    borderRadius: '12px',
  },
  infoTitle: {
    fontSize: '1.5rem',
    color: '#1976d2',
    marginBottom: '1.5rem',
    textAlign: 'center',
  },
  infoGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '2rem',
  },
  infoItem: {
    display: 'flex',
    gap: '1rem',
    alignItems: 'flex-start',
  },
  infoNumber: {
    width: '40px',
    height: '40px',
    borderRadius: '50%',
    background: '#2196f3',
    color: 'white',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '1.2rem',
    fontWeight: 'bold',
    flexShrink: 0,
  },
  infoItemTitle: {
    fontSize: '1.1rem',
    color: '#1976d2',
    margin: '0 0 0.5rem 0',
  },
  infoItemText: {
    color: '#555',
    fontSize: '0.95rem',
    margin: 0,
    lineHeight: '1.5',
  },
}

export default ConsumerDashboard
