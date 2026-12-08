const mongoose = require('mongoose');

const validateParcel = (req, res, next) => {
  const { originHubId, destinationCity, weightKg, serviceType } = req.body;

  if (!originHubId || !mongoose.Types.ObjectId.isValid(originHubId)) {
    return res.status(400).json({
      message: 'Valid originHubId is required.',
    });
  }

  if (typeof destinationCity !== 'string' || destinationCity.trim().length === 0) {
    return res.status(400).json({
      message: 'destinationCity is required.',
    });
  }

  const numericWeight =
    weightKg === undefined || weightKg === null || weightKg === '' || typeof weightKg === 'boolean'
      ? NaN
      : Number(weightKg);
  if (Number.isNaN(numericWeight) || numericWeight < 0.1 || numericWeight > 30) {
    return res.status(400).json({
      message: 'weightKg must be a number between 0.1 and 30.',
    });
  }

  if (!['standard', 'express'].includes(serviceType)) {
    return res.status(400).json({
      message: 'serviceType must be either "standard" or "express".',
    });
  }

  next();
};

module.exports = validateParcel;
