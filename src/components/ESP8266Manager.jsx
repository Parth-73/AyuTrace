import React, { useState, useEffect } from 'react'
import { Wifi, WifiOff, RefreshCw, Play, Pause, AlertCircle, CheckCircle } from 'lucide-react'

const ESP8266Manager = ({ farmerId }) => {
  const [devices, setDevices] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)
  const [autoPull, setAutoPull] = useState(false)
  const [pullInterval, setPullInterval] = useState(null)

  useEffect(() => {
    fetchDeviceStatus()
  }, [])

  useEffect(() => {
    if (autoPull) {
      // Start auto-pulling every 30 seconds
      const interval = setInterval(() => {
        pullAllData()
      }, 30000)
      setPullInterval(interval)
      
      return () => {
        if (interval) clearInterval(interval)
      }
    } else {
      if (pullInterval) {
        clearInterval(pullInterval)
        setPullInterval(null)
      }
    }
  }, [autoPull])

  const fetchDeviceStatus = async () => {
    setLoading(true)
    setError(null)
    
    try {
      const response = await fetch('http://localhost:3000/api/iot-pull/device-status')
      const data = await response.json()
      
      if (response.ok) {
        setDevices(data.devices)
      } else {
        setError(data.error || 'Failed to fetch device status')
      }
    } catch (err) {
      setError('Failed to connect to server')
      console.error('Device status error:', err)
    } finally {
      setLoading(false)
    }
  }

  const pullDataFromDevice = async (deviceId) => {
    setLoading(true)
    setError(null)
    
    try {
      const response = await fetch(`http://localhost:3000/api/iot-pull/pull-data/${deviceId}`)
      const data = await response.json()
      
      if (response.ok) {
        setSuccess(`Data pulled successfully from ${data.device}`)
        fetchDeviceStatus() // Refresh device status
        setTimeout(() => setSuccess(null), 3000)
      } else {
        setError(data.error || 'Failed to pull data')
      }
    } catch (err) {
      setError('Failed to pull data from device')
      console.error('Pull data error:', err)
    } finally {
      setLoading(false)
    }
  }

  const pullAllData = async () => {
    setLoading(true)
    setError(null)
    
    try {
      const response = await fetch('http://localhost:3000/api/iot-pull/pull-all')
      const data = await response.json()
      
      if (response.ok) {
        setSuccess(`Pulled data from ${data.successCount}/${data.results.length} devices`)
        fetchDeviceStatus()
        setTimeout(() => setSuccess(null), 3000)
      } else {
        setError(data.error || 'Failed to pull data from devices')
      }
    } catch (err) {
      setError('Failed to pull data from devices')
      console.error('Pull all error:', err)
    } finally {
      setLoading(false)
    }
  }

  const testConnection = async (deviceId) => {
    setLoading(true)
    
    try {
      const response = await fetch(`http://localhost:3000/api/iot-pull/test-connection/${deviceId}`)
      const data = await response.json()
      
      if (data.success) {
        setSuccess(`${data.device} is online (${data.responseTime})`)
      } else {
        setError(`${data.device} is offline: ${data.error}`)
      }
      
      setTimeout(() => {
        setSuccess(null)
        setError(null)
      }, 3000)
      
    } catch (err) {
      setError('Failed to test connection')
    } finally {
      setLoading(false)
    }
  }

  const formatTimestamp = (timestamp) => {
    if (!timestamp) return 'Never'
    return new Date(timestamp).toLocaleString()
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div style={styles.headerLeft}>
          <Wifi size={24} color="#2196f3" />
          <h2 style={styles.title}>ESP8266 Device Manager</h2>
        </div>
        <div style={styles.headerRight}>
          <button 
            style={styles.refreshBtn} 
            onClick={fetchDeviceStatus}
            disabled={loading}
          >
            <RefreshCw size={16} />
            Refresh
          </button>
          <button 
            style={styles.pullAllBtn} 
            onClick={pullAllData}
            disabled={loading}
          >
            <RefreshCw size={16} />
            Pull All Data
          </button>
        </div>
      </div>

      {/* Auto-pull Controls */}
      <div style={styles.autoPullSection}>
        <div style={styles.autoPullControls}>
          <button
            style={{
              ...styles.autoPullBtn,
              ...(autoPull ? styles.autoPullActive : {})
            }}
            onClick={() => setAutoPull(!autoPull)}
          >
            {autoPull ? <Pause size={16} /> : <Play size={16} />}
            {autoPull ? 'Stop Auto-Pull' : 'Start Auto-Pull'}
          </button>
          <span style={styles.autoPullText}>
            {autoPull ? 'Pulling data every 30 seconds' : 'Auto-pull disabled'}
          </span>
        </div>
      </div>

      {/* Status Messages */}
      {error && (
        <div style={styles.errorMessage}>
          <AlertCircle size={16} />
          {error}
        </div>
      )}

      {success && (
        <div style={styles.successMessage}>
          <CheckCircle size={16} />
          {success}
        </div>
      )}

      {/* Device List */}
      <div style={styles.deviceList}>
        {loading && devices.length === 0 ? (
          <div style={styles.loading}>Loading devices...</div>
        ) : (
          devices.map((device) => (
            <div key={device.id} style={styles.deviceCard}>
              <div style={styles.deviceHeader}>
                <div style={styles.deviceInfo}>
                  <div style={styles.deviceName}>
                    {device.status === 'online' ? (
                      <Wifi size={20} color="#4caf50" />
                    ) : (
                      <WifiOff size={20} color="#f44336" />
                    )}
                    {device.name}
                  </div>
                  <div style={styles.deviceDetails}>
                    <span style={styles.deviceIp}>IP: {device.ip}</span>
                    <span style={{
                      ...styles.deviceStatus,
                      color: device.status === 'online' ? '#4caf50' : '#f44336'
                    }}>
                      {device.status.toUpperCase()}
                    </span>
                    {device.responseTime && (
                      <span style={styles.responseTime}>({device.responseTime})</span>
                    )}
                  </div>
                </div>
                
                <div style={styles.deviceActions}>
                  <button
                    style={styles.testBtn}
                    onClick={() => testConnection(device.id)}
                    disabled={loading}
                  >
                    Test
                  </button>
                  <button
                    style={styles.pullBtn}
                    onClick={() => pullDataFromDevice(device.id)}
                    disabled={loading || device.status === 'offline'}
                  >
                    Pull Data
                  </button>
                </div>
              </div>

              {/* Latest Data */}
              {device.lastData && (
                <div style={styles.latestData}>
                  <h4 style={styles.latestDataTitle}>Latest Reading:</h4>
                  <div style={styles.sensorReadings}>
                    <div style={styles.reading}>
                      <span style={styles.readingLabel}>Temperature:</span>
                      <span style={styles.readingValue}>{device.lastData.temperature}°C</span>
                    </div>
                    <div style={styles.reading}>
                      <span style={styles.readingLabel}>Humidity:</span>
                      <span style={styles.readingValue}>{device.lastData.humidity}%</span>
                    </div>
                    <div style={styles.reading}>
                      <span style={styles.readingLabel}>Soil Moisture:</span>
                      <span style={styles.readingValue}>{device.lastData.soil_moisture}%</span>
                    </div>
                  </div>
                  <div style={styles.timestamp}>
                    Last updated: {formatTimestamp(device.lastData.timestamp)}
                  </div>
                </div>
              )}

              {!device.lastData && device.status === 'online' && (
                <div style={styles.noData}>
                  <p>No data available. Click "Pull Data" to fetch sensor readings.</p>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {devices.length === 0 && !loading && (
        <div style={styles.noDevices}>
          <WifiOff size={48} color="#666" />
          <h3>No ESP8266 Devices Configured</h3>
          <p>Configure your ESP8266 devices in the backend to start monitoring.</p>
        </div>
      )}
    </div>
  )
}

const styles = {
  container: {
    padding: '1.5rem',
    background: '#f8f9fa',
    borderRadius: '12px',
    margin: '1rem 0',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '1.5rem',
    flexWrap: 'wrap',
    gap: '1rem',
  },
  headerLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
  },
  title: {
    fontSize: '1.5rem',
    color: '#333',
    margin: 0,
    fontWeight: '600',
  },
  headerRight: {
    display: 'flex',
    gap: '0.75rem',
  },
  refreshBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    padding: '0.5rem 1rem',
    background: '#e3f2fd',
    color: '#1976d2',
    border: '1px solid #2196f3',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '0.9rem',
    fontWeight: '500',
  },
  pullAllBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    padding: '0.5rem 1rem',
    background: '#4caf50',
    color: 'white',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '0.9rem',
    fontWeight: '500',
  },
  autoPullSection: {
    background: 'white',
    padding: '1rem',
    borderRadius: '8px',
    marginBottom: '1.5rem',
    border: '1px solid #e0e0e0',
  },
  autoPullControls: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
  },
  autoPullBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    padding: '0.75rem 1.5rem',
    background: '#f5f5f5',
    color: '#666',
    border: '2px solid #e0e0e0',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '0.95rem',
    fontWeight: '600',
    transition: 'all 0.3s',
  },
  autoPullActive: {
    background: '#e8f5e9',
    color: '#4caf50',
    borderColor: '#4caf50',
  },
  autoPullText: {
    fontSize: '0.9rem',
    color: '#666',
    fontStyle: 'italic',
  },
  errorMessage: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    padding: '0.75rem 1rem',
    background: '#ffebee',
    color: '#c62828',
    borderRadius: '6px',
    marginBottom: '1rem',
    fontSize: '0.9rem',
  },
  successMessage: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    padding: '0.75rem 1rem',
    background: '#e8f5e9',
    color: '#2e7d32',
    borderRadius: '6px',
    marginBottom: '1rem',
    fontSize: '0.9rem',
  },
  deviceList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  deviceCard: {
    background: 'white',
    padding: '1.5rem',
    borderRadius: '12px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
    border: '1px solid #e0e0e0',
  },
  deviceHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '1rem',
    flexWrap: 'wrap',
    gap: '1rem',
  },
  deviceInfo: {
    flex: 1,
  },
  deviceName: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    fontSize: '1.2rem',
    fontWeight: '600',
    color: '#333',
    marginBottom: '0.5rem',
  },
  deviceDetails: {
    display: 'flex',
    gap: '1rem',
    fontSize: '0.9rem',
    color: '#666',
    flexWrap: 'wrap',
  },
  deviceIp: {
    fontFamily: 'monospace',
    background: '#f5f5f5',
    padding: '0.25rem 0.5rem',
    borderRadius: '4px',
  },
  deviceStatus: {
    fontWeight: '600',
  },
  responseTime: {
    color: '#999',
  },
  deviceActions: {
    display: 'flex',
    gap: '0.5rem',
  },
  testBtn: {
    padding: '0.5rem 1rem',
    background: '#fff3e0',
    color: '#f57c00',
    border: '1px solid #ffcc02',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '0.85rem',
    fontWeight: '500',
  },
  pullBtn: {
    padding: '0.5rem 1rem',
    background: '#4caf50',
    color: 'white',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '0.85rem',
    fontWeight: '500',
  },
  latestData: {
    background: '#f8f9fa',
    padding: '1rem',
    borderRadius: '8px',
    marginTop: '1rem',
  },
  latestDataTitle: {
    fontSize: '1rem',
    color: '#333',
    marginBottom: '0.75rem',
  },
  sensorReadings: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
    gap: '0.75rem',
    marginBottom: '0.75rem',
  },
  reading: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  readingLabel: {
    fontSize: '0.9rem',
    color: '#666',
  },
  readingValue: {
    fontSize: '1rem',
    fontWeight: '600',
    color: '#333',
  },
  timestamp: {
    fontSize: '0.8rem',
    color: '#999',
    textAlign: 'right',
  },
  noData: {
    background: '#f5f5f5',
    padding: '1rem',
    borderRadius: '8px',
    textAlign: 'center',
    color: '#666',
    marginTop: '1rem',
  },
  loading: {
    textAlign: 'center',
    padding: '2rem',
    fontSize: '1.1rem',
    color: '#666',
  },
  noDevices: {
    textAlign: 'center',
    padding: '3rem',
    color: '#666',
  },
}

export default ESP8266Manager