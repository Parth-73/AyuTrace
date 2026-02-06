import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { FlaskConical, Upload } from 'lucide-react'

const AddLabTest = () => {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    batch_id: '',
    test_type: '',
    moisture: '',
    pesticide: '',
    dna_barcode: '',
    certificate_url: '',
    notes: ''
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    setLoading(true)

    try {
      const token = localStorage.getItem('authToken')
      if (!token) {
        navigate('/lab/login')
        return
      }

      const results = {
        moisture: formData.moisture ? parseFloat(formData.moisture) : null,
        pesticide: formData.pesticide ? parseFloat(formData.pesticide) : null,
        dna_barcode: formData.dna_barcode || null,
        notes: formData.notes || null
      }

      const response = await fetch('http://localhost:3000/api/blockchain/labTest', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          batch_id: formData.batch_id,
          test_type: formData.test_type,
          results: results,
          certificate_url: formData.certificate_url || null
        })
      })

      const data = await response.json()

      if (response.ok) {
        setSuccess('Lab test added successfully!')
        setFormData({
          batch_id: '',
          test_type: '',
          moisture: '',
          pesticide: '',
          dna_barcode: '',
          certificate_url: '',
          notes: ''
        })
      } else {
        setError(data.error || 'Failed to add lab test')
      }
    } catch (err) {
      setError(err.message || 'Failed to add lab test')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={styles.header}>
          <FlaskConical size={48} color="#2196f3" />
          <h2 style={styles.title}>Add Laboratory Test Result</h2>
          <p style={styles.subtitle}>Record quality test results for herb batches</p>
        </div>

        {error && <div style={styles.error}>{error}</div>}
        {success && <div style={styles.success}>{success}</div>}

        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.inputGroup}>
            <label style={styles.label}>Batch ID *</label>
            <input
              type="text"
              placeholder="e.g., BB_20231203_001"
              value={formData.batch_id}
              onChange={(e) => setFormData({...formData, batch_id: e.target.value})}
              style={styles.input}
              required
            />
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>Test Type *</label>
            <select
              value={formData.test_type}
              onChange={(e) => setFormData({...formData, test_type: e.target.value})}
              style={styles.input}
              required
            >
              <option value="">Select test type</option>
              <option value="Quality Analysis">Quality Analysis</option>
              <option value="Pesticide Test">Pesticide Test</option>
              <option value="DNA Barcoding">DNA Barcoding</option>
              <option value="Moisture Test">Moisture Test</option>
              <option value="Heavy Metal Test">Heavy Metal Test</option>
              <option value="Microbial Test">Microbial Test</option>
            </select>
          </div>

          <div style={styles.formGrid}>
            <div style={styles.inputGroup}>
              <label style={styles.label}>Moisture Content (%)</label>
              <input
                type="number"
                step="0.01"
                placeholder="e.g., 8.5"
                value={formData.moisture}
                onChange={(e) => setFormData({...formData, moisture: e.target.value})}
                style={styles.input}
              />
              <small style={styles.hint}>Max: 12%</small>
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>Pesticide Level (ppm)</label>
              <input
                type="number"
                step="0.001"
                placeholder="e.g., 0.005"
                value={formData.pesticide}
                onChange={(e) => setFormData({...formData, pesticide: e.target.value})}
                style={styles.input}
              />
              <small style={styles.hint}>Max: 0.01 ppm</small>
            </div>
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>DNA Barcode</label>
            <input
              type="text"
              placeholder="Enter DNA barcode sequence"
              value={formData.dna_barcode}
              onChange={(e) => setFormData({...formData, dna_barcode: e.target.value})}
              style={styles.input}
            />
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>Certificate URL</label>
            <input
              type="url"
              placeholder="https://example.com/certificate.pdf"
              value={formData.certificate_url}
              onChange={(e) => setFormData({...formData, certificate_url: e.target.value})}
              style={styles.input}
            />
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>Additional Notes</label>
            <textarea
              placeholder="Enter any additional observations or notes"
              value={formData.notes}
              onChange={(e) => setFormData({...formData, notes: e.target.value})}
              style={{...styles.input, minHeight: '100px'}}
            />
          </div>

          <button type="submit" style={styles.button} disabled={loading}>
            <Upload size={20} />
            {loading ? 'Submitting...' : 'Submit Test Results'}
          </button>
        </form>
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
    background: 'linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%)',
  },
  card: {
    background: 'white',
    borderRadius: '12px',
    boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
    padding: '2.5rem',
    maxWidth: '700px',
    width: '100%',
  },
  header: {
    textAlign: 'center',
    marginBottom: '2rem',
  },
  title: {
    fontSize: '1.8rem',
    color: '#1976d2',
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
  formGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '1.5rem',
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
    padding: '0.8rem',
    border: '2px solid #e0e0e0',
    borderRadius: '6px',
    fontSize: '1rem',
    transition: 'border-color 0.3s',
  },
  hint: {
    fontSize: '0.8rem',
    color: '#999',
    fontStyle: 'italic',
  },
  button: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.5rem',
    padding: '1rem',
    background: 'linear-gradient(135deg, #42a5f5 0%, #1976d2 100%)',
    color: 'white',
    border: 'none',
    borderRadius: '6px',
    fontSize: '1.1rem',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'transform 0.2s',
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
    background: '#e8f5e9',
    color: '#2e7d32',
    borderRadius: '6px',
    marginBottom: '1rem',
    fontSize: '0.9rem',
  },
}

export default AddLabTest
