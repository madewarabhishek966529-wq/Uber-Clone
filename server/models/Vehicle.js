const mongoose = require('mongoose');

const vehicleSchema = new mongoose.Schema(
  {
    driverId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Driver',
      required: true,
    },
    vehicleType: {
      type: String,
      enum: ['bike', 'autorickshaw', 'minicar', 'sedan', 'suv'],
      required: true,
    },
    brand: {
      type: String,
      required: true,
      trim: true,
    },
    model: {
      type: String,
      required: true,
      trim: true,
    },
    registrationNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    capacity: {
      type: Number,
      required: true,
      min: [1, 'Capacity must be at least 1'],
      max: [6, 'Capacity cannot be more than 6'],
    },
    vehicleImage: {
      type: String, // Cloudinary URL
      default: null,
    },
    color: {
      type: String,
      trim: true,
    },
    fuelType: {
      type: String,
      enum: ['petrol', 'diesel', 'electric', 'cng'],
      default: 'petrol',
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Vehicle', vehicleSchema);