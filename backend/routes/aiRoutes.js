const express = require('express');
const { generatePlan, chat } = require('../controllers/aiController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/generate-plan', protect, generatePlan);
router.post('/chat', protect, chat);

module.exports = router;
