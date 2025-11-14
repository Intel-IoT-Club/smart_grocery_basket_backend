const Joi = require('joi');

/**
 * Validates registration data
 * @param {Object} data - Registration data
 * @returns {Object} - Validation result
 */
const validateRegistration = (data) => {
  const schema = Joi.object({
    firstName: Joi.string().min(2).max(50).required(),
    lastName: Joi.string().min(2).max(50).required(),
    email: Joi.string().email().required(),
    phone: Joi.string().pattern(/^\+?[\d\s\-\(\)]+$/).optional().allow(''),
    password: Joi.string().min(8).required(),
    confirmPassword: Joi.string().valid(Joi.ref('password')).required(),
  });

  const { error } = schema.validate(data, { abortEarly: false });
  return {
    isValid: !error,
    errors: error ? error.details.map(detail => ({
      field: detail.path.join('.'),
      message: detail.message
    })) : []
  };
};

/**
 * Validates login data
 * @param {string} email - User email
 * @param {string} password - User password
 * @returns {Object} - Validation result
 */
const validateLogin = (email, password) => {
  const schema = Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().min(1).required(),
  });

  const { error } = schema.validate({ email, password }, { abortEarly: false });
  return {
    isValid: !error,
    errors: error ? error.details.map(detail => ({
      field: detail.path.join('.'),
      message: detail.message
    })) : []
  };
};

/**
 * Sanitizes input string
 * @param {string} input - Input string
 * @returns {string} - Sanitized string
 */
const sanitizeInput = (input) => {
  if (typeof input !== 'string') return '';
  return input.trim().replace(/[<>]/g, '');
};

module.exports = {
  validateRegistration,
  validateLogin,
  sanitizeInput,
};
