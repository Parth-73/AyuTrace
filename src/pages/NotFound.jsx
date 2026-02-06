import React from 'react'
import { useNavigate } from 'react-router-dom'
import { Home, ArrowLeft, Search } from 'lucide-react'

const NotFound = () => {
  const navigate = useNavigate()

  return (
    <div style={styles.container}>
      <div style={styles.content}>
        <div style={styles.errorCode}>404</div>
        <h1 style={styles.title}>Page Not Found</h1>
        <p style={styles.description}>
          Oops! The page you're looking for doesn't exist or has been moved.
        </p>
        
        <div style={styles.illustration}>
          <Search size={80} color="#ccc" />
        </div>

        <div style={styles.buttonGroup}>
          <button 
            style={styles.primaryButton}
            onClick={() => navigate('/')}
          >
            <Home size={20} />
            Go to Home
          </button>
          <button 
            style={styles.secondaryButton}
            onClick={() => navigate(-1)}
          >
            <ArrowLeft size={20} />
            Go Back
          </button>
        </div>

        <div style={styles.suggestions}>
          <h3 style={styles.suggestionsTitle}>Quick Links</h3>
          <div style={styles.linkGrid}>
            <button onClick={() => navigate('/consumer')} style={styles.link}>
              Verify Products
            </button>
            <button onClick={() => navigate('/scan')} style={styles.link}>
              Scan QR Code
            </button>
            <button onClick={() => navigate('/supply-chain')} style={styles.link}>
              Supply Chain
            </button>
            <button onClick={() => navigate('/about')} style={styles.link}>
              About Us
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

const styles = {
  container: {
    minHeight: 'calc(100vh - 200px)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '2rem',
    background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
  },
  content: {
    textAlign: 'center',
    maxWidth: '600px',
    width: '100%',
  },
  errorCode: {
    fontSize: 'clamp(4rem, 15vw, 8rem)',
    fontWeight: '900',
    color: '#2e7d32',
    lineHeight: 1,
    marginBottom: '1rem',
    textShadow: '4px 4px 0 rgba(46, 125, 50, 0.1)',
  },
  title: {
    fontSize: 'clamp(1.8rem, 5vw, 2.5rem)',
    color: '#333',
    marginBottom: '1rem',
    fontWeight: '700',
  },
  description: {
    fontSize: 'clamp(1rem, 2.5vw, 1.2rem)',
    color: '#666',
    marginBottom: '2rem',
    lineHeight: '1.6',
  },
  illustration: {
    margin: '2rem 0',
    opacity: 0.5,
  },
  buttonGroup: {
    display: 'flex',
    gap: '1rem',
    justifyContent: 'center',
    marginBottom: '3rem',
    flexWrap: 'wrap',
  },
  primaryButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    padding: '1rem 2rem',
    background: 'linear-gradient(135deg, #2e7d32 0%, #4caf50 100%)',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '1rem',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    boxShadow: '0 4px 12px rgba(46, 125, 50, 0.3)',
  },
  secondaryButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    padding: '1rem 2rem',
    background: 'white',
    color: '#2e7d32',
    border: '2px solid #2e7d32',
    borderRadius: '8px',
    fontSize: '1rem',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
  },
  suggestions: {
    background: 'white',
    padding: '2rem',
    borderRadius: '12px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
  },
  suggestionsTitle: {
    fontSize: '1.3rem',
    color: '#333',
    marginBottom: '1.5rem',
    fontWeight: '600',
  },
  linkGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
    gap: '1rem',
  },
  link: {
    padding: '0.8rem 1rem',
    background: '#f5f5f5',
    color: '#2e7d32',
    border: 'none',
    borderRadius: '6px',
    fontSize: '0.95rem',
    fontWeight: '500',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
  },
}

export default NotFound
