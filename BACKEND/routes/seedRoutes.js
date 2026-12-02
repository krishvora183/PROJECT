const express = require('express');
const router = express.Router();
const { protect, admin } = require('../middleware/authMiddleware');
const seedMockData = require('../utils/seedMockData');

// @desc    Seed mock products, demo customer, orders, services, and complaints
// @route   POST /api/seed
// @access  Private/Admin
router.post('/', protect, admin, async (req, res) => {
  try {
    const result = await seedMockData({ reset: false });
    res.json({
      message: 'Mock data seeded successfully',
      ...result,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
