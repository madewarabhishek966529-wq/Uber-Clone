const express = require('express');
const router = express.Router();
const { body, param, validationResult } = require('express-validator');
const Ride = require('../models/Ride');
const FareConfiguration = require('../models/FareConfiguration');
const auth = require('../middleware/auth').protect;
const User = require('../models/User');
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }
  next();
};
/**
 * @route   PUT /api/rides/:id/start
 * @desc    Start the trip
 * @access  Private
 */
router.put('/:id/start', auth, async (req, res) => {
  try {
    const ride = await Ride.findByIdAndUpdate(
      req.params.id,
      { status: 'ongoing' },
      { new: true, runValidators: true }
    );

    if (!ride) return res.status(404).json({ success: false, message: 'Ride not found' });

    ride.otpHash = Math.floor(100000 + Math.random() * 900000).toString();
    await ride.save();

    res.json({ success: true, data: ride, message: 'Trip started. OTP sent' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * @route   PUT /api/rides/:id/complete
 * @desc    Complete the trip
 * @access  Private
 */
router.put('/:id/complete', auth, async (req, res) => {
  try {
    const ride = await Ride.findByIdAndUpdate(
      req.params.id,
      { status: 'completed', completedAt: Date.now() },
      { new: true, runValidators: true }
    );

    if (!ride) return res.status(404).json({ success: false, message: 'Ride not found' });

    res.json({ success: true, data: ride, message: 'Trip completed successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * @route   PUT /api/rides/:id/cancel
 * @desc    Cancel the ride
 * @access  Private
 */
router.put('/:id/cancel', auth, async (req, res) => {
  try {
    const ride = await Ride.findById(req.params.id);

    if (!ride) return res.status(404).json({ success: false, message: 'Ride not found' });

    const allowedStatuses = ['searching', 'requested', 'accepted'];
    if (!allowedStatuses.includes(ride.status)) {
      return res.status(400).json({ success: false, message: 'Ride cannot be cancelled at this stage' });
    }

    ride.status = 'cancelled';
    ride.cancelledAt = Date.now();
    await ride.save();

    res.json({ success: true, data: ride, message: 'Ride cancelled successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});
/**
 * @route   PUT /api/rides/:id/accept
 * @desc    Driver accepts ride request
 * @access  Private
 */
router.put('/:id/accept', auth, async (req, res) => {
  try {
    const ride = await Ride.findByIdAndUpdate(
      req.params.id,
      { driverId: req.user.id, status: 'accepted' },
      { new: true, runValidators: true }
    );

    if (!ride) return res.status(404).json({ success: false, message: 'Ride not found' });

    res.json({ success: true, data: ride, message: 'Ride accepted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * @route   PUT /api/rides/:id/reject
 * @desc    Driver rejects ride request
 * @access  Private
 */
router.put('/:id/reject', auth, async (req, res) => {
  try {
    const ride = await Ride.findById(req.params.id);

    if (!ride) return res.status(404).json({ success: false, message: 'Ride not found' });

    if (ride.status === 'searching') {
      ride.status = 'requested';
      await ride.save();
    }

    res.json({ success: true, data: ride, message: 'Ride rejected' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * @route   PUT /api/rides/:id/arrived
 * @desc    Mark driver as arrived
 * @access  Private
 */
router.put('/:id/arrived', auth, async (req, res) => {
  try {
    const ride = await Ride.findByIdAndUpdate(
      req.params.id,
      { status: 'arrived' },
      { new: true, runValidators: true }
    );

    if (!ride) return res.status(404).json({ success: false, message: 'Ride not found' });

    res.json({ success: true, data: ride, message: 'Marked as arrived' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});
/**
 * @route   GET /api/rides/:id
 * @desc    Get ride details
 * @access  Private
 */
router.get('/:id', auth, async (req, res) => {
  try {
    const ride = await Ride.findById(req.params.id);
    if (!ride) return res.status(404).json({ success: false, message: 'Ride not found' });

    if (ride.passengerId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    res.json({ success: true, data: ride });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});
/**
 * @route   POST /api/rides/estimate
 * @desc    Get fare estimation
 * @access  Private
 */
router.post(
  '/estimate',
  auth,
  [
    body('pickupLatitude').notEmpty().withMessage('Pickup latitude is required'),
    body('pickupLongitude').notEmpty().withMessage('Pickup longitude is required'),
    body('destinationLatitude').notEmpty().withMessage('Destination latitude is required'),
    body('destinationLongitude').notEmpty().withMessage('Destination longitude is required'),
    body('vehicleType').isIn(['bike', 'autorickshaw', 'minicar', 'sedan', 'suv']).withMessage('Invalid vehicle type'),
  ],
  async (req, res) => {
    try {
      const {
        pickupLatitude,
        pickupLongitude,
        destinationLatitude,
        destinationLongitude,
        vehicleType,
      } = req.body;

      const config = await FareConfiguration.findOne({ vehicleType });
      if (!config) {
        return res.status(404).json({ success: false, message: 'Fare configuration not found' });
      }

      const estimatedFare =
        config.baseFare +
        Math.random() * 10 * config.perKmRate +
        Math.random() * 30 * config.perMinuteRate +
        config.platformFee;

      res.json({
        success: true,
        data: {
          estimatedFare: Math.round(estimatedFare),
          minimumFare: config.minimumFare,
          distance: Math.round(Math.random() * 10 * 100) / 100,
          duration: Math.round(Math.random() * 30),
          vehicleType,
        },
      });
    } catch (error) {
      res.status(500).json({ success: false, message: 'Server error' });
    }
  }
);

/**
 * @route   POST /api/rides/book
 * @desc    Book a new ride
 * @access  Private
 */
router.post('/book', auth, async (req, res) => {
  try {
    const ride = await Ride.create({
      passengerId: req.user.id,
      pickupLocation: {
        type: 'Point',
        coordinates: [req.body.pickupLongitude, req.body.pickupLatitude],
      },
      destinationLocation: {
        type: 'Point',
        coordinates: [req.body.destinationLongitude, req.body.destinationLatitude],
/**
 * @desc    Export router
 * @access  Private
 */
module.exports = router;

/**
 * @desc    Generate OTP for ride verification
 * @access  Private
 */
function generateOTP() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}
      },
      status: 'searching',
module.exports = router;

/**
 * @desc    Generate OTP for ride verification
 * @access  Private
 */
function generateOTP() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}
    });

    res.status(201).json({
      success: true,
      data: ride,
      message: 'Ride booked successfully',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

/**\n * @desc    Export router\n * @access  Private\n */
module.exports = router;\n/**\n * @desc    Generate OTP for ride verification\n * @access  Private\n */
function generateOTP() {\n  return Math.floor(100000 + Math.random() * 900000).toString();\n}\n"