const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Hardcoded admin credentials (per request)
// Use a valid 24-character hex string for the admin _id so Mongoose can cast it to ObjectId
const HARDCODED_ADMIN = {
  email: 'shampy@gmail.com',
  password: 'shampy123',
  name: 'shampy',
  id: '000000000000000000000001',
};

// Admin login only — uses hardcoded credentials and issues a JWT.
const adminLogin = async (req, res) => {
  try {
    console.log('Admin login attempt:', { body: { email: req.body.email } });
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    // Check against hardcoded admin credentials
    if (email === HARDCODED_ADMIN.email && password === HARDCODED_ADMIN.password) {
      const user = {
        _id: HARDCODED_ADMIN.id,
        name: HARDCODED_ADMIN.name,
        email: HARDCODED_ADMIN.email,
        role: 'admin',
      };

      const token = jwt.sign(
        { userId: user._id, email: user.email, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: '7d' }
      );

      return res.json({ message: 'Login successful', token, user });
    }

    // Otherwise, do not allow other logins (signup/login removed)
    return res.status(401).json({ error: 'Invalid email or password' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = { adminLogin };

// User signup
const userSignup = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email and password are required' });
    }

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) return res.status(400).json({ error: 'Email already registered' });

    const user = new User({ name, email: email.toLowerCase(), password, role: 'user' });
    await user.save();

    const token = jwt.sign({ userId: user._id, email: user.email, role: user.role }, process.env.JWT_SECRET, { expiresIn: '7d' });

    res.status(201).json({ message: 'User created', token, user });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// User login
const userLogin = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Email and password required' });

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });

    const valid = await user.comparePassword(password);
    if (!valid) return res.status(401).json({ error: 'Invalid credentials' });

    const token = jwt.sign({ userId: user._id, email: user.email, role: user.role }, process.env.JWT_SECRET, { expiresIn: '7d' });

    res.json({ message: 'Login successful', token, user });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = { adminLogin, userSignup, userLogin };
