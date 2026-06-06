const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const connectDB = require('./config/db');

// Load env variables
dotenv.config();

// Connect to database
connectDB();

const app = express();

// Initialize Cron Jobs
require('./cron/reminders');

// Stripe Webhook MUST be placed before express.json()
app.use('/api/payment', require('./routes/paymentRoutes'));

// Middleware
app.use(express.json());
app.use(cors());

// Mount routers
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/ai', require('./routes/aiRoutes'));
app.use('/api/users', require('./routes/userRoutes'));
// TODO: app.use('/api/memberships', require('./routes/memberships'));

app.get('/', (req, res) => {
  res.send('Gym Management API is running...');
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, console.log(`Server running on port ${PORT}`));
