const express = require('express');
const router = express.Router();
const User = require('../models/User');
const authMiddleware = require('../middleware/auth');

// Optional auth middleware (doesn't fail if token missing)
const optionalAuth = (req, res, next) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');
  if (!token) {
    return next();
  }
  try {
    const jwt = require('jsonwebtoken');
    const jwtSecret = process.env.JWT_SECRET || 'change_this_secret';
    const decoded = jwt.verify(token, jwtSecret);
    req.user = decoded;
  } catch (err) {
    // Ignore invalid token in optional auth
  }
  next();
};

// Search users by keyword (name, title, school, skills)
router.get('/search', async (req, res) => {
  try {
    const query = req.query.q || '';
    if (!query.trim()) {
      return res.json({ users: [] });
    }

    const regex = new RegExp(query, 'i');
    const users = await User.find({
      $or: [
        { name: regex },
        { title: regex },
        { school: regex },
        { skills: regex },
      ],
    })
      .select('name avatar title school location skills connections')
      .limit(10);

    res.json({ users });
  } catch (err) {
    console.error('Search users error:', err);
    res.status(500).json({ message: 'Server error searching users' });
  }
});

// Get user profile by ID
router.get('/:id', optionalAuth, async (req, res) => {
  try {
    const userId = req.params.id;
    const user = await User.findById(userId).select('-password -resetOTP -resetOTPExpires -resetToken -resetTokenExpires');
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Increment profile view counter if viewer is not the profile owner
    const viewerId = req.user?.id;
    if (viewerId && viewerId !== userId) {
      user.profileViews = (user.profileViews || 0) + 1;
      await user.save();
    }

    res.json({ user });
  } catch (err) {
    console.error('Get user by ID error:', err);
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ message: 'User not found' });
    }
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
