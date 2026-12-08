const Hub = require('../models/Hub');
const { hubCache, HUBS_CACHE_KEY } = require('../utils/cache');

exports.getHubs = async (req, res, next) => {
  try {
    const cachedHubs = hubCache.get(HUBS_CACHE_KEY);

    if (cachedHubs) {
      res.set('X-Cache', 'HIT');
      return res.status(200).json({
        count: cachedHubs.length,
        hubs: cachedHubs,
      });
    }

    const hubs = await Hub.find().sort({ name: 1 }).lean();
    hubCache.set(HUBS_CACHE_KEY, hubs);

    res.set('X-Cache', 'MISS');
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

    // Invalidate hub cache whenever an agent updates a hub
    hubCache.del(HUBS_CACHE_KEY);

    res.status(200).json({
      message: 'Hub updated successfully',
      hub,
    });
  } catch (err) {
    next(err);
  }
};
