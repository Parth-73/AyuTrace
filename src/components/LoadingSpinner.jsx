import React from 'react'

const LoadingSpinner = ({ size = 40, color = '#2e7d32', message = 'Loading...' }) => {
  return (
    <div style={styles.container}>
      <div style={{...styles.spinner, width: size, height: size, borderColor: `${color}20`, borderTopColor: color}}></div>
      {message && <p style={{...styles.message, color}}>{message}</p>}
    </div>
  )
}

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '2rem',
    gap: '1rem',
  },
  spinner: {
    border: '4px solid',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
  },
  message: {
    fontSize: '0.95rem',
    fontWeight: '500',
  },
}

export default LoadingSpinner
