require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const helmet = require('helmet');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const http = require('http');
const { Server } = require('socket.io');
const authRoutes = require('./routes/auth');
const passengerRoutes = require('./routes/passenger');
const driverRoutes = require('./routes/driver');
const rideRoutes = require('./routes/ride');
const adminRoutes = require('./routes/admin');
const errorHandler = require('./middleware/error');
const Driver = require('./models/Driver');
const FareConfiguration = require('./models/FareConfiguration');

const app = express();
const server = http.createServer(app);
const clientOrigin = process.env.CLIENT_URL || 'http://localhost:5173';

const io = new Server(server, {
  cors: {
    origin: clientOrigin,
    methods: ['GET', 'POST'],
  },
});

app.set('io', io);

app.use(helmet());
app.use(cors({ origin: clientOrigin }));
app.use(express.json());

const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 900000,
  max: parseInt(process.env.RATE_LIMIT_MAX) || 100,
});
app.use('/api/', limiter);

app.use('/api/auth', authRoutes);
app.use('/api/passengers', passengerRoutes);
app.use('/api/drivers', driverRoutes);
app.use('/api/rides', rideRoutes);
app.use('/api/admin', adminRoutes);

io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);

  socket.on('update-location', async (payload = {}) => {
    const { driverId, latitude, longitude } = payload;
    if (!driverId || latitude == null || longitude == null) return;

    try {
      await Driver.findByIdAndUpdate(driverId, {
        currentLocation: {
          type: 'Point',
          coordinates: [longitude, latitude],
        },
        isOnline: true,
      });

      io.emit('driver-location-update', { driverId, latitude, longitude });
    } catch (error) {
      console.error('Failed to update driver location:', error.message);
    }
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    message: 'Server is running',
    mongo: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
  });
});

app.use(errorHandler);

app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

const PORT = process.env.PORT || 5000;

const DEFAULT_FARES = [
  { vehicleType: 'bike', baseFare: 25, perKmRate: 8, perMinuteRate: 1, platformFee: 5, minimumFare: 30, commissionPercentage: 15 },
  { vehicleType: 'autorickshaw', baseFare: 35, perKmRate: 12, perMinuteRate: 1.5, platformFee: 6, minimumFare: 40, commissionPercentage: 15 },
  { vehicleType: 'minicar', baseFare: 50, perKmRate: 14, perMinuteRate: 2, platformFee: 8, minimumFare: 60, commissionPercentage: 18 },
  { vehicleType: 'sedan', baseFare: 70, perKmRate: 16, perMinuteRate: 2.5, platformFee: 10, minimumFare: 80, commissionPercentage: 18 },
  { vehicleType: 'suv', baseFare: 90, perKmRate: 20, perMinuteRate: 3, platformFee: 12, minimumFare: 100, commissionPercentage: 20 },
];

async function seedFareConfigurations() {
  for (const fare of DEFAULT_FARES) {
    await FareConfiguration.updateOne(
      { vehicleType: fare.vehicleType },
      { $setOnInsert: fare },
      { upsert: true }
    );
  }
}

async function connectDatabase() {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/uber-clone';

  try {
    await mongoose.connect(uri);
    console.log('MongoDB connected');
  } catch (err) {
    console.warn('Local MongoDB unavailable, starting in-memory database...');
    const { MongoMemoryServer } = require('mongodb-memory-server');
    const mongod = await MongoMemoryServer.create();
    await mongoose.connect(mongod.getUri());
    console.log('In-memory MongoDB connected');
  }

  await seedFareConfigurations();
}

connectDatabase()
  .then(() => {
    server.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Failed to start server:', err);
    process.exit(1);
  });
