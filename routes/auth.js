const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const { body, validationResult } = require('express-validator');

const User = require('../models/User');

// register page
router.get('/register', (req, res) => {
  res.render('register');
});

// register handler
router.post('/register',
  // basic validation
  body('email').isEmail().withMessage('Enter a valid email'),
  body('fullName').notEmpty().withMessage('Name required'),
  body('password').isLength({ min: 6 }).withMessage('Password min 6 chars'),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      req.flash('error_msg', errors.array().map(e => e.msg).join(', '));
      return res.redirect('/auth/register');
    }

    const { fullName, email, phone, password } = req.body;
    try {
      let user = await User.findOne({ email });
      if (user) {
        req.flash('error_msg', 'Email already registered');
        return res.redirect('/auth/register');
      }
      const salt = await bcrypt.genSalt(10);
      const hashed = await bcrypt.hash(password, salt);
      user = new User({ fullName, email, phone, password: hashed });
      await user.save();
      req.flash('success_msg', 'Registered successfully. You can login.');
      res.redirect('/auth/login');
    } catch (err) {
      console.error(err);
      req.flash('error_msg', 'Something went wrong');
      res.redirect('/auth/register');
    }
  });

// login page
router.get('/login', (req, res) => {
  res.render('login');
});

// login handler
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user) {
      req.flash('error_msg', 'Invalid credentials');
      return res.redirect('/auth/login');
    }
    const isMatch = await require('bcrypt').compare(password, user.password);
    if (!isMatch) {
      req.flash('error_msg', 'Invalid credentials');
      return res.redirect('/auth/login');
    }
    // store in session
    req.session.user = { _id: user._id, fullName: user.fullName, email: user.email };
    req.flash('success_msg', 'Welcome ' + user.fullName);
    res.redirect('/dashboard');
  } catch (err) {
    console.error(err);
    req.flash('error_msg', 'Login error');
    res.redirect('/auth/login');
  }
});

// logout
router.get('/logout', (req, res) => {
  req.session.destroy(()=> {
    res.redirect('/auth/login');
  });
});

module.exports = router;
