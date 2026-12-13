const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const Ride = require('../models/Ride');
const FareConfiguration = require('../models/FareConfiguration');
const auth = require('../middleware/auth').protect;

const DEFAULT_FARES = {
  bike: { baseFare: 25, perKmRate: 8, perMinuteRate: 1, platformFee: 5, minimumFare: 30 },
  autorickshaw: { baseFare: 35, perKmRate: 12, perMinuteRate: 1.5, platformFee: 6, minimumFare: 40 },
  minicar: { baseFare: 50, perKmRate: 14, perMinuteRate: 2, platformFee: 8, minimumFare: 60 },
  sedan: { baseFare: 70, perKmRate: 16, perMinuteRate: 2.5, platformFee: 10, minimumFare: 80 },
  suv: { baseFare: 90, perKmRate: 20, perMinuteRate: 3, platformFee: 12, minimumFare: 100 },
};

function haversineKm(lat1, lon1, lat2, lon2) {
  const toRad = (v) => (v * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function generateOTP() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

function canAccessRide(ride, user) {
  const userId = user._id.toString();
  const passengerMatch = ride.passengerId?.toString() === userId;
  const driverMatch = ride.driverId?.toString() === userId;
  return passengerMatch || driverMatch || user.role === 'admin';
}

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
    body('vehicleType')
      .isIn(['bike', 'autorickshaw', 'minicar', 'sedan', 'suv'])
      .withMessage('Invalid vehicle type'),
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

      const config =
        (await FareConfiguration.findOne({ vehicleType })) || DEFAULT_FARES[vehicleType];

      if (!config) {
        return res.status(404).json({ success: false, message: 'Fare configuration not found' });
      }

      const distance = haversineKm(
        Number(pickupLatitude),
        Number(pickupLongitude),
        Number(destinationLatitude),
        Number(destinationLongitude)
      );
      const duration = Math.max(5, Math.round((distance / 25) * 60));
      const estimatedFare = Math.max(
        config.minimumFare,
        Math.round(
          config.baseFare +
            distance * config.perKmRate +
            duration * config.perMinuteRate +
            config.platformFee
        )
      );

      res.json({
        success: true,
        data: {
          estimatedFare,
          minimumFare: config.minimumFare,
          distance: Math.round(distance * 100) / 100,
          duration,
          vehicleType,
        },
      });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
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
    const {
      pickupLatitude,
      pickupLongitude,
      destinationLatitude,
      destinationLongitude,
      vehicleType,
      estimatedFare,
      distance,
      duration,
    } = req.body;

    if (
      pickupLatitude == null ||
      pickupLongitude == null ||
      destinationLatitude == null ||
      destinationLongitude == null
    ) {
      return res.status(400).json({ success: false, message: 'Pickup and destination are required' });
    }

    const ride = await Ride.create({
      passengerId: req.user.id,
      pickupLocation: {
        type: 'Point',
        coordinates: [Number(pickupLongitude), Number(pickupLatitude)],
      },
      destinationLocation: {
        type: 'Point',
        coordinates: [Number(destinationLongitude), Number(destinationLatitude)],
      },
      vehicleType: vehicleType || 'sedan',
      estimatedFare: estimatedFare || 0,
      distance: distance || 0,
      duration: duration || 0,
      status: 'searching',
    });

    const io = req.app.get('io');
    if (io) {
      io.emit('ride-requested', { rideId: ride._id });
    }

    res.status(201).json({
      success: true,
      data: ride,
      message: 'Ride booked successfully',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * @route   PUT /api/rides/:id/start
 */
router.put('/:id/start', auth, async (req, res) => {
  try {
    const ride = await Ride.findById(req.params.id);
    if (!ride) return res.status(404).json({ success: false, message: 'Ride not found' });

    ride.status = 'ongoing';
    ride.startedAt = Date.now();
    ride.otpHash = generateOTP();
    await ride.save();

    res.json({ success: true, data: ride, message: 'Trip started. OTP sent' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * @route   PUT /api/rides/:id/complete
 */
router.put('/:id/complete', auth, async (req, res) => {
  try {
    const ride = await Ride.findByIdAndUpdate(
      req.params.id,
      { status: 'completed', completedAt: Date.now(), finalFare: req.body.finalFare },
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
    ride.cancellationReason = req.body.reason;
    await ride.save();

    res.json({ success: true, data: ride, message: 'Ride cancelled successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * @route   PUT /api/rides/:id/accept
 */
router.put('/:id/accept', auth, async (req, res) => {
  try {
    const ride = await Ride.findByIdAndUpdate(
      req.params.id,
      { driverId: req.user.id, status: 'accepted' },
      { new: true, runValidators: true }
    );

    if (!ride) return res.status(404).json({ success: false, message: 'Ride not found' });

    const io = req.app.get('io');
    if (io) {
      io.emit('ride-accepted', { rideId: ride._id, driverId: req.user.id });
    }

    res.json({ success: true, data: ride, message: 'Ride accepted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * @route   PUT /api/rides/:id/reject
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
 */
router.get('/:id', auth, async (req, res) => {
  try {
    const ride = await Ride.findById(req.params.id);
    if (!ride) return res.status(404).json({ success: false, message: 'Ride not found' });

    if (!canAccessRide(ride, req.user)) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    res.json({ success: true, data: ride });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
