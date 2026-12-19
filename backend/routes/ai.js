
const express = require('express');
const axios = require('axios');

const Transaction = require('../models/Transaction');
const User = require('../models/User');
const auth = require('../middleware/auth');

const router = express.Router();

// Get AI financial insights
router.get('/insights', auth, async (req, res) => {
  try {
    console.log('AI Insights requested for user:', req.user.id);

    // Fetch user's transactions
    const transactions = await Transaction.find({
      user: req.user.id
    }).lean();

    // Fetch user's monthly budget
    const user = await User.findById(req.user.id)
      .select('monthlyBudget')
      .lean();

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    const userBudget = Number(user.monthlyBudget) || 15000;

    // Prepare transaction data for Flask
    const cleanTransactions = transactions.map((transaction) => ({
      type: transaction.type,
      amount: Number(transaction.amount) || 0,
      category: transaction.category || 'Other',
      date: transaction.date
        ? new Date(transaction.date).toISOString()
        : new Date().toISOString(),
      note: transaction.note || ''
    }));

    console.log('Transactions sent to AI:', cleanTransactions.length);
    console.log('User budget:', userBudget);

    // Connect to Python Flask AI service
    const aiResponse = await axios.post(
      'http://127.0.0.1:8000/analyze',
      {
        transactions: cleanTransactions,
        budget: userBudget
      },
      {
        timeout: 15000,
        headers: {
          'Content-Type': 'application/json'
        }
      }
    );

    console.log('AI analysis completed successfully');

    return res.status(200).json({
      success: true,
      ...aiResponse.data
    });

  } catch (error) {
    console.error('AI INSIGHTS ERROR:', error.message);

    if (error.response) {
      console.error(
        'AI SERVICE RESPONSE:',
        error.response.data
      );

      return res.status(502).json({
        success: false,
        error: 'The AI service returned an error.',
        details: error.response.data
      });
    }

    if (error.code === 'ECONNREFUSED') {
      return res.status(503).json({
        success: false,
        error: 'AI service is not running. Start the Flask server on port 8000.'
      });
    }

    if (error.code === 'ECONNABORTED') {
      return res.status(504).json({
        success: false,
        error: 'AI service request timed out. Please try again.'
      });
    }

    return res.status(500).json({
      success: false,
      error: error.message || 'Unable to generate AI insights.'
    });
  }
});

module.exports = router;
