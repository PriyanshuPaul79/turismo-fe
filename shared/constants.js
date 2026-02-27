/**
 * Shared constants used by both frontend and backend.
 * Import specific values rather than the whole module to keep bundles small.
 */

'use strict';

// API response codes
const API_CODES = {
  SUCCESS: 'SUCCESS',
  NOT_FOUND: 'NOT_FOUND',
  UNAUTHORIZED: 'UNAUTHORIZED',
  FORBIDDEN: 'FORBIDDEN',
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  RATE_LIMIT: 'RATE_LIMIT',
  INTERNAL_SERVER_ERROR: 'INTERNAL_SERVER_ERROR',
};

// Indian states and union territories
const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
  'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka',
  'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram',
  'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu',
  'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
  'Andaman and Nicobar Islands', 'Chandigarh', 'Dadra and Nagar Haveli and Daman and Diu',
  'Delhi', 'Jammu and Kashmir', 'Ladakh', 'Lakshadweep', 'Puducherry',
];

// Destination categories
const DESTINATION_CATEGORIES = [
  'beach', 'mountain', 'heritage', 'wildlife', 'pilgrimage',
  'adventure', 'city', 'hill-station', 'backwater', 'desert',
];

// Event categories
const EVENT_CATEGORIES = [
  'festival', 'cultural', 'sports', 'music', 'food', 'religious', 'local',
];

// Pagination defaults
const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 20,
  MAX_LIMIT: 100,
};

// User roles
const USER_ROLES = {
  TRAVELLER: 'traveller',
  CONTRIBUTOR: 'contributor',
  ADMIN: 'admin',
};

module.exports = {
  API_CODES,
  INDIAN_STATES,
  DESTINATION_CATEGORIES,
  EVENT_CATEGORIES,
  PAGINATION,
  USER_ROLES,
};
