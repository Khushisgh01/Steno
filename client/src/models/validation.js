const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function normalizeEmail(email) {
  return (email || '').trim().toLowerCase()
}

export function validateEmail(email) {
  const value = (email || '').trim()
  if (!value) return 'Email address is required.'
  if (!EMAIL_REGEX.test(value)) return 'Enter a valid email address.'
  return ''
}

export function validateFullName(name) {
  const value = (name || '').trim()
  if (!value) return 'Full name is required.'
  if (value.length < 2) return 'Full name must be at least 2 characters.'
  if (value.length > 80) return 'Full name must be 80 characters or fewer.'
  return ''
}

export function validateDisplayName(name) {
  const value = (name || '').trim()
  if (!value) return 'Display name is required.'
  if (value.length < 2) return 'Display name must be at least 2 characters.'
  if (value.length > 60) return 'Display name must be 60 characters or fewer.'
  return ''
}

export function getPasswordRequirements(password = '') {
  return [
    { id: 'length', label: 'At least 8 characters', met: password.length >= 8 },
    { id: 'upper', label: 'One uppercase letter', met: /[A-Z]/.test(password) },
    { id: 'lower', label: 'One lowercase letter', met: /[a-z]/.test(password) },
    { id: 'number', label: 'One number', met: /\d/.test(password) },
  ]
}

export function validatePassword(password) {
  if (!password) return 'Password is required.'
  const unmet = getPasswordRequirements(password).filter((req) => !req.met)
  if (unmet.length > 0) {
    return 'Password does not meet all requirements.'
  }
  return ''
}

export function validateConfirmPassword(password, confirmPassword) {
  if (!confirmPassword) return 'Please confirm your password.'
  if (password !== confirmPassword) return 'Passwords do not match.'
  return ''
}

export function validateTerms(accepted) {
  if (!accepted) return 'You must agree to the terms and privacy notice.'
  return ''
}
