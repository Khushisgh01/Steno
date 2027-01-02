const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0
}

function validatePasswordStrength(password, fieldName = 'password') {
  const errors = []
  if (typeof password !== 'string' || password.length < 8) {
    errors.push(`${fieldName} must be at least 8 characters long.`)
  }
  return errors
}

export const authValidator = {
  register(body) {
    const errors = []
    if (!isNonEmptyString(body.fullName)) {
      errors.push('fullName is required and must be a non-empty string.')
    }
    if (!isNonEmptyString(body.email) || !EMAIL_REGEX.test(body.email.trim())) {
      errors.push('A valid email address is required.')
    }
    errors.push(...validatePasswordStrength(body.password, 'password'))
    if (body.displayName !== undefined && typeof body.displayName !== 'string') {
      errors.push('displayName must be a string.')
    }
    return errors
  },

  login(body) {
    const errors = []
    if (!isNonEmptyString(body.email) || !EMAIL_REGEX.test(body.email.trim())) {
      errors.push('A valid email address is required.')
    }
    if (!isNonEmptyString(body.password)) {
      errors.push('password is required.')
    }
    return errors
  },

  forgotPassword(body) {
    const errors = []
    if (!isNonEmptyString(body.email) || !EMAIL_REGEX.test(body.email.trim())) {
      errors.push('A valid email address is required.')
    }
    return errors
  },

  resetPassword(body) {
    const errors = []
    if (!isNonEmptyString(body.token)) {
      errors.push('token is required.')
    }
    errors.push(...validatePasswordStrength(body.newPassword, 'newPassword'))
    return errors
  },

  verifyEmail(body) {
    const errors = []
    if (!isNonEmptyString(body.token)) {
      errors.push('token is required.')
    }
    return errors
  },

  updateProfile(body) {
    const errors = []
    if (body.fullName !== undefined && !isNonEmptyString(body.fullName)) {
      errors.push('fullName must be a non-empty string.')
    }
    if (body.displayName !== undefined && typeof body.displayName !== 'string') {
      errors.push('displayName must be a string.')
    }
    if (body.avatarUrl !== undefined && typeof body.avatarUrl !== 'string') {
      errors.push('avatarUrl must be a string.')
    }
    if (body.preferences !== undefined) {
      if (typeof body.preferences !== 'object' || body.preferences === null || Array.isArray(body.preferences)) {
        errors.push('preferences must be an object.')
      }
    }
    return errors
  },

  changeEmail(body) {
    const errors = []
    if (!isNonEmptyString(body.newEmail) || !EMAIL_REGEX.test(body.newEmail.trim())) {
      errors.push('A valid newEmail address is required.')
    }
    return errors
  },

  changePassword(body) {
    const errors = []
    if (!isNonEmptyString(body.currentPassword)) {
      errors.push('currentPassword is required.')
    }
    errors.push(...validatePasswordStrength(body.newPassword, 'newPassword'))
    return errors
  },
}
