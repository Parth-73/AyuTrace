import React, { useState, useEffect } from 'react'
import { Thermometer, Droplets, Sprout, Wifi, WifiOff, AlertTriangle } from 'lucide-react'

const IoTDashboard = ({ farmerId }) => {
  const [sensorData, setSensorData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [lastUpdate, setLastUpdate] = useState(null)

  useEffect(() => {
    if (farmerId) {
      fetchDashboardData()
      // Set up polling every 30 seconds
      const interval = setInterval(fetchDashboardData, 30000)
      return () => clearInterval(interval)
    }
  }, [farmerId])

  const fetchDashboardData = async () => {
    try {
      const token = localStorage.getItem('ayutrace_auth_token')
      const response = await fetch(`http://localhost:3000/api/iot/dashboard/${farmerId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      const data = await response.json()

      if (response.ok) {
        setSensorData(data.dashboard)
        setLastUpdate(new Date())
        setError(null)
      } else {
        setError(data.error || 'Failed to fetch sensor data')
      }
    } catch (err) {
      setError('Failed to connect to IoT sensors')
      console.error('IoT fetch error:', err)
    } finally {
      setLoading(false)
    }
  }

  const getStatusColor = (value, type) => {
    switch (type) {
      case 'temperature':
        if (value < 10 || value > 35) return '#f44336' // Red
        if (value < 15 || value > 30) return '#ff9800' // Orange
        return '#4caf50' // Green
      case 'humidity':
        if (value < 30 || value > 80) return '#f44336'
        if (value < 40 || value > 70) return '#ff9800'
        return '#4caf50'
      case 'soil_moisture':
        if (value < 30) return '#f44336'
        if (value < 40) return '#ff9800'
        return '#4caf50'
      default:
        return '#4caf50'
    }
  }

  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString()
  }

  if (loading) {
    return (
      <div style={styles.container}>
        <div style={styles.loading}>Loading IoT sensor data...</div>
      </div>
    )
  }

  if (error) {
    return (
      <div style={styles.container}>
        <div style={styles.errorCard}>
          <WifiOff size={48} color="#f44336" />
          <h3 style={styles.errorTitle}>IoT Connection Error</h3>
          <p style={styles.errorText}>{error}</p>
          <button style={styles.retryBtn} onClick={fetchDashboardData}>
            Retry Connection
          </button>
        </div>
      </div>
    )
  }

  if (!sensorData || !sensorData.latestReadings.length) {
    return (
      <div style={styles.container}>
        <div style={styles.noDataCard}>
          <Wifi size={48} color="#666" />
          <h3 style={styles.noDataTitle}>No IoT Devices Found</h3>
          <p style={styles.noDataText}>
            Connect your ESP8266 sensors to start monitoring environmental conditions
          </p>
        </div>
      </div>
    )
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div style={styles.headerLeft}>
          <Wifi size={24} color="#4caf50" />
          <h2 style={styles.title}>IoT Environmental Monitoring</h2>
        </div>
        <div style={styles.headerRight}>
          <span style={styles.lastUpdate}>
            Last updated: {lastUpdate ? formatTime(lastUpdate) : 'Never'}
          </span>
          <div style={styles.statusIndicator}>
            <div style={styles.statusDot}></div>
            Live
          </div>
        </div>
      </div>

      {/* Current Readings */}
      <div style={styles.currentReadings}>
        <h3 style={styles.sectionTitle}>Current Readings</h3>
        <div style={styles.sensorGrid}>
          {sensorData.latestReadings.map((reading, index) => (
            <div key={reading.device_id} style={styles.deviceCard}>
              <div style={styles.deviceHeader}>
                <h4 style={styles.deviceName}>Device {reading.device_id}</h4>
                <span style={styles.timestamp}>
                  {formatTime(reading.timestamp)}
                </span>
              </div>
              
              <div style={styles.metricsGrid}>
                <div style={styles.metric}>
                  <div style={styles.metricIcon}>
                    <Thermometer size={20} color={getStatusColor(reading.temperature, 'temperature')} />
                  </div>
                  <div style={styles.metricData}>
                    <span style={styles.metricValue}>{reading.temperature}°C</span>
                    <span style={styles.metricLabel}>Temperature</span>
                  </div>
                </div>

                <div style={styles.metric}>
                  <div style={styles.metricIcon}>
                    <Droplets size={20} color={getStatusColor(reading.humidity, 'humidity')} />
                  </div>
                  <div style={styles.metricData}>
                    <span style={styles.metricValue}>{reading.humidity}%</span>
                    <span style={styles.metricLabel}>Humidity</span>
                  </div>
                </div>

                <div style={styles.metric}>
                  <div style={styles.metricIcon}>
                    <Sprout size={20} color={getStatusColor(reading.soil_moisture, 'soil_moisture')} />
                  </div>
                  <div style={styles.metricData}>
                    <span style={styles.metricValue}>{reading.soil_moisture}%</span>
                    <span style={styles.metricLabel}>Soil Moisture</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Today's Averages */}
      {sensorData.todayAverages && sensorData.todayAverages.readings_count > 0 && (
        <div style={styles.averagesSection}>
          <h3 style={styles.sectionTitle}>Today's Averages</h3>
          <div style={styles.averagesGrid}>
            <div style={styles.avgCard}>
              <Thermometer size={24} color="#ff5722" />
              <div style={styles.avgData}>
                <span style={styles.avgValue}>
                  {parseFloat(sensorData.todayAverages.avg_temp).toFixed(1)}°C
                </span>
                <span style={styles.avgLabel}>Avg Temperature</span>
              </div>
            </div>
            <div style={styles.avgCard}>
              <Droplets size={24} color="#2196f3" />
              <div style={styles.avgData}>
                <span style={styles.avgValue}>
                  {parseFloat(sensorData.todayAverages.avg_humidity).toFixed(1)}%
                </span>
                <span style={styles.avgLabel}>Avg Humidity</span>
              </div>
            </div>
            <div style={styles.avgCard}>
              <Sprout size={24} color="#4caf50" />
              <div style={styles.avgData}>
                <span style={styles.avgValue}>
                  {parseFloat(sensorData.todayAverages.avg_soil_moisture).toFixed(1)}%
                </span>
                <span style={styles.avgLabel}>Avg Soil Moisture</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Alerts */}
      {sensorData.alerts && sensorData.alerts.length > 0 && (
        <div style={styles.alertsSection}>
          <h3 style={styles.sectionTitle}>
            <AlertTriangle size={20} color="#f44336" />
            Recent Alerts
          </h3>
          <div style={styles.alertsList}>
            {sensorData.alerts.map((alert, index) => (
              <div key={index} style={styles.alertCard}>
                <AlertTriangle size={16} color="#f44336" />
                <div style={styles.alertContent}>
                  <span style={styles.alertDevice}>Device {alert.device_id}</span>
                  <span style={styles.alertMessage}>
                    Abnormal readings detected - 
                    Temp: {alert.temperature}°C, 
                    Humidity: {alert.humidity}%, 
                    Soil: {alert.soil_moisture}%
                  </span>
                  <span style={styles.alertTime}>{formatTime(alert.timestamp)}</span>
                </div>
              </div>
            ))}
          </div>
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
    marginBottom: '2rem',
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
    alignItems: 'center',
    gap: '1rem',
  },
  lastUpdate: {
    fontSize: '0.9rem',
    color: '#666',
  },
  statusIndicator: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    padding: '0.5rem 1rem',
    background: '#e8f5e9',
    borderRadius: '20px',
    fontSize: '0.9rem',
    color: '#4caf50',
    fontWeight: '600',
  },
  statusDot: {
    width: '8px',
    height: '8px',
    borderRadius: '50%',
    background: '#4caf50',
    animation: 'pulse 2s infinite',
  },
  sectionTitle: {
    fontSize: '1.2rem',
    color: '#333',
    marginBottom: '1rem',
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
  },
  currentReadings: {
    marginBottom: '2rem',
  },
  sensorGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
    gap: '1.5rem',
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
    alignItems: 'center',
    marginBottom: '1rem',
    paddingBottom: '0.75rem',
    borderBottom: '1px solid #e0e0e0',
  },
  deviceName: {
    fontSize: '1.1rem',
    color: '#333',
    margin: 0,
    fontWeight: '600',
  },
  timestamp: {
    fontSize: '0.85rem',
    color: '#666',
  },
  metricsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(100px, 1fr))',
    gap: '1rem',
  },
  metric: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
  },
  metricIcon: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '40px',
    height: '40px',
    borderRadius: '8px',
    background: '#f5f5f5',
  },
  metricData: {
    display: 'flex',
    flexDirection: 'column',
  },
  metricValue: {
    fontSize: '1.2rem',
    fontWeight: '700',
    color: '#333',
  },
  metricLabel: {
    fontSize: '0.8rem',
    color: '#666',
  },
  averagesSection: {
    marginBottom: '2rem',
  },
  averagesGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '1rem',
  },
  avgCard: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
    background: 'white',
    padding: '1.5rem',
    borderRadius: '12px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
  },
  avgData: {
    display: 'flex',
    flexDirection: 'column',
  },
  avgValue: {
    fontSize: '1.5rem',
    fontWeight: '700',
    color: '#333',
  },
  avgLabel: {
    fontSize: '0.9rem',
    color: '#666',
  },
  alertsSection: {
    marginBottom: '1rem',
  },
  alertsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
  },
  alertCard: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '0.75rem',
    background: '#fff3e0',
    padding: '1rem',
    borderRadius: '8px',
    border: '1px solid #ffcc02',
  },
  alertContent: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.25rem',
    flex: 1,
  },
  alertDevice: {
    fontSize: '0.9rem',
    fontWeight: '600',
    color: '#f57c00',
  },
  alertMessage: {
    fontSize: '0.85rem',
    color: '#666',
  },
  alertTime: {
    fontSize: '0.8rem',
    color: '#999',
  },
  loading: {
    textAlign: 'center',
    padding: '3rem',
    fontSize: '1.1rem',
    color: '#666',
  },
  errorCard: {
    textAlign: 'center',
    padding: '3rem',
    background: 'white',
    borderRadius: '12px',
  },
  errorTitle: {
    fontSize: '1.3rem',
    color: '#f44336',
    margin: '1rem 0 0.5rem',
  },
  errorText: {
    color: '#666',
    marginBottom: '2rem',
  },
  retryBtn: {
    padding: '0.75rem 2rem',
    background: '#4caf50',
    color: 'white',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
    fontWeight: '600',
  },
  noDataCard: {
    textAlign: 'center',
    padding: '3rem',
    background: 'white',
    borderRadius: '12px',
  },
  noDataTitle: {
    fontSize: '1.3rem',
    color: '#666',
    margin: '1rem 0 0.5rem',
  },
  noDataText: {
    color: '#999',
  },
}

export default IoTDashboard