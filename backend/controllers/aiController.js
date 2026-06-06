const { GoogleGenAI } = require('@google/genai');
const WorkoutDiet = require('../models/WorkoutDiet');
const Membership = require('../models/Membership');

const ai = new GoogleGenAI({ apiKey: process.env.OPENAI_API_KEY }); // Fallback to process.env.GEMINI_API_KEY if we want Gemini

// @desc    Generate 7-day Workout & Diet Plan
// @route   POST /api/ai/generate-plan
// @access  Private
exports.generatePlan = async (req, res) => {
  try {
    const userId = req.user.id;
    
    // Verify membership is active
    const membership = await Membership.findOne({ userId, status: 'active' });
    if (!membership) {
      return res.status(403).json({ success: false, message: 'Active membership required to generate plans.' });
    }

    const { goal, fitnessLevel, preferences } = req.body;

    const prompt = `You are an elite fitness trainer. Generate a 7-day workout and diet plan for a user with the following profile:
Goal: ${goal || 'General Fitness'}
Fitness Level: ${fitnessLevel || 'Beginner'}
Dietary Preferences: ${preferences || 'None'}

Return the plan STRICTLY as a JSON array of objects. Each object should represent a day ('Monday', 'Tuesday', etc.) and match this format:
[
  {
    "day": "Monday",
    "exercises": [
      { "name": "Push ups", "sets": 3, "reps": "10-15", "rest": "60s", "notes": "Keep core tight" }
    ],
    "dietMealPlan": {
      "breakfast": "Oatmeal with berries",
      "lunch": "Chicken breast with rice",
      "dinner": "Salmon with vegetables",
      "snacks": "Almonds",
      "calories": 2000,
      "protein": 150,
      "carbs": 200,
      "fats": 65
    }
  }
]
No markdown, just the raw JSON.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    
    const text = response.text().replace(/```json/g, '').replace(/```/g, '');
    let planData;
    try {
      planData = JSON.parse(text);
    } catch(err) {
       console.error("Error parsing AI response: ", text);
       return res.status(500).json({ success: false, message: 'Failed to generate plan. AI returned invalid format.' });
    }

    // Save to DB
    let workoutDiet = await WorkoutDiet.findOne({ userId });
    if (workoutDiet) {
      workoutDiet.dailySchedule = planData;
      await workoutDiet.save();
    } else {
      workoutDiet = await WorkoutDiet.create({
        userId,
        dailySchedule: planData
      });
    }

    res.status(200).json({ success: true, data: workoutDiet });
  } catch (error) {
    console.error('Plan generation error:', error);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};

// @desc    Support Chatbot
// @route   POST /api/ai/chat
// @access  Private
exports.chat = async (req, res) => {
  try {
    const { message, history } = req.body;

    const systemInstruction = 'You are a helpful elite fitness trainer and support bot for our gym. Provide concise, encouraging, and accurate fitness, diet, and gym-related advice.';
    
    const prompt = `${systemInstruction}\n\nUser: ${message}\nTrainer:`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    res.status(200).json({ success: true, reply: response.text() });
  } catch (error) {
    console.error('Chat error:', error);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};
