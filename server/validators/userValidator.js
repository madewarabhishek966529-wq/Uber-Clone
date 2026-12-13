const { body, validationResult } = require('express-validator');

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      errors: errors.array(),
    });
  }
  next();
};

const registerValidator = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').trim().isEmail().withMessage('Valid email is required').normalizeEmail(),
  body('phone')
    .trim()
    .notEmpty()
    .withMessage('Phone number is required')
    .matches(/^[6-9]\d{9}$/)
    .withMessage('Please fill a valid 10-digit Indian phone number'),
  body('password').trim().isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('role').optional().isIn(['passenger', 'driver', 'admin']).withMessage('Invalid role'),
  validate,
];

const loginValidator = [
  body('email').trim().isEmail().withMessage('Valid email is required').normalizeEmail(),
  body('password').exists().withMessage('Password is required'),
  validate,
];

const passengerProfileUpdateValidator = [
  body('phone')
    .optional()
    .trim()
    .matches(/^[6-9]\d{9}$/)
    .withMessage('Please fill a valid 10-digit Indian phone number'),
  body('name').optional().trim().notEmpty().withMessage('Name cannot be empty'),
  validate,
];

const driverRegistrationValidator = [
  body('fullName').trim().notEmpty().withMessage('Full name is required'),
  body('email').trim().isEmail().withMessage('Valid email is required').normalizeEmail(),
  body('phone')
    .trim()
    .notEmpty()
    .withMessage('Phone number is required')
    .matches(/^[6-9]\d{9}$/)
    .withMessage('Please fill a valid 10-digit Indian phone number'),
  body('licenceNumber').trim().notEmpty().withMessage('Driving licence number is required'),
  body('licenceImage').optional().trim(),
  body('vehicleId').notEmpty().withMessage('Vehicle ID is required'),
  body('vehicleType').isIn(['bike', 'autorickshaw', 'minicar', 'sedan', 'suv']).withMessage('Invalid vehicle type'),
  body('brand').trim().notEmpty().withMessage('Brand is required'),
  body('model').trim().notEmpty().withMessage('Model is required'),
  body('registrationNumber').trim().notEmpty().withMessage('Registration number is required'),
  validate,
];

module.exports = {
  registerValidator,
  loginValidator,
  passengerProfileUpdateValidator,
  driverRegistrationValidator,
};
