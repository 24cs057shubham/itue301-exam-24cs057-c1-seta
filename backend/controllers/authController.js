const jwt = require('jsonwebtoken');
const Customer = require('../models/Customer');

function signToken(customer) {
  return jwt.sign(
    {
      id: customer._id,
      email: customer.email,
      role: customer.role,
    },
    process.env.JWT_SECRET,
    { expiresIn: '1h' }
  );
}

function sanitizeCustomer(customer) {
  return {
    id: customer._id,
    name: customer.name,
    email: customer.email,
    phone: customer.phone,
    role: customer.role,
  };
}

exports.register = async (req, res, next) => {
  try {
    const { name, email, password, phone } = req.body;

    if (!name || !email || !password || !phone) {
      return res.status(400).json({
        message: 'Name, email, password, and phone are required.',
      });
    }

    // Always force role to 'customer' on public registration
    const customer = await Customer.create({
      name,
      email,
      password,
      phone,
      role: 'customer',
    });

    const token = signToken(customer);

    res.status(201).json({
      message: 'Registration successful',
      token,
      customer: sanitizeCustomer(customer),
    });
  } catch (err) {
    next(err);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: 'Email and password are required.',
      });
    }

    const customer = await Customer.findOne({ email: email.toLowerCase().trim() }).select('+password');
    if (!customer) {
      return res.status(401).json({
        message: 'Invalid email or password.',
      });
    }

    const isMatch = await customer.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        message: 'Invalid email or password.',
      });
    }

    const token = signToken(customer);

    res.status(200).json({
      message: 'Login successful',
      token,
      customer: sanitizeCustomer(customer),
    });
  } catch (err) {
    next(err);
  }
};
