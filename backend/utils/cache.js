import NodeCache from 'node-cache';

export const DOCTORS_CACHE_KEY = 'doctors:all';

// In-memory cache with 60-second TTL
const cache = new NodeCache({
  stdTTL: 60,
  checkperiod: 120,
});

export default cache;
