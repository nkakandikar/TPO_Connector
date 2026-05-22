require('dotenv').config({ path: require('path').resolve(__dirname, '../../../.env') });

module.exports = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT, 10) || 5000,
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  mongodbUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/tpo_executor',
  jwtSecret: process.env.JWT_SECRET || 'dev-secret-change-me',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '24h',
  adminEmail: process.env.ADMIN_EMAIL || 'admin@college.edu',
  adminPassword: process.env.ADMIN_PASSWORD || 'admin123',
  logLevel: process.env.LOG_LEVEL || 'debug',
  adzuna: {
    appId: process.env.ADZUNA_APP_ID || '',
    appKey: process.env.ADZUNA_APP_KEY || '',
  },
  rapidApiKey: process.env.RAPIDAPI_KEY || '',
  serpApiKey: process.env.SERPAPI_KEY || '',
};
