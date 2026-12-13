const express = require('express');
const router = express.Router();
const { passengerProfileUpdateValidator } = require('../validators/userValidator');
const User = require('../models/User');
const Ride = require('../models/Ride');
const auth = require('../middleware/auth').protect;

// @route   GET /api/passengers/profile
// @desc    Get passenger profile
// @access  Private
router.get('/profile', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }
    res.json({
      success: true,
      data: user,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

// @route   PUT /api/passengers/profile
// @desc    Update passenger profile
// @access  Private
router.put(
  '/profile',
  passengerProfileUpdateValidator,
  auth,
  async (req, res) => {
    try {
      const { phone, name } = req.body;
      const updatedUser = await User.findByIdAndUpdate(
        req.user.id,
        { ...(phone && { phone }), ...(name && { name }) },
        { new: true, runValidators: true }
      ).select('-password');

      res.json({
        success: true,
        data: updatedUser,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Server error',
      });
    }
  }
);

// @route   GET /api/passengers/rides
// @desc    Get passenger ride history
// @access  Private
router.get('/rides', auth, async (req, res) => {
  try {
    const rides = await Ride.find({ passengerId: req.user.id })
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