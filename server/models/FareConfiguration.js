const mongoose = require('mongoose');

const fareConfigurationSchema = new mongoose.Schema(
  {
    vehicleType: {
      type: String,
      enum: ['bike', 'autorickshaw', 'minicar', 'sedan', 'suv'],
      required: true,
    },
    baseFare: {
      type: Number,
      required: true,
      min: [0, 'Base fare cannot be negative'],
    },
    perKmRate: {
      type: Number,
      required: true,
      min: [0, 'Per km rate cannot be negative'],
    },
    perMinuteRate: {
      type: Number,
      required: true,
      min: [0, 'Per minute rate cannot be negative'],
    },
    platformFee: {
      type: Number,
      required: true,
      min: [0, 'Platform fee cannot be negative'],
    },
    minimumFare: {
      type: Number,
      required: true,
      min: [0, 'Minimum fare cannot be negative'],
    },
    commissionPercentage: {
      type: Number,
      required: true,
      min: [0, 'Commission percentage cannot be negative'],
      max: [100, 'Commission percentage cannot be more than 100'],
    },
    peakHourMultiplier: {
      type: Number,
      default: 1,
      min: [1, 'Peak hour multiplier must be at least 1'],
    },
    waitingChargePerMinute: {
      type: Number,
      default: 0,
      min: [0, 'Waiting charge cannot be negative'],
    },
  },
  {
    timestamps: true,
  }
);

// Ensure only one configuration per vehicle type
fareConfigurationSchema.index({ vehicleType: 1 }, { unique: true });

module.exports = mongoose.model('FareConfiguration', fareConfigurationSchema);