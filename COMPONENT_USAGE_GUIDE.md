# Component Usage Guide

## 🎨 New Reusable Components

### 1. LoadingSpinner

A customizable loading indicator for async operations.

**Import:**
```jsx
import LoadingSpinner from '../components/LoadingSpinner'
```

**Usage:**
```jsx
// Basic usage
<LoadingSpinner />

// Custom size and color
<LoadingSpinner size={60} color="#2196f3" message="Loading data..." />

// Without message
<LoadingSpinner size={40} color="#4caf50" message="" />
```

**Props:**
- `size` (number, default: 40): Size of the spinner in pixels
- `color` (string, default: '#2e7d32'): Color of the spinner
- `message` (string, default: 'Loading...'): Text to display below spinner

**Example in Component:**
```jsx
const MyComponent = () => {
  const [loading, setLoading] = useState(true)
  
  if (loading) {
    return <LoadingSpinner message="Fetching data..." />
  }
  
  return <div>Your content</div>
}
```

---

### 2. ErrorMessage

Display error, warning, info, or success messages with optional close button.

**Import:**
```jsx
import ErrorMessage from '../components/ErrorMessage'
```

**Usage:**
```jsx
// Error message
<ErrorMessage 
  message="Failed to load data" 
  type="error" 
  onClose={() => setError(null)} 
/>

// Success message
<ErrorMessage 
  message="Data saved successfully!" 
  type="success" 
/>

// Warning message
<ErrorMessage 
  message="Please verify your input" 
  type="warning" 
/>

// Info message
<ErrorMessage 
  message="New features available" 
  type="info" 
/>
```

**Props:**
- `message` (string, required): Message to display
- `type` (string, default: 'error'): Type of message ('error', 'warning', 'info', 'success')
- `onClose` (function, optional): Callback when close button is clicked

**Example in Component:**
```jsx
const MyForm = () => {
  const [error, setError] = useState(null)
  
  return (
    <div>
      {error && (
        <ErrorMessage 
          message={error} 
          type="error" 
          onClose={() => setError(null)} 
        />
      )}
      <form>...</form>
    </div>
  )
}
```

---

### 3. Toast

Auto-dismissing notification that appears at the top-right of the screen.

**Import:**
```jsx
import Toast from '../components/Toast'
```

**Usage:**
```jsx
// Success toast
<Toast 
  message="Product verified successfully!" 
  type="success" 
  duration={3000}
  onClose={() => setShowToast(false)} 
/>

// Error toast
<Toast 
  message="Verification failed" 
  type="error" 
  duration={5000}
  onClose={() => setShowToast(false)} 
/>

// Info toast
<Toast 
  message="New batch added to blockchain" 
  type="info" 
  duration={4000}
  onClose={() => setShowToast(false)} 
/>
```

**Props:**
- `message` (string, required): Message to display
- `type` (string, default: 'success'): Type of toast ('success', 'error', 'info')
- `duration` (number, default: 3000): Duration in milliseconds before auto-dismiss
- `onClose` (function, optional): Callback when toast is closed

**Example in Component:**
```jsx
const MyComponent = () => {
  const [showToast, setShowToast] = useState(false)
  const [toastMessage, setToastMessage] = useState('')
  
  const handleSuccess = () => {
    setToastMessage('Operation completed!')
    setShowToast(true)
  }
  
  return (
    <div>
      {showToast && (
        <Toast 
          message={toastMessage} 
          type="success" 
          onClose={() => setShowToast(false)} 
        />
      )}
      <button onClick={handleSuccess}>Do Something</button>
    </div>
  )
}
```

---

## 🪝 Custom Hooks

### useForm Hook

Simplifies form state management and validation.

**Import:**
```jsx
import { useForm, validators } from '../hooks/useForm'
```

**Basic Usage:**
```jsx
const LoginForm = () => {
  const { values, errors, touched, handleChange, handleBlur, handleSubmit } = useForm(
    { email: '', password: '' },
    {
      email: validators.email,
      password: validators.minLength(6),
    }
  )
  
  return (
    <form onSubmit={handleSubmit(async (data) => {
      // Submit logic
      console.log('Form data:', data)
    })}>
      <input
        name="email"
        value={values.email}
        onChange={handleChange}
        onBlur={handleBlur}
      />
      {touched.email && errors.email && <span>{errors.email}</span>}
      
      <input
        type="password"
        name="password"
        value={values.password}
        onChange={handleChange}
        onBlur={handleBlur}
      />
      {touched.password && errors.password && <span>{errors.password}</span>}
      
      <button type="submit">Login</button>
    </form>
  )
}
```

**Available Validators:**
- `validators.required` - Field is required
- `validators.email` - Valid email format
- `validators.minLength(n)` - Minimum length
- `validators.maxLength(n)` - Maximum length
- `validators.aadhaar` - Valid 12-digit Aadhaar
- `validators.phone` - Valid Indian phone number

**Custom Validator:**
```jsx
const customValidator = (value) => {
  if (value !== 'expected') {
    return 'Value must be "expected"'
  }
  return ''
}

const { ... } = useForm(
  { field: '' },
  { field: customValidator }
)
```

---

## 🛠️ Helper Functions

### Import:
```jsx
import { 
  formatDate, 
  formatDateTime, 
  timeAgo,
  truncateText,
  copyToClipboard,
  getStatusColor,
  // ... more
} from '../utils/helpers'
```

### Date Formatting

```jsx
// Format date
const date = formatDate('2025-12-04')
// Output: "December 4, 2025"

// Format date and time
const dateTime = formatDateTime('2025-12-04T10:30:00')
// Output: "Dec 4, 2025, 10:30 AM"

// Time ago
const ago = timeAgo('2025-12-03T10:00:00')
// Output: "1 day ago"
```

