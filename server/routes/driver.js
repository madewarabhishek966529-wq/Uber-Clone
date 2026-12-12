const express = require('express');
const router = express.Router();
const Ride = require('../models/Ride');
const Driver = require('../models/Driver');
const auth = require('../middleware/auth').protect;

// @route   GET /api/drivers/profile
// @desc    Get driver profile
// @access  Private
router.get('/profile', auth, async (req, res) => {
  try {
    const driver = await Driver.findOne({ userId: req.user.id })
      .populate('vehicleId')
      .select('-userId');

    if (!driver) {
      return res.status(404).json({
        success: false,
        message: 'Driver profile not found',
      });
    }

    res.json({
      success: true,
      data: driver,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

// @route   PUT /api/drivers/availability
// @desc    Update driver availability
// @access  Private
router.put(
  '/availability',
  auth,
  async (req, res) => {
    try {
      const { isAvailable } = req.body;

      const driver = await Driver.findOneAndUpdate(
        { userId: req.user.id },
        { isAvailable },
        { new: true, runValidators: true }
      );

      res.json({
        success: true,
        data: driver,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Server error',
      });
    }
  }
);

// @route   PUT /api/drivers/location
// @desc    Update driver location
// @access  Private
router.put('/location', auth, async (req, res) => {
  try {
    const { latitude, longitude } = req.body;

    const driver = await Driver.findOneAndUpdate(
      { userId: req.user.id },
      {
        currentLocation: {
          type: 'Point',
          coordinates: [longitude, latitude],
        },
        isOnline: true,
      },
      { new: true, runValidators: true }
    );

    res.json({
      success: true,
      data: driver,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

// @route   GET /api/drivers/earnings
// @desc    Get driver earnings
// @access  Private
router.get('/earnings', auth, async (req, res) => {
  try {
    const driver = await Driver.findOne({ userId: req.user.id });

    if (!driver) {
      return res.status(404).json({
        success: false,
        message: 'Driver profile not found',
      });
    }

    res.json({
      success: true,
      data: {
        dailyEarnings: driver.totalEarnings || 0,
        totalRides: 0, // Would need to calculate from rides
        averageRating: driver.rating || 0,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

// @route   GET /api/drivers/rides
// @desc    Get driver's current/active rides
// @access  Private
router.get('/rides', auth, async (req, res) => {
  try {
    const rides = await Ride.find({ driverId: req.user.id || null })
      .where('status')
      .in(['accepted', 'driver_arriving', 'arrived', 'ongoing', 'completed'])
      .sort({ createdAt: -1 })
      .limit(10);

    res.json({
      success: true,
      count: rides.length,
      data: rides,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

module.exports = router;