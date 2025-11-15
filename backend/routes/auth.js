const express = require('express');
const { adminLogin, userSignup, userLogin } = require('../controllers/authController');

const router = express.Router();

// Admin login remains at /login. Add user signup/login under /user/*
router.post('/login', adminLogin);
router.post('/user/signup', userSignup);
router.post('/user/login', userLogin);

module.exports = router;
