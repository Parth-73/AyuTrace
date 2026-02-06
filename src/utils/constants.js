// API Base URL
export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000'

// App Routes
export const ROUTES = {
  HOME: '/',
  ABOUT: '/about',
  CONTACT: '/contact',
  SCAN: '/scan',
  CONSUMER: '/consumer',
  SUPPLY_CHAIN: '/supply-chain',
  VERIFY: '/verify',
  
  // Farmer
  FARMER_LOGIN: '/farmer/login',
  FARMER_DASHBOARD: '/farmer/dashboard',
  
  // Processor
  PROCESSOR_LOGIN: '/processor/login',
  PROCESSOR_DASHBOARD: '/processor/dashboard',
  
  // Manufacturer
  MANUFACTURER_LOGIN: '/manufacturer/login',
  MANUFACTURER_DASHBOARD: '/manufacturer/dashboard',
  
  // Lab
  LAB_LOGIN: '/lab/login',
  LAB_DASHBOARD: '/lab/dashboard',
  LAB_ADD_TEST: '/lab/add-test',
  
  // Distributor
  DISTRIBUTOR_LOGIN: '/distributor/login',
  DISTRIBUTOR_DASHBOARD: '/distributor/dashboard',
}

// Stakeholder Types
export const STAKEHOLDER_TYPES = {
  FARMER: 'farmer',
  PROCESSOR: 'processor',
  MANUFACTURER: 'manufacturer',
  LAB: 'lab',
  DISTRIBUTOR: 'distributor',
  CONSUMER: 'consumer',
}

// Herb Types
export const HERB_TYPES = [
  'Ashwagandha',
  'Tulsi',
  'Brahmi',
  'Turmeric',
  'Neem',
  'Amla',
  'Giloy',
  'Shatavari',
  'Triphala',
  'Arjuna',
]

// Approved Harvesting Zones
export const APPROVED_ZONES = [
  'Rajasthan',
  'Uttarakhand',
  'Kerala',
  'Himachal Pradesh',
]

// Processing Types
export const PROCESSING_TYPES = [
  'Drying',
  'Grinding',
  'Extraction',
  'Cleaning',
  'Sorting',
]

// Test Types
export const TEST_TYPES = [
  'Quality Analysis',
  'Pesticide Testing',
  'DNA Barcoding',
  'Heavy Metal Testing',
  'Microbial Testing',
  'Purity Testing',
]

// Status Types
export const STATUS = {
  PENDING: 'pending',
  PROCESSING: 'processing',
  COMPLETED: 'completed',
  APPROVED: 'approved',
  REJECTED: 'rejected',
  READY: 'ready',
  VERIFIED: 'verified',
}

// Quality Thresholds
export const QUALITY_THRESHOLDS = {
  MOISTURE_MAX: 12, // percentage
  PESTICIDE_MAX: 0.5, // ppm
  HEAVY_METAL_MAX: 10, // ppm
  PURITY_MIN: 95, // percentage
}

// Seasonal Restrictions (months when harvesting is allowed)
export const SEASONAL_RESTRICTIONS = {
  Ashwagandha: [10, 11, 12, 1, 2], // Oct-Feb
  Tulsi: [6, 7, 8, 9], // Jun-Sep
  Brahmi: [3, 4, 5, 6], // Mar-Jun
  Turmeric: [1, 2, 3], // Jan-Mar
  Neem: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], // All year
}

// Colors
export const COLORS = {
  PRIMARY: '#2e7d32',
  SECONDARY: '#66bb6a',
  ACCENT: '#4caf50',
  FARMER: '#8bc34a',
  PROCESSOR: '#ff5722',
  MANUFACTURER: '#ff9800',
  LAB: '#2196f3',
  DISTRIBUTOR: '#9c27b0',
  SUCCESS: '#4caf50',
  WARNING: '#ff9800',
  ERROR: '#f44336',
  INFO: '#2196f3',
}

// Chart Colors
export const CHART_COLORS = [
  '#4caf50',
  '#2196f3',
  '#ff9800',
  '#9c27b0',
  '#f44336',
  '#00bcd4',
  '#ffeb3b',
  '#795548',
]

// Pagination
export const ITEMS_PER_PAGE = 10

// File Upload
export const MAX_FILE_SIZE = 5 * 1024 * 1024 // 5MB
export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/jpg', 'image/webp']

// Local Storage Keys
export const STORAGE_KEYS = {
  AUTH_TOKEN: 'ayutrace_auth_token',
  USER_DATA: 'ayutrace_user_data',
  THEME: 'ayutrace_theme',
  LANGUAGE: 'ayutrace_language',
}

// Error Messages
export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Network error. Please check your connection.',
  SERVER_ERROR: 'Server error. Please try again later.',
  UNAUTHORIZED: 'Unauthorized. Please login again.',
  NOT_FOUND: 'Resource not found.',
  VALIDATION_ERROR: 'Please check your input and try again.',
  GENERIC_ERROR: 'Something went wrong. Please try again.',
}

// Success Messages
export const SUCCESS_MESSAGES = {
  LOGIN_SUCCESS: 'Login successful!',
  LOGOUT_SUCCESS: 'Logout successful!',
  SAVE_SUCCESS: 'Saved successfully!',
  UPDATE_SUCCESS: 'Updated successfully!',
  DELETE_SUCCESS: 'Deleted successfully!',
  SUBMIT_SUCCESS: 'Submitted successfully!',
}

// Validation Rules
export const VALIDATION = {
  AADHAAR_LENGTH: 12,
  PHONE_LENGTH: 10,
  PASSWORD_MIN_LENGTH: 6,
  BATCH_ID_PATTERN: /^[A-Z]{2}_\d{8}_\d+$/,
}

// Date Formats
export const DATE_FORMATS = {
  DISPLAY: 'DD MMM YYYY',
  DISPLAY_FULL: 'DD MMMM YYYY',
  DISPLAY_TIME: 'DD MMM YYYY, hh:mm A',
  INPUT: 'YYYY-MM-DD',
  API: 'YYYY-MM-DD HH:mm:ss',
}

// Contact Information
export const CONTACT_INFO = {
  PHONE: '+91-9303386187',
  EMAIL: 'support@ayutrace.com',
  ADDRESS: 'AyuTrace Technologies Pvt. Ltd., Jaipur, Rajasthan, India',
  WHATSAPP: '919303386187',
}

// Social Media Links
export const SOCIAL_LINKS = {
  INSTAGRAM: '#',
  LINKEDIN: '#',
  TWITTER: '#',
  YOUTUBE: '#',
}
