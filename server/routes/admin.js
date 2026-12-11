// @route   GET /api/admin/rides
// @desc    Get all rides with filtering and pagination
// @access  Private (admin only)
router.get('/rides', auth, requireAdmin, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const status = req.query.status;
    const paymentStatus = req.query.paymentStatus;

    const filter = {};
    if (status) filter.status = status;
    if (paymentStatus) filter.paymentStatus = paymentStatus;

    const rides = await Ride.find(filter)
      .populate('passengerId', 'name email')
      .populate('driverId', 'userId')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    const total = await Ride.countDocuments(filter);

    res.json({
      success: true,
      data: {
        rides,
        totalPages: Math.ceil(total / limit),
        currentPage: page,
        total,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   PUT /api/admin/rides/:id/status
// @desc    Update ride status
// @access  Private (admin only)
router.put('/rides/:id/status', auth, requireAdmin, async (req, res) => {
  try {
    const { status } = req.body;

    if (!status) return res.status(400).json({ success: false, message: 'Status is required' });

    const ride = await Ride.findByIdAndUpdate(req.params.id, { status }, { new: true, runValidators: true });

    if (!ride) return res.status(404).json({ success: false, message: 'Ride not found' });

    res.json({ success: true, data: ride, message: 'Ride status updated' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/admin/payments
// @desc    Get all payments with filtering
// @access  Private (admin only)
router.get('/payments', auth, requireAdmin, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const status = req.query.status;

    const filter = {};
    if (status) filter.status = status;

    const payments = await Payment.find(filter)
      .populate('rideId', 'id status')
      .populate('passengerId', 'name')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    const total = await Payment.countDocuments(filter);

    res.json({
      success: true,
      data: {
        payments,
        totalPages: Math.ceil(total / limit),
        currentPage: page,
        total,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/admin/reports
// @desc    Get platform reports
// @access  Private (admin only)
router.get('/reports', auth, requireAdmin, async (req, res) => {
  try {
    const { period } = req.query;
    const now = new Date();
    const startOfDay = new Date(now.setHours(0, 0, 0, 0));
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - now.getDay());
    startOfWeek.setHours(0, 0, 0, 0);
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    let filter = {};
    if (period === 'day') filter.createdAt = { $gte: startOfDay };
    if (period === 'week') filter.createdAt = { $gte: startOfWeek };
    if (period === 'month') filter.createdAt = { $gte: startOfMonth };

    const totalRides = await Ride.countDocuments(filter);
    const completedRides = await Ride.countDocuments({ ...filter, status: 'completed' });
    const cancelledRides = await Ride.countDocuments({ ...filter, status: 'cancelled' });
    const totalRevenue = await Payment.aggregate([
      { $match: { ...filter, status: 'completed' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    const popularPickups = await Ride.aggregate([
      { $match: filter },
      { $group: { _id: '$pickupLocation', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 },
    ]);

    res.json({
      success: true,
      data: {
        totalRides: totalRides,
        completedRides,
        cancelledRides,
        totalRevenue: totalRevenue.length > 0 ? totalRevenue[0].total : 0,
        popularPickups,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
// @route   PUT /api/admin/users/:id/suspend
// @desc    Suspend a user account
// @access  Private (admin only)
router.put('/users/:id/suspend', auth, requireAdmin, async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true, runValidators: true });

    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    res.json({ success: true, data: user, message: 'User account suspended' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   PUT /api/admin/users/:id/activate
// @desc    Activate a user account
// @access  Private (admin only)
router.put('/users/:id/activate', auth, requireAdmin, async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, { isActive: true }, { new: true, runValidators: true });

    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    res.json({ success: true, data: user, message: 'User account activated' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/admin/drivers
// @desc    Get all drivers with status and verification info
// @access  Private (admin only)
router.get('/drivers', auth, requireAdmin, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const verificationStatus = req.query.verificationStatus;
    const isOnline = req.query.isOnline;

    const filter = {};
    if (verificationStatus) filter.verificationStatus = verificationStatus;
    if (isOnline !== undefined) filter.isOnline = isOnline === 'true';

    const drivers = await Driver.find(filter)
      .populate('userId', 'name email phone')
      .populate('vehicleId', 'brand model vehicleType')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    const total = await Driver.countDocuments(filter);

    res.json({
      success: true,
      data: {
        drivers,
        totalPages: Math.ceil(total / limit),
        currentPage: page,
        total,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   PUT /api/admin/drivers/:id/approve
// @desc    Approve a driver application
// @access  Private (admin only)
router.put('/drivers/:id/approve', auth, requireAdmin, async (req, res) => {
  try {
    const driver = await Driver.findByIdAndUpdate(req.params.id, { verificationStatus: 'approved' }, { new: true, runValidators: true });

    if (!driver) return res.status(404).json({ success: false, message: 'Driver not found' });

    res.json({ success: true, data: driver, message: 'Driver approved successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   PUT /api/admin/drivers/:id/reject
// @desc    Reject a driver application
// @access  Private (admin only)
router.put('/drivers/:id/reject', auth, requireAdmin, async (req, res) => {
  try {
    const driver = await Driver.findByIdAndUpdate(req.params.id, { verificationStatus: 'rejected' }, { new: true, runValidators: true });

    if (!driver) return res.status(404).json({ success: false, message: 'Driver not found' });

    res.json({ success: true, data: driver, message: 'Driver rejected successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});
const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Driver = require('../models/Driver');
const Ride = require('../models/Ride');
const Payment = require('../models/Payment');
const FareConfiguration = require('../models/FareConfiguration');
const auth = require('../middleware/auth');

// Helper to check admin role
const requireAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Not authorized as admin' });
  }
  next();
};

// @route   GET /api/admin/dashboard
// @desc    Get admin dashboard overview
// @access  Private (admin only)
router.get('/dashboard', auth, requireAdmin, async (req, res) => {
  try {
    const totalPassengers = await User.countDocuments({ role: 'passenger', isActive: true });
    const totalDrivers = await User.countDocuments({ role: 'driver' });
    const verifiedDrivers = await Driver.countDocuments({ verificationStatus: 'approved' });
    const pendingDriverApprovals = await Driver.countDocuments({ verificationStatus: 'pending' });
    const activeDrivers = await Driver.countDocuments({ isOnline: true });
    const totalRides = await Ride.countDocuments();
    const activeRides = await Ride.countDocuments({ status: 'ongoing' });
    const completedRides = await Ride.countDocuments({ status: 'completed' });
    const cancelledRides = await Ride.countDocuments({ status: 'cancelled' });
    const totalRevenue = await Payment.aggregate([
      { $match: { status: 'completed' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    res.json({
      success: true,
      data: {
        totalPassengers,
        totalDrivers,
        verifiedDrivers,
        pendingDriverApprovals,
        activeDrivers,
        totalRides,
        activeRides,
        completedRides,
        cancelledRides,
        totalRevenue: totalRevenue.length > 0 ? totalRevenue[0].total : 0,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/admin/users
// @desc    Get all users with pagination and filtering
// @access  Private (admin only)
router.get('/users', auth, requireAdmin, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const role = req.query.role;
    const isActive = req.query.isActive;

    const filter = {};
    if (role) filter.role = role;
    if (isActive !== undefined) filter.isActive = isActive === 'true';

    const users = await User.find(filter)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    const total = await User.countDocuments(filter);

    res.json({
      success: true,
      data: {
        users,
        totalPages: Math.ceil(total / limit),
        currentPage: page,
        total,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});
