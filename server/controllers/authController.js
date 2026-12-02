const jwt = require('jsonwebtoken');
const User = require('../models/User');

const signToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });

const send = (res, user, status = 200) =>
  res.status(status).json({
    token: signToken(user._id),
    user: {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      companyName: user.companyName,
      headline: user.headline,
    },
  });

exports.register = async (req, res, next) => {
  try {
    const { name, email, password, role, companyName } = req.body;
    if (!['candidate', 'recruiter'].includes(role)) {
      res.status(400);
      throw new Error('Choose candidate or recruiter');
    }
    if (role === 'recruiter' && !companyName) {
      res.status(400);
      throw new Error('Company name is required for recruiters');
    }
    const user = await User.create({ name, email, password, role, companyName });
    send(res, user, 201);
  } catch (err) {
    next(err);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.matchPassword(password || ''))) {
      res.status(401);
      throw new Error('Email or password is incorrect');
    }
    send(res, user);
  } catch (err) {
    next(err);
  }
};

exports.me = (req, res) => res.json({ user: req.user });
