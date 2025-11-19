const express = require('express');
const router = express.Router();
const Course = require('../models/Course');
const User = require('../models/User');

// Redirect root URL → login page
router.get('/', (req, res) => {
  res.redirect('/auth/login');
});

// Dashboard (requires login)
router.get('/dashboard', async (req, res) => {
  if (!req.session.user) {
    req.flash('error_msg', 'Please log in first');
    return res.redirect('/auth/login');
  }

  try {
    const user = await User.findById(req.session.user._id)
                           .populate('registeredCourses')
                           .exec();

    res.render('dashboard', { user });
  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Error loading dashboard');
    res.redirect('/auth/login');
  }
});

module.exports = router;
