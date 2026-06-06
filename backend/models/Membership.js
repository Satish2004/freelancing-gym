const mongoose = require('mongoose');

const membershipSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  planName: {
    type: String,
    required: [true, 'Please add a plan name'],
    enum: ['Basic', 'Gold', 'Platinum']
  },
  price: {
    type: Number,
    required: [true, 'Please add a price']
  },
  status: {
    type: String,
    enum: ['active', 'expired', 'pending', 'canceled'],
    default: 'pending'
  },
  startDate: {
    type: Date
  },
  endDate: {
    type: Date
  },
  stripeCustomerId: {
    type: String
  },
  stripeSubscriptionId: {
    type: String
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Membership', membershipSchema);