### Text Manipulation

```jsx
// Truncate text
const short = truncateText('This is a very long text', 10)
// Output: "This is a..."

// Format batch ID
const formatted = formatBatchId('BB_20251204_001')
// Output: "BB 20251204 001"
```

### Validation

```jsx
// Validate email
const isValid = isValidEmail('user@example.com')
// Output: true

// Validate Aadhaar
const isValid = isValidAadhaar('123456789012')
// Output: true

// Validate phone
const isValid = isValidPhone('9876543210')
// Output: true
```

### Clipboard

```jsx
// Copy to clipboard
const handleCopy = async () => {
  const success = await copyToClipboard('Text to copy')
  if (success) {
    alert('Copied!')
  }
}
```

### Status Colors

```jsx
// Get color for status
const color = getStatusColor('completed')
// Output: "#4caf50"

const color = getStatusColor('pending')
// Output: "#ff9800"
```

### Local Storage

```jsx
import { storage } from '../utils/helpers'

// Save data
storage.set('user', { name: 'John', id: 123 })

// Get data
const user = storage.get('user')

// Get with default
const theme = storage.get('theme', 'light')

// Remove data
storage.remove('user')

// Clear all
storage.clear()
```

### Performance Utilities

```jsx
import { debounce, throttle } from '../utils/helpers'

// Debounce search
const handleSearch = debounce((query) => {
  // Search logic
}, 300)

// Throttle scroll
const handleScroll = throttle(() => {
  // Scroll logic
}, 100)
```

---

## 📦 Constants

### Import:
```jsx
import { 
  ROUTES, 
  COLORS, 
  STATUS, 
  HERB_TYPES,
  // ... more
} from '../utils/constants'
```

### Usage Examples:

```jsx
// Routes
navigate(ROUTES.FARMER_DASHBOARD)
navigate(ROUTES.VERIFY)

// Colors
<div style={{ color: COLORS.PRIMARY }}>Text</div>
<div style={{ background: COLORS.FARMER }}>Farmer</div>

// Status
if (status === STATUS.COMPLETED) {
  // Do something
}

// Herb types
<select>
  {HERB_TYPES.map(herb => (
    <option key={herb} value={herb}>{herb}</option>
  ))}
</select>

// Quality thresholds
if (moisture > QUALITY_THRESHOLDS.MOISTURE_MAX) {
  alert('Moisture too high!')
}

// Error messages
setError(ERROR_MESSAGES.NETWORK_ERROR)

// Success messages
showToast(SUCCESS_MESSAGES.SAVE_SUCCESS)
```

---

## 🎯 Complete Example

Here's a complete example combining multiple utilities:

```jsx
import React, { useState } from 'react'
import { useForm, validators } from '../hooks/useForm'
import LoadingSpinner from '../components/LoadingSpinner'
import ErrorMessage from '../components/ErrorMessage'
import Toast from '../components/Toast'
import { formatDate, copyToClipboard } from '../utils/helpers'
import { ROUTES, ERROR_MESSAGES, SUCCESS_MESSAGES } from '../utils/constants'

const CompleteExample = () => {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [showToast, setShowToast] = useState(false)
  
  const { values, errors, touched, handleChange, handleBlur, handleSubmit } = useForm(
    { name: '', email: '', phone: '' },
    {
      name: validators.required,
      email: validators.email,
      phone: validators.phone,
    }
  )
  
  const onSubmit = async (data) => {
    setLoading(true)
    setError(null)
    
    try {
      // API call
      await fetch('/api/submit', {
        method: 'POST',
        body: JSON.stringify(data),
      })
      
      setShowToast(true)
    } catch (err) {
      setError(ERROR_MESSAGES.NETWORK_ERROR)
    } finally {
      setLoading(false)
    }
  }
  
  if (loading) {
    return <LoadingSpinner message="Submitting..." />
  }
  
  return (
    <div>
      {showToast && (
        <Toast 
          message={SUCCESS_MESSAGES.SUBMIT_SUCCESS}
          type="success"
          onClose={() => setShowToast(false)}
        />
      )}
      
      {error && (
        <ErrorMessage 
          message={error}
          type="error"
          onClose={() => setError(null)}
        />
      )}
      
      <form onSubmit={handleSubmit(onSubmit)}>
        <input
          name="name"
          value={values.name}
          onChange={handleChange}
          onBlur={handleBlur}
          placeholder="Name"
        />
        {touched.name && errors.name && <span>{errors.name}</span>}
        
        <input
          name="email"
          value={values.email}
          onChange={handleChange}
          onBlur={handleBlur}
          placeholder="Email"
        />
        {touched.email && errors.email && <span>{errors.email}</span>}
        
        <input
          name="phone"
          value={values.phone}
          onChange={handleChange}
          onBlur={handleBlur}
          placeholder="Phone"
        />
        {touched.phone && errors.phone && <span>{errors.phone}</span>}
        
        <button type="submit">Submit</button>
      </form>
    </div>
  )
}

export default CompleteExample
```

---

## 📚 Best Practices

1. **Always use LoadingSpinner** for async operations
2. **Use ErrorMessage** for form validation errors
3. **Use Toast** for success notifications
4. **Use useForm hook** for all forms
5. **Import constants** instead of hardcoding values
6. **Use helper functions** for common operations
7. **Validate user input** before submission
8. **Handle errors gracefully** with proper messages
9. **Provide feedback** for all user actions
10. **Keep components small** and reusable

---

## 🎉 Summary

These new components and utilities make the codebase:
- ✅ More consistent
- ✅ More maintainable
- ✅ More reusable
- ✅ More professional
- ✅ Easier to develop

Use them throughout your application for a better development experience!
