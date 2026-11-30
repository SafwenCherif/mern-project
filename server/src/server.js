const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const eventRoutes = require('./routes/eventRoutes');
const workshopRoutes = require('./routes/workshopRoutes');
const reviewRoutes = require('./routes/reviewRoutes');
const userRoutes = require('./routes/userRoutes');

dotenv.config(); // load .env BEFORE using process.env

const app = express();
const PORT = process.env.PORT || 5000;

// 1. CORS must be registered BEFORE the routes (Session 7)
app.use(cors({ origin: [process.env.CLIENT_URL, 'http://localhost:5173'] }));
app.use(express.json());

app.get('/', (req, res) => {
  res.json({ message: 'ClubHub API is running' });
});

app.use('/api/auth', authRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/workshops', workshopRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/users', userRoutes);

// Connect to Atlas first, then start listening
(async () => {
  try {
    await connectDB(process.env.MONGODB_URI);
    app.listen(PORT, () => {
      console.log(`ClubHub server running on port ${PORT}`);
    });
  } catch (err) {
    console.error('Critical server startup error:', err.message);
    process.exit(1);
  }
})();
