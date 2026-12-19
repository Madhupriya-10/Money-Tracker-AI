const express = require('express');
const User = require('../models/User');
const auth = require('../middleware/auth');

const router = express.Router();

// Get user budget settings
router.get('/budget', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('monthlyBudget');
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json({ monthlyBudget: user.monthlyBudget });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Update user budget
router.put('/budget', auth, async (req, res) => {
  try {
    const { monthlyBudget } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { monthlyBudget: Number(monthlyBudget) || 0 },
      { new: true }
    ).select('monthlyBudget');
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json({ monthlyBudget: user.monthlyBudget });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Get user profile
router.get('/profile', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('name email monthlyBudget');
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json({ name: user.name, email: user.email, monthlyBudget: user.monthlyBudget });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

module.exports = router;
