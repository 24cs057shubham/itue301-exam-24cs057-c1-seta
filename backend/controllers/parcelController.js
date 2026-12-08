const Hub = require('../models/Hub');
const Parcel = require('../models/Parcel');
const parcelEvents = require('../events/parcelEvents');

const ALLOWED_TRANSITIONS = {
  booked: 'in-transit',
  'in-transit': 'out-for-delivery',
  'out-for-delivery': 'delivered',
};

function generateTrackingId() {
  const timePart = Date.now().toString(36).toUpperCase();
  const randomPart = Math.floor(1000 + Math.random() * 9000);
  return `SP-${timePart}-${randomPart}`;
}

function calculateCharge(weightKg, serviceType) {
  const base = 50 + 20 * weightKg;
  const total = serviceType === 'express' ? base * 1.5 : base;
  return Math.round(total);
}

exports.bookParcel = async (req, res, next) => {
  try {
    const { originHubId, destinationCity, weightKg, serviceType } = req.body;

    const hub = await Hub.findById(originHubId);
    if (!hub) {
      return res.status(404).json({ message: 'Origin hub not found.' });
    }

    if (!hub.isOperational) {
      return res.status(400).json({
        message: 'Selected origin hub is currently non-operational.',
      });
    }

    // Always calculate charge on server and ignore any client-supplied charge
    const numericWeight = Number(weightKg);
    const charge = calculateCharge(numericWeight, serviceType);
    const trackingId = generateTrackingId();

    const parcel = await Parcel.create({
      trackingId,
      customerId: req.user.id,
      originHubId: hub._id,
      destinationCity: destinationCity.trim(),
      weightKg: numericWeight,
      serviceType,
      charge,
      status: 'booked',
    });

    await parcel.populate('originHubId', 'name city');

    // Emit background event and return 201 immediately without waiting
    parcelEvents.emit('parcel-booked', {
      trackingId: parcel.trackingId,
      destinationCity: parcel.destinationCity,
      email: req.user.email,
    });

    res.status(201).json({
      message: 'Parcel booked successfully',
      parcel,
    });
  } catch (err) {
    next(err);
  }
};

exports.getMyParcels = async (req, res, next) => {
  try {
    const parcels = await Parcel.find({ customerId: req.user.id })
      .populate('originHubId', 'name city')
      .sort({ createdAt: -1 });

    res.status(200).json({
      count: parcels.length,
      parcels,
    });
  } catch (err) {
    next(err);
  }
};

exports.cancelParcel = async (req, res, next) => {
  try {
    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) {
      return res.status(404).json({ message: 'Parcel not found.' });
    }

    if (parcel.customerId.toString() !== req.user.id) {
      return res.status(403).json({
        message: 'Forbidden: you can only cancel your own parcels.',
      });
    }

    if (parcel.status !== 'booked') {
      return res.status(400).json({
        message: `Cannot cancel parcel with status "${parcel.status}". Only booked parcels can be cancelled.`,
      });
    }

    parcel.status = 'cancelled';
    await parcel.save();
    await parcel.populate('originHubId', 'name city');

    res.status(200).json({
      message: 'Parcel cancelled successfully',
      parcel,
    });
  } catch (err) {
    next(err);
  }
};

exports.updateParcelStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!status || typeof status !== 'string') {
      return res.status(400).json({ message: 'Valid status is required.' });
    }
    const parcel = await Parcel.findById(req.params.id);

    if (!parcel) {
      return res.status(404).json({ message: 'Parcel not found.' });
    }

    const expectedNext = ALLOWED_TRANSITIONS[parcel.status];
    if (!expectedNext || status !== expectedNext) {
      return res.status(400).json({
        message: `Invalid status transition from "${parcel.status}" to "${status}". Allowed next status: ${expectedNext || 'none'}.`,
      });
    }

    parcel.status = status;
    await parcel.save();
    await parcel.populate('originHubId', 'name city');

    res.status(200).json({
      message: 'Parcel status updated successfully',
      parcel,
    });
  } catch (err) {
    next(err);
  }
};
