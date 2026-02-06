import React, { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { Camera, QrCode, AlertCircle } from 'lucide-react'
import jsQR from 'jsqr'

const QRScanner = () => {
  const navigate = useNavigate()
  const [showManualInput, setShowManualInput] = useState(false)
  const [qrInput, setQrInput] = useState('')
  const [uploadedImage, setUploadedImage] = useState(null)
  const [error, setError] = useState('')
  const [scanning, setScanning] = useState(false)
  const fileInputRef = useRef(null)

  const extractBatchId = (url) => {
    // Extract batch ID from URL like: http://localhost:5173/ayutrace/verify/BB_20251203_181
    const match = url.match(/verify\/([^\/\?]+)/)
    return match ? match[1] : url
  }

  const handleManualInput = (e) => {
    e.preventDefault()
    if (qrInput.trim()) {
      const batchId = extractBatchId(qrInput.trim())
      setScanning(true)
      setTimeout(() => {
        navigate(`/verify/${batchId}`)
      }, 4000)
    }
  }

  const decodeQRCode = (imageData) => {
    const code = jsQR(imageData.data, imageData.width, imageData.height)
    if (code) {
      return code.data
    }
    return null
  }

  const handleFileUpload = (event) => {
    const file = event.target.files[0]
    if (file && file.type.startsWith('image/')) {
      setError('')
      setScanning(true)
      setUploadedImage(URL.createObjectURL(file))
      
      const reader = new FileReader()
      reader.onload = (e) => {
        const img = new Image()
        img.onload = () => {
          const canvas = document.createElement('canvas')
          canvas.width = img.width
          canvas.height = img.height
          const ctx = canvas.getContext('2d')
          ctx.drawImage(img, 0, 0)
          
          const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
          const qrData = decodeQRCode(imageData)
          
          if (qrData) {
            const batchId = extractBatchId(qrData)
            // Keep scanning state for 4 seconds before navigating
            setTimeout(() => {
              navigate(`/verify/${batchId}`)
            }, 4000)
          } else {
            setScanning(false)
            setError('No QR code found in image. Please try another image or enter Batch ID manually.')
            setUploadedImage(null)
          }
        }
        img.src = e.target.result
      }
      reader.readAsDataURL(file)
    } else {
      setError('Please select a valid image file (JPG, PNG, etc.)')
    }
  }

  const triggerFileUpload = () => {
    fileInputRef.current?.click()
  }

  return (
    <div style={styles.scanContainer}>
      <div style={styles.scanCard}>
        <div style={styles.scanIcon}>
          <QrCode size={80} color="#2e7d32" />
        </div>
        <h2 style={styles.scanTitle}>Scan Product QR Code</h2>
        <p style={styles.scanSubtitle}>
          Upload QR code image or enter Batch ID manually to verify product authenticity
        </p>
        
        {error && (
          <div style={styles.errorBox}>
            <AlertCircle size={20} />
            {error}
          </div>
        )}
        
        {uploadedImage && scanning ? (
          <div style={styles.imagePreview}>
            <h3 style={styles.previewTitle}>Analyzing QR Code...</h3>
            <img src={uploadedImage} alt="Uploaded QR" style={styles.previewImage} />
            <div style={styles.analyzingIndicator}>
              <div style={styles.spinner}></div>
              <p>Scanning image for QR code...</p>
            </div>
          </div>
        ) : (
          <div style={styles.buttonGroup}>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileUpload}
              style={styles.hiddenInput}
              capture="environment"
            />
            
            <button style={styles.uploadButton} onClick={triggerFileUpload}>
              <Camera size={24} />
              📁 Upload QR Image
            </button>
            
            <button style={styles.manualButton} onClick={() => setShowManualInput(true)}>
              <QrCode size={24} />
              ⌨️ Enter Batch ID
            </button>
          </div>
        )}
        
        {showManualInput && (
          <form onSubmit={handleManualInput} style={styles.manualForm}>
            <h3 style={styles.manualTitle}>Enter Batch ID Manually</h3>
            <input
              type="text"
              value={qrInput}
              onChange={(e) => setQrInput(e.target.value)}
              placeholder="Enter Batch ID (e.g., BB_20251203_181)"
              style={styles.manualInput}
              required
            />
            <div style={styles.manualButtons}>
              <button type="submit" style={styles.submitButton}>
                Verify Product
              </button>
              <button type="button" onClick={() => setShowManualInput(false)} style={styles.cancelButton}>
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}

const styles = {
  errorBox: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    padding: '1rem',
    background: '#ffebee',
    color: '#c62828',
    borderRadius: '8px',
    marginBottom: '1.5rem',
    fontSize: '0.95rem',
  },

  scanContainer: {
    minHeight: 'calc(100vh - 200px)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '2rem',
    background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
  },
  scanCard: {
    background: 'white',
    padding: 'clamp(1.5rem, 5vw, 3rem)',
    borderRadius: '20px',
    boxShadow: '0 20px 40px rgba(0,0,0,0.1)',
    textAlign: 'center',
    maxWidth: '500px',
    width: '100%',
  },
  scanIcon: {
    marginBottom: '2rem',
  },
  scanTitle: {
    fontSize: 'clamp(1.5rem, 4vw, 2rem)',
    color: '#333',
    marginBottom: '1rem',
    fontWeight: '700',
  },
  scanSubtitle: {
    color: '#666',
    marginBottom: '2rem',
    fontSize: 'clamp(0.95rem, 2.5vw, 1.1rem)',
    lineHeight: '1.6',
  },
  buttonGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  scanButton: {
    background: 'linear-gradient(135deg, #2e7d32 0%, #4caf50 100%)',
    color: 'white',
    border: 'none',
    padding: '1.5rem 3rem',
    borderRadius: '15px',
    fontSize: '1.3rem',
    fontWeight: '700',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '1rem',
    transition: 'all 0.3s ease',
    boxShadow: '0 10px 25px rgba(46, 125, 50, 0.4)',
    transform: 'translateY(0)',
    marginBottom: '1rem',
  },
  uploadButton: {
    background: 'linear-gradient(135deg, #1976d2 0%, #2196f3 100%)',
    color: 'white',
    border: 'none',
    padding: '1rem 2rem',
    borderRadius: '12px',
    fontSize: '1rem',
    fontWeight: '600',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.8rem',
    transition: 'all 0.3s ease',
    boxShadow: '0 6px 15px rgba(25, 118, 210, 0.3)',
  },
  manualButton: {
    background: 'linear-gradient(135deg, #7b1fa2 0%, #9c27b0 100%)',
    color: 'white',
    border: 'none',
    padding: '1rem 2rem',
    borderRadius: '12px',
    fontSize: '1rem',
    fontWeight: '600',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.8rem',
    transition: 'all 0.3s ease',
    boxShadow: '0 6px 15px rgba(123, 31, 162, 0.3)',
  },
  hiddenInput: {
    display: 'none',
  },
  manualForm: {
    marginTop: '2rem',
    padding: '2rem',
    background: '#f8f9fa',
    borderRadius: '12px',
  },
  manualTitle: {
    fontSize: '1.3rem',
    color: '#333',
    marginBottom: '1rem',
  },
  manualInput: {
    width: '100%',
    padding: '1rem',
    border: '2px solid #ddd',
    borderRadius: '8px',
    fontSize: '1rem',
    marginBottom: '1rem',
  },
  manualButtons: {
    display: 'flex',
    gap: '1rem',
    flexWrap: 'wrap',
  },
  submitButton: {
    background: '#4caf50',
    color: 'white',
    border: 'none',
    padding: '0.8rem 1.5rem',
    borderRadius: '8px',
    cursor: 'pointer',
    fontWeight: '600',
    flex: 1,
    minWidth: '120px',
  },
  cancelButton: {
    background: '#f44336',
    color: 'white',
    border: 'none',
    padding: '0.8rem 1.5rem',
    borderRadius: '8px',
    cursor: 'pointer',
    fontWeight: '600',
    flex: 1,
    minWidth: '120px',
  },
  imagePreview: {
    marginTop: '2rem',
  },
  previewTitle: {
    fontSize: '1.2rem',
    color: '#333',
    marginBottom: '1rem',
  },
  previewImage: {
    maxWidth: '200px',
    maxHeight: '200px',
    borderRadius: '8px',
    marginBottom: '1rem',
  },
  analyzingIndicator: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '1rem',
  },
  spinner: {
    width: '30px',
    height: '30px',
    border: '3px solid #f3f3f3',
    borderTop: '3px solid #4caf50',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
  },
}

export default QRScanner