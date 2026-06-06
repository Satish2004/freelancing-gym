const Membership = require('../models/Membership');
const WorkoutDiet = require('../models/WorkoutDiet');

// @desc    Get user dashboard data
// @route   GET /api/users/dashboard
// @access  Private
exports.getDashboardData = async (req, res) => {
  try {
    const membership = await Membership.findOne({ userId: req.user.id });
    const workoutDiet = await WorkoutDiet.findOne({ userId: req.user.id });

    res.status(200).json({
      success: true,
      data: {
        membership,
        workoutDiet
      }
    });
  } catch (error) {
    console.error('Error fetching dashboard data:', error);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};
