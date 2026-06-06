const mongoose = require('mongoose');

const workoutDietSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  dailySchedule: [
    {
      day: {
        type: String,
        required: true,
        enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
      },
      exercises: [
        {
          name: { type: String, required: true },
          sets: { type: Number, required: true },
          reps: { type: String, required: true },
          rest: { type: String, required: true },
          notes: { type: String }
        }
      ],
      dietMealPlan: {
        breakfast: { type: String, required: true },
        lunch: { type: String, required: true },
        dinner: { type: String, required: true },
        snacks: { type: String, required: true },
        calories: { type: Number },
        protein: { type: Number },
        carbs: { type: Number },
        fats: { type: Number }
      }
    }
  ]
}, {
  timestamps: true
});

module.exports = mongoose.model('WorkoutDiet', workoutDietSchema);
