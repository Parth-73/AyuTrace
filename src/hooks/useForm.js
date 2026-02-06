import { useState } from 'react'

export const useForm = (initialValues, validationRules = {}) => {
  const [values, setValues] = useState(initialValues)
  const [errors, setErrors] = useState({})
  const [touched, setTouched] = useState({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleChange = (e) => {
    const { name, value } = e.target
    setValues(prev => ({ ...prev, [name]: value }))
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }))
    }
  }

  const handleBlur = (e) => {
    const { name } = e.target
    setTouched(prev => ({ ...prev, [name]: true }))
    
    // Validate on blur
    if (validationRules[name]) {
      const error = validationRules[name](values[name])
      if (error) {
        setErrors(prev => ({ ...prev, [name]: error }))
      }
    }
  }

  const validate = () => {
    const newErrors = {}
    Object.keys(validationRules).forEach(field => {
      const error = validationRules[field](values[field])
      if (error) {
        newErrors[field] = error
      }
    })
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (onSubmit) => async (e) => {
    e.preventDefault()
    setIsSubmitting(true)
    
    const isValid = validate()
    if (isValid) {
      try {
        await onSubmit(values)
      } catch (error) {
        console.error('Form submission error:', error)
      }
    }
    
    setIsSubmitting(false)
  }

  const reset = () => {
    setValues(initialValues)
    setErrors({})
    setTouched({})
    setIsSubmitting(false)
  }

  return {
    values,
    errors,
    touched,
    isSubmitting,
    handleChange,
    handleBlur,
    handleSubmit,
    reset,
    setValues,
  }
}

// Common validation rules
export const validators = {
  required: (value) => {
    return !value || value.trim() === '' ? 'This field is required' : ''
  },
  email: (value) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return value && !emailRegex.test(value) ? 'Invalid email address' : ''
  },
  minLength: (min) => (value) => {
    return value && value.length < min ? `Minimum ${min} characters required` : ''
  },
  maxLength: (max) => (value) => {
    return value && value.length > max ? `Maximum ${max} characters allowed` : ''
  },
  aadhaar: (value) => {
    const aadhaarRegex = /^\d{12}$/
    return value && !aadhaarRegex.test(value) ? 'Aadhaar must be 12 digits' : ''
  },
  phone: (value) => {
    const phoneRegex = /^[6-9]\d{9}$/
    return value && !phoneRegex.test(value) ? 'Invalid phone number' : ''
  },
}
