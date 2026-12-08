const NodeCache = require('node-cache');

// 60-second TTL for hub listings
const hubCache = new NodeCache({ stdTTL: 60 });
const HUBS_CACHE_KEY = 'all_hubs';

module.exports = {
  hubCache,
  HUBS_CACHE_KEY,
};
