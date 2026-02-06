import React from 'react'
import { AlertCircle, X } from 'lucide-react'

const ErrorMessage = ({ message, onClose, type = 'error' }) => {
  const colors = {
    error: { bg: '#ffebee', border: '#f44336', text: '#c62828' },
    warning: { bg: '#fff3e0', border: '#ff9800', text: '#e65100' },
    info: { bg: '#e3f2fd', border: '#2196f3', text: '#1565c0' },
    success: { bg: '#e8f5e9', border: '#4caf50', text: '#2e7d32' },
  }

  const color = colors[type] || colors.error

  return (
    <div style={{...styles.container, background: color.bg, borderColor: color.border}}>
      <div style={styles.content}>
        <AlertCircle size={20} color={color.text} />
        <p style={{...styles.message, color: color.text}}>{message}</p>
      </div>
      {onClose && (
        <button 
          onClick={onClose} 
          style={styles.closeButton}
          aria-label="Close message"
        >
          <X size={18} color={color.text} />
        </button>
      )}
    </div>
  )
}

const styles = {
  container: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '1rem 1.5rem',
    borderRadius: '8px',
    border: '2px solid',
    marginBottom: '1rem',
    animation: 'slideIn 0.3s ease-out',
  },
  content: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    flex: 1,
  },
  message: {
    margin: 0,
    fontSize: '0.95rem',
    fontWeight: '500',
  },
  closeButton: {
    background: 'transparent',
    border: 'none',
    cursor: 'pointer',
    padding: '0.25rem',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'opacity 0.2s',
  },
}

export default ErrorMessage
