const express = require('express');
const router = express.Router();
const Course = require('../models/Course');
const User = require('../models/User');

// list courses page
router.get('/', async (req, res) => {
  const courses = await Course.find({});
  res.render('courses', { courses });
});

// register for a course
router.post('/register/:id', async (req, res) => {
  if (!req.session.user) {
    req.flash('error_msg', 'Login to register for courses');
    return res.redirect('/auth/login');
  }
  try {
    const courseId = req.params.id;
    const userId = req.session.user._id;
    const user = await User.findById(userId);
    if (!user) return res.redirect('/auth/login');

    if (user.registeredCourses.includes(courseId)) {
      req.flash('error_msg', 'Already registered');
      return res.redirect('/courses');
    }

    user.registeredCourses.push(courseId);
    await user.save();
    req.flash('success_msg', 'Course registered successfully');
    res.redirect('/dashboard');
  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Registration failed');
    res.redirect('/courses');
  }
});

module.exports = router;
