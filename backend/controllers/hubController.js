const Hub = require('../models/Hub');

exports.getHubs = async (req, res, next) => {
  try {
    const hubs = await Hub.find().sort({ name: 1 });
    res.status(200).json({
      count: hubs.length,
      hubs,
    });
  } catch (err) {
    next(err);
  }
};

exports.updateHub = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { isOperational, name, city, pincode } = req.body;

    const updates = {};
    if (typeof isOperational === 'boolean') updates.isOperational = isOperational;
    if (name !== undefined) updates.name = name;
    if (city !== undefined) updates.city = city;
    if (pincode !== undefined) updates.pincode = pincode;

    const hub = await Hub.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    });

    if (!hub) {
      return res.status(404).json({ message: 'Hub not found.' });
    }

    res.status(200).json({
      message: 'Hub updated successfully',
      hub,
    });
  } catch (err) {
    next(err);
  }
};
