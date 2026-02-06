import React, { useState, useEffect } from 'react'
import { Search, Leaf, FlaskConical, Factory, Truck, User, MapPin, Calendar, CheckCircle } from 'lucide-react'

const SupplyChainGraph = () => {
  const [batchId, setBatchId] = useState('')
  const [chainData, setChainData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSearch = async (e) => {
    e.preventDefault()
    if (!batchId.trim()) return

    setLoading(true)
    setError('')

    try {
      const response = await fetch(`http://localhost:3000/api/verify/${batchId}`)
      const data = await response.json()

      if (response.ok) {
        setChainData(data.provenance)
      } else {
        setError(data.error || 'Batch not found')
        setChainData(null)
      }
    } catch (err) {
      setError('Failed to fetch data')
      setChainData(null)
    } finally {
      setLoading(false)
    }
  }

  const getStepIcon = (step) => {
    switch (step) {
      case 'plantation':
      case 'harvesting':
        return <Leaf size={32} color="#4caf50" />
      case 'processing':
        return <Factory size={32} color="#ff9800" />
      case 'testing':
        return <FlaskConical size={32} color="#2196f3" />
      case 'manufacturing':
        return <Factory size={32} color="#9c27b0" />
      case 'distribution':
        return <Truck size={32} color="#f44336" />
      default:
        return <User size={32} color="#666" />
    }
  }

  const getStepColor = (step) => {
    switch (step) {
      case 'plantation':
      case 'harvesting':
        return '#4caf50'
      case 'processing':
        return '#ff9800'
      case 'testing':
        return '#2196f3'
      case 'manufacturing':
        return '#9c27b0'
      case 'distribution':
        return '#f44336'
      default:
        return '#666'
    }
  }

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <div style={styles.headerContent}>
          <Leaf size={48} color="#4caf50" />
          <h1 style={styles.title}>Supply Chain Visualization</h1>
          <p style={styles.subtitle}>Enter Batch ID to see the complete journey</p>
        </div>
      </div>

      {/* Search Section */}
      <div style={styles.searchCard}>
        <form onSubmit={handleSearch} style={styles.searchForm}>
          <div style={styles.searchBox}>
            <Search size={24} color="#666" />
            <input
              type="text"
              placeholder="Enter Batch ID (e.g., BB_20251203_181)"
              value={batchId}
              onChange={(e) => setBatchId(e.target.value)}
              style={styles.searchInput}
            />
          </div>
          <button type="submit" style={styles.searchButton} disabled={loading}>
            {loading ? 'Loading...' : 'Visualize'}
          </button>
        </form>
      </div>

      {/* Error Message */}
      {error && (
        <div style={styles.error}>
          {error}
        </div>
      )}

      {/* Supply Chain Graph */}
      {chainData && (
        <div style={styles.graphContainer}>
          {/* Product Info Card */}
          <div style={styles.productCard}>
            <div style={styles.productHeader}>
              <Leaf size={40} color="#4caf50" />
              <div>
                <h2 style={styles.productName}>{chainData.herb}</h2>
                <p style={styles.batchId}>Batch: {chainData.batchId}</p>
              </div>
              <div style={styles.verifiedBadge}>
                <CheckCircle size={20} />
                Verified
              </div>
            </div>
            <div style={styles.productDetails}>
              <div style={styles.detailItem}>
                <User size={18} color="#666" />
                <span>Farmer: {chainData.origin.farmer}</span>
              </div>
              <div style={styles.detailItem}>
                <Calendar size={18} color="#666" />
                <span>Harvest: {new Date(chainData.origin.harvestDate).toLocaleDateString()}</span>
              </div>
              <div style={styles.detailItem}>
                <MapPin size={18} color="#666" />
                <span>Origin: {chainData.origin.location.latitude.toFixed(4)}, {chainData.origin.location.longitude.toFixed(4)}</span>
              </div>
            </div>
          </div>

          {/* Tree Structure */}
          <div style={styles.treeContainer}>
            <svg style={styles.svg} width="100%" height={chainData.journey.length * 200 + 100}>
              {/* Draw connecting lines */}
              {chainData.journey.map((step, index) => {
                if (index === chainData.journey.length - 1) return null
                const y1 = index * 200 + 150
                const y2 = (index + 1) * 200 + 150
                return (
                  <g key={`line-${index}`}>
                    <line
                      x1="50%"
                      y1={y1}
                      x2="50%"
                      y2={y2}
                      stroke={getStepColor(step.step)}
                      strokeWidth="3"
                      strokeDasharray="5,5"
                    />
                    <circle
                      cx="50%"
                      cy={(y1 + y2) / 2}
                      r="4"
                      fill={getStepColor(step.step)}
                    />
                  </g>
                )
              })}
            </svg>

            {/* Nodes */}
            {chainData.journey.map((step, index) => (
              <div
                key={index}
                style={{
                  ...styles.node,
                  marginTop: index === 0 ? '0' : '50px',
                }}
              >
                <div style={{
                  ...styles.nodeCard,
                  borderColor: getStepColor(step.step),
                }}>
                  <div style={styles.nodeHeader}>
                    <div style={{
                      ...styles.nodeIcon,
                      background: `${getStepColor(step.step)}20`,
                    }}>
                      {getStepIcon(step.step)}
                    </div>
                    <div style={styles.nodeTitle}>
                      <h3 style={{
                        ...styles.nodeStepName,
                        color: getStepColor(step.step),
                      }}>
                        {step.step.toUpperCase()}
                      </h3>
                      <p style={styles.nodeActor}>{step.actor} ({step.role})</p>
                    </div>
                    <div style={styles.nodeNumber}>{index + 1}</div>
                  </div>

                  <div style={styles.nodeBody}>
                    <div style={styles.nodeDetail}>
                      <Calendar size={16} color="#666" />
                      <span>{new Date(step.timestamp).toLocaleString()}</span>
                    </div>
                    <div style={styles.nodeDetail}>
                      <MapPin size={16} color="#666" />
                      <span>{step.location.latitude.toFixed(4)}, {step.location.longitude.toFixed(4)}</span>
                    </div>

                    {/* Step Details */}
                    {step.details && (
                      <div style={styles.nodeDetailsBox}>
                        {step.details.herb && (
                          <div style={styles.detailRow}>
                            <strong>Herb:</strong> {step.details.herb}
                          </div>
                        )}
                        {step.details.type && (
                          <div style={styles.detailRow}>
                            <strong>Type:</strong> {step.details.type}
                          </div>
                        )}
                        {step.details.weight && (
                          <div style={styles.detailRow}>
                            <strong>Weight:</strong> {step.details.weight}
                          </div>
                        )}
                        {step.details.description && (
                          <div style={styles.detailRow}>
                            <strong>Description:</strong> {step.details.description}
                          </div>
                        )}
                        {step.details.test_type && (
                          <div style={styles.detailRow}>
                            <strong>Test:</strong> {step.details.test_type}
                          </div>
                        )}
                        {step.details.results && (
                          <div style={styles.testResults}>
                            <strong>Results:</strong>
                            {step.details.results.moisture && (
                              <div>• Moisture: {step.details.results.moisture}%</div>
                            )}
                            {step.details.results.pesticide && (
                              <div>• Pesticide: {step.details.results.pesticide} ppm</div>
                            )}
                            {step.details.results.dna_barcode && (
                              <div>• DNA: {step.details.results.dna_barcode}</div>
                            )}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Hash */}
                    <div style={styles.hashBox}>
                      <strong>Hash:</strong> {step.hash.substring(0, 16)}...
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Summary */}
          <div style={styles.summaryCard}>
            <h3 style={styles.summaryTitle}>Journey Summary</h3>
            <div style={styles.summaryGrid}>
              <div style={styles.summaryItem}>
                <div style={styles.summaryLabel}>Total Steps</div>
                <div style={styles.summaryValue}>{chainData.journey.length}</div>
              </div>
              <div style={styles.summaryItem}>
                <div style={styles.summaryLabel}>Duration</div>
                <div style={styles.summaryValue}>
                  {Math.ceil((new Date(chainData.verification.lastUpdated) - new Date(chainData.origin.harvestDate)) / (1000 * 60 * 60 * 24))} days
                </div>
              </div>
              <div style={styles.summaryItem}>
                <div style={styles.summaryLabel}>Status</div>
                <div style={{...styles.summaryValue, color: '#4caf50'}}>Verified ✓</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Instructions */}
      {!chainData && !loading && !error && (
        <div style={styles.instructions}>
          <Leaf size={64} color="#ccc" />
          <h3 style={styles.instructionsTitle}>How to Use</h3>
          <ol style={styles.instructionsList}>
            <li>Enter a Batch ID in the search box above</li>
            <li>Click "Visualize" to see the supply chain</li>
            <li>View the complete journey from farm to distribution</li>
            <li>Each node shows detailed information about that step</li>
          </ol>
        </div>
      )}
    </div>
  )
}

const styles = {
  container: {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
    padding: '2rem 1rem',
  },
  header: {
    textAlign: 'center',
    marginBottom: '2rem',
  },
  headerContent: {
    display: 'inline-block',
    background: 'white',
    padding: '2rem 3rem',
    borderRadius: '20px',
    boxShadow: '0 10px 30px rgba(0,0,0,0.1)',
  },
  title: {
    fontSize: '2.5rem',
    color: '#2e7d32',
    margin: '1rem 0 0.5rem',
    fontWeight: '700',
  },
  subtitle: {
    color: '#666',
    fontSize: '1.1rem',
  },
  searchCard: {
    maxWidth: '800px',
    margin: '0 auto 2rem',
    background: 'white',
    padding: '2rem',
    borderRadius: '15px',
    boxShadow: '0 5px 20px rgba(0,0,0,0.1)',
  },
  searchForm: {
    display: 'flex',
    gap: '1rem',
    flexWrap: 'wrap',
  },
  searchBox: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
    padding: '1rem 1.5rem',
    border: '2px solid #e0e0e0',
    borderRadius: '12px',
    flex: 1,
    minWidth: '300px',
    background: '#f9f9f9',
  },
  searchInput: {
    border: 'none',
    outline: 'none',
    flex: 1,
    fontSize: '1.1rem',
    background: 'transparent',
  },
  searchButton: {
    padding: '1rem 2.5rem',
    background: 'linear-gradient(135deg, #4caf50 0%, #2e7d32 100%)',
    color: 'white',
    border: 'none',
    borderRadius: '12px',
    fontSize: '1.1rem',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'transform 0.2s',
    boxShadow: '0 4px 15px rgba(76, 175, 80, 0.3)',
  },
  error: {
    maxWidth: '800px',
    margin: '0 auto 2rem',
    padding: '1.5rem',
    background: '#ffebee',
    color: '#c62828',
    borderRadius: '12px',
    textAlign: 'center',
    fontSize: '1.1rem',
  },
  graphContainer: {
    maxWidth: '1000px',
    margin: '0 auto',
  },
  productCard: {
    background: 'white',
    padding: '2rem',
    borderRadius: '15px',
    boxShadow: '0 5px 20px rgba(0,0,0,0.1)',
    marginBottom: '3rem',
  },
  productHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '1.5rem',
    marginBottom: '1.5rem',
    paddingBottom: '1.5rem',
    borderBottom: '2px solid #e0e0e0',
  },
  productName: {
    fontSize: '2rem',
    color: '#2e7d32',
    margin: 0,
  },
  batchId: {
    fontSize: '1rem',
    color: '#666',
    fontFamily: 'monospace',
    margin: '0.5rem 0 0',
  },
  verifiedBadge: {
    marginLeft: 'auto',
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    padding: '0.5rem 1.5rem',
    background: '#e8f5e9',
    color: '#2e7d32',
    borderRadius: '20px',
    fontWeight: '600',
  },
  productDetails: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '1rem',
  },
  detailItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    color: '#555',
  },
  treeContainer: {
    position: 'relative',
    marginBottom: '3rem',
  },
  svg: {
    position: 'absolute',
    top: 0,
    left: 0,
    pointerEvents: 'none',
    zIndex: 0,
  },
  node: {
    position: 'relative',
    zIndex: 1,
  },
  nodeCard: {
    background: 'white',
    borderRadius: '15px',
    padding: '1.5rem',
    boxShadow: '0 5px 20px rgba(0,0,0,0.1)',
    border: '3px solid',
    transition: 'transform 0.3s, box-shadow 0.3s',
  },
  nodeHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
    marginBottom: '1rem',
  },
  nodeIcon: {
    padding: '1rem',
    borderRadius: '12px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  nodeTitle: {
    flex: 1,
  },
  nodeStepName: {
    fontSize: '1.3rem',
    fontWeight: '700',
    margin: 0,
  },
  nodeActor: {
    color: '#666',
    margin: '0.3rem 0 0',
  },
  nodeNumber: {
    width: '40px',
    height: '40px',
    borderRadius: '50%',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    color: 'white',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '1.2rem',
    fontWeight: 'bold',
  },
  nodeBody: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.8rem',
  },
  nodeDetail: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    color: '#555',
    fontSize: '0.95rem',
  },
  nodeDetailsBox: {
    background: '#f9f9f9',
    padding: '1rem',
    borderRadius: '8px',
    marginTop: '0.5rem',
  },
  detailRow: {
    marginBottom: '0.5rem',
    color: '#555',
  },
  testResults: {
    marginTop: '0.5rem',
    paddingLeft: '1rem',
    color: '#555',
  },
  hashBox: {
    background: '#f0f0f0',
    padding: '0.8rem',
    borderRadius: '8px',
    fontFamily: 'monospace',
    fontSize: '0.85rem',
    color: '#666',
    marginTop: '0.5rem',
  },
  summaryCard: {
    background: 'white',
    padding: '2rem',
    borderRadius: '15px',
    boxShadow: '0 5px 20px rgba(0,0,0,0.1)',
  },
  summaryTitle: {
    fontSize: '1.5rem',
    color: '#333',
    marginBottom: '1.5rem',
  },
  summaryGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '2rem',
  },
  summaryItem: {
    textAlign: 'center',
  },
  summaryLabel: {
    color: '#666',
    fontSize: '0.9rem',
    marginBottom: '0.5rem',
  },
  summaryValue: {
    fontSize: '2rem',
    fontWeight: 'bold',
    color: '#2e7d32',
  },
  instructions: {
    maxWidth: '600px',
    margin: '3rem auto',
    textAlign: 'center',
    background: 'white',
    padding: '3rem',
    borderRadius: '15px',
    boxShadow: '0 5px 20px rgba(0,0,0,0.1)',
  },
  instructionsTitle: {
    fontSize: '1.5rem',
    color: '#333',
    margin: '1rem 0',
  },
  instructionsList: {
    textAlign: 'left',
    color: '#666',
    lineHeight: '2',
    fontSize: '1.1rem',
  },
}

export default SupplyChainGraph
