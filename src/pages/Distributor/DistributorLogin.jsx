import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Truck, CreditCard, Lock } from 'lucide-react'
import { authAPI } from '../../services/api'

const DistributorLogin = () => {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({ username: '', password: '' })
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)
  const [showRegister, setShowRegister] = useState(false)
  const [registerData, setRegisterData] = useState({ username: '', aadhar: '', password: '' })

  const handleLogin = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    
    try {
      const response = await authAPI.login(formData)
      if (response.user.role === 'distributor') {
        navigate('/distributor/dashboard')
      } else {
        setError('Invalid role. Please use distributor credentials.')
      }
    } catch (err) {
      setError(err.message || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  const handleRegister = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    setLoading(true)
    
    console.log('Registering distributor:', registerData)
    
    try {
      const response = await authAPI.register({ ...registerData, role: 'distributor' })
      console.log('Registration response:', response)
      setSuccess('Registration successful! Please login.')
      setTimeout(() => {
        setShowRegister(false)
        setSuccess('')
      }, 2000)
    } catch (err) {
      console.error('Registration error:', err)
      setError(err.message || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={styles.header}>
          <Truck size={48} color="#9c27b0" />
          <h2 style={styles.title}>{showRegister ? 'Distributor Registration' : 'Distributor Login'}</h2>
          <p style={styles.subtitle}>
            {showRegister ? 'Create your distributor account' : 'Manage distribution and generate QR codes'}
          </p>
        </div>

        {error && <div style={styles.error}>{error}</div>}
        {success && <div style={styles.success}>{success}</div>}

        {!showRegister ? (
          <form onSubmit={handleLogin} style={styles.form}>
            <div style={styles.inputGroup}>
              <label style={styles.label}>Username</label>
              <input
                type="text"
                placeholder="Enter username"
                value={formData.username}
                onChange={(e) => setFormData({...formData, username: e.target.value})}
                style={styles.input}
                required
              />
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>
                <Lock size={18} />
                Password
              </label>
              <input
                type="password"
                placeholder="Enter password"
                value={formData.password}
                onChange={(e) => setFormData({...formData, password: e.target.value})}
                style={styles.input}
                required
              />
            </div>

            <button type="submit" style={styles.button} disabled={loading}>
              {loading ? 'Logging in...' : 'Login'}
            </button>
            
            <p style={styles.signupText}>
              Don't have an account? <a href="#" onClick={(e) => { e.preventDefault(); setShowRegister(true); }} style={styles.link}>Sign Up</a>
            </p>
          </form>
        ) : (
          <form onSubmit={handleRegister} style={styles.form}>
            <div style={styles.inputGroup}>
              <label style={styles.label}>Username</label>
              <input
                type="text"
                placeholder="Choose a username"
                value={registerData.username}
                onChange={(e) => setRegisterData({...registerData, username: e.target.value})}
                style={styles.input}
                required
              />
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>
                <CreditCard size={18} />
                Aadhaar Number
              </label>
              <input
                type="text"
                placeholder="Enter 12-digit Aadhaar"
                value={registerData.aadhar}
                onChange={(e) => setRegisterData({...registerData, aadhar: e.target.value})}
                style={styles.input}
                required
              />
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>
                <Lock size={18} />
                Password
              </label>
              <input
                type="password"
                placeholder="Create password"
                value={registerData.password}
                onChange={(e) => setRegisterData({...registerData, password: e.target.value})}
                style={styles.input}
                required
              />
            </div>

            <button type="submit" style={styles.button} disabled={loading}>
              {loading ? 'Registering...' : 'Register'}
            </button>
            
            <p style={styles.signupText}>
              Already have an account? <a href="#" onClick={(e) => { e.preventDefault(); setShowRegister(false); }} style={styles.link}>Login</a>
            </p>
          </form>
        )}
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
    padding: '2rem 1rem',
    background: 'linear-gradient(135deg, #f3e5f5 0%, #e1bee7 100%)',
  },
  card: {
    background: 'white',
    borderRadius: '12px',
    boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
    padding: '2.5rem',
    maxWidth: '450px',
    width: '100%',
  },
  header: {
    textAlign: 'center',
    marginBottom: '2rem',
  },
  title: {
    fontSize: '1.8rem',
    color: '#6a1b9a',
    margin: '1rem 0 0.5rem',
  },
  subtitle: {
    color: '#666',
    fontSize: '0.95rem',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
  },
  inputGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  },
  label: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    color: '#333',
    fontWeight: '500',
    fontSize: '0.95rem',
  },
  input: {
    padding: '0.8rem',
    border: '2px solid #e0e0e0',
    borderRadius: '6px',
    fontSize: '1rem',
  },
  button: {
    padding: '0.9rem',
    background: 'linear-gradient(135deg, #9c27b0 0%, #7b1fa2 100%)',
    color: 'white',
    border: 'none',
    borderRadius: '6px',
    fontSize: '1.1rem',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'transform 0.2s',
    width: '100%',
  },
  signupText: {
    textAlign: 'center',
    color: '#666',
    fontSize: '0.9rem',
  },
  link: {
    color: '#6a1b9a',
    textDecoration: 'none',
    fontWeight: '600',
    cursor: 'pointer',
  },
  error: {
    padding: '0.8rem',
    background: '#ffebee',
    color: '#c62828',
    borderRadius: '6px',
    marginBottom: '1rem',
    fontSize: '0.9rem',
  },
  success: {
    padding: '0.8rem',
    background: '#f3e5f5',
    color: '#6a1b9a',
    borderRadius: '6px',
    marginBottom: '1rem',
    fontSize: '0.9rem',
  },
}

export default DistributorLogin
