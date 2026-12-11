const mongoose = require('mongoose');

const rideSchema = new mongoose.Schema(
  {
    passengerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    driverId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Driver',
      required: function () {
        return this.status !== 'searching' && this.status !== 'requested';
      },
    },
    pickupLocation: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point',
      },
      coordinates: {
        type: [Number], // [longitude, latitude]
        required: true,
      },
    },
    destinationLocation: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point',
      },
      coordinates: {
        type: [Number], // [longitude, latitude]
        required: true,
      },
    },
    vehicleType: {
      type: String,
      enum: ['bike', 'autorickshaw', 'minicar', 'sedan', 'suv'],
      required: true,
    },
    distance: {
      type: Number, // in kilometers
      default: 0,
    },
    duration: {
      type: Number, // in minutes
      default: 0,
    },
    estimatedFare: {
      type: Number,
      required: true,
      min: [0, 'Estimated fare cannot be negative'],
    },
    finalFare: {
      type: Number,
      min: [0, 'Final fare cannot be negative'],
      default: 0,
    },
    status: {
      type: String,
      enum: [
        'searching',
        'requested',
        'accepted',
        'driver_arriving',
        'arrived',
        'ongoing',
        'completed',
        'cancelled',
      ],
      default: 'searching',
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'paid', 'failed', 'refunded'],
      default: 'pending',
    },
    otpHash: {
      type: String,
      select: false,
    },
    startedAt: {
      type: Date,
    },
    completedAt: {
      type: Date,
    },
    cancelledAt: {
      type: Date,
    },
    cancellationReason: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

// Index for geospatial queries
rideSchema.index({ pickupLocation: '2dsphere' });

// Method to check if ride can be cancelled
rideSchema.methods.canBeCancelled = function () {
  const allowedStatuses = ['searching', 'requested', 'accepted'];
  return allowedStatuses.includes(this.status);
};

// Method to get status display name
rideSchema.methods.getStatusDisplay = function () {
  const statuses = {
    searching: 'Searching for driver',
    requested: 'Ride requested',
    accepted: 'Driver accepted',
    driver_arriving: 'Driver arriving',
    arrived: 'Driver arrived',
    ongoing: 'Ride in progress',
    completed: 'Completed',
    cancelled: 'Cancelled',
  };
  return statuses[this.status] || this.status;
};

module.exports = mongoose.model('Ride', rideSchema);