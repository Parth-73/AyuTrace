import React, { useEffect, useState } from 'react'
import { CheckCircle, AlertCircle, Info, X } from 'lucide-react'

const Toast = ({ message, type = 'success', duration = 3000, onClose }) => {
  const [isVisible, setIsVisible] = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(false)
      setTimeout(() => onClose && onClose(), 300)
    }, duration)

    return () => clearTimeout(timer)
  }, [duration, onClose])

  const icons = {
    success: <CheckCircle size={20} />,
    error: <AlertCircle size={20} />,
    info: <Info size={20} />,
  }

  const colors = {
    success: { bg: '#4caf50', text: '#fff' },
    error: { bg: '#f44336', text: '#fff' },
    info: { bg: '#2196f3', text: '#fff' },
  }

  const color = colors[type] || colors.success

  return (
    <div
      style={{
        ...styles.toast,
        background: color.bg,
        color: color.text,
        opacity: isVisible ? 1 : 0,
        transform: isVisible ? 'translateY(0)' : 'translateY(-20px)',
      }}
    >
      <div style={styles.content}>
        {icons[type]}
        <span style={styles.message}>{message}</span>
      </div>
      <button
        onClick={() => {
          setIsVisible(false)
          setTimeout(() => onClose && onClose(), 300)
        }}
        style={styles.closeButton}
        aria-label="Close notification"
      >
        <X size={18} />
      </button>
    </div>
  )
}

const styles = {
  toast: {
    position: 'fixed',
    top: '20px',
    right: '20px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '1rem',
    padding: '1rem 1.5rem',
    borderRadius: '8px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
    zIndex: 9999,
    minWidth: '300px',
    maxWidth: '500px',
    transition: 'all 0.3s ease',
  },
  content: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    flex: 1,
  },
  message: {
    fontSize: '0.95rem',
    fontWeight: '500',
  },
  closeButton: {
    background: 'transparent',
    border: 'none',
    color: 'inherit',
    cursor: 'pointer',
    padding: '0.25rem',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    opacity: 0.8,
    transition: 'opacity 0.2s',
  },
}

export default Toast
