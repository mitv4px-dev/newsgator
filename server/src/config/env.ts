import dotenv from 'dotenv';

dotenv.config();

interface EnvConfig {
  NODE_ENV: 'development' | 'staging' | 'production';
  PORT: number;
  
  // Database
  MONGODB_URI: string;
  
  // Redis
  REDIS_URL: string;
  
  // Elasticsearch
  ELASTICSEARCH_URL: string;
  
  // JWT
  JWT_SECRET: string;
  JWT_EXPIRES_IN: string;
  JWT_REFRESH_EXPIRES_IN: string;
  
  // News APIs
  NEWS_API_KEY: string;
  GNEWS_API_KEY: string;
  
  // Rate Limiting
  RATE_LIMIT_WINDOW_MS: number;
  RATE_LIMIT_MAX_REQUESTS: number;
  
  // Logging
  LOG_LEVEL: 'error' | 'warn' | 'info' | 'debug';
  
  // CORS
  CORS_ORIGIN: string;
  
  // Feature Flags
  ENABLE_COMMUNITY_SUBMISSIONS: boolean;
  ENABLE_OAUTH: boolean;
}

function getEnvVar(key: string, defaultValue?: string): string {
  const value = process.env[key] || defaultValue;
  if (value === undefined) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
}

function getEnvVarInt(key: string, defaultValue: number): number {
  const value = process.env[key];
  if (value === undefined) return defaultValue;
  const parsed = parseInt(value, 10);
  if (isNaN(parsed)) {
    throw new Error(`Environment variable ${key} must be a number`);
  }
  return parsed;
}

function getEnvVarBool(key: string, defaultValue: boolean): boolean {
  const value = process.env[key];
  if (value === undefined) return defaultValue;
  return value.toLowerCase() === 'true';
}

export const config: EnvConfig = {
  NODE_ENV: (process.env.NODE_ENV as EnvConfig['NODE_ENV']) || 'development',
  PORT: getEnvVarInt('PORT', 3001),
  
  // Database
  MONGODB_URI: getEnvVar('MONGODB_URI', 'mongodb://localhost:27017/newsgator'),
  
  // Redis
  REDIS_URL: getEnvVar('REDIS_URL', 'redis://localhost:6379'),
  
  // Elasticsearch
  ELASTICSEARCH_URL: getEnvVar('ELASTICSEARCH_URL', 'http://localhost:9200'),
  
  // JWT
  JWT_SECRET: getEnvVar('JWT_SECRET', 'dev-secret-change-in-production'),
  JWT_EXPIRES_IN: getEnvVar('JWT_EXPIRES_IN', '7d'),
  JWT_REFRESH_EXPIRES_IN: getEnvVar('JWT_REFRESH_EXPIRES_IN', '30d'),
  
  // News APIs
  NEWS_API_KEY: getEnvVar('NEWS_API_KEY', ''),
  GNEWS_API_KEY: getEnvVar('GNEWS_API_KEY', ''),
  
  // Rate Limiting
  RATE_LIMIT_WINDOW_MS: getEnvVarInt('RATE_LIMIT_WINDOW_MS', 15 * 60 * 1000), // 15 minutes
  RATE_LIMIT_MAX_REQUESTS: getEnvVarInt('RATE_LIMIT_MAX_REQUESTS', 100),
  
  // Logging
  LOG_LEVEL: (process.env.LOG_LEVEL as EnvConfig['LOG_LEVEL']) || 'info',
  
  // CORS
  CORS_ORIGIN: getEnvVar('CORS_ORIGIN', 'http://localhost:3000'),
  
  // Feature Flags
  ENABLE_COMMUNITY_SUBMISSIONS: getEnvVarBool('ENABLE_COMMUNITY_SUBMISSIONS', true),
  ENABLE_OAUTH: getEnvVarBool('ENABLE_OAUTH', false),
};

export function validateConfig(): void {
  if (config.NODE_ENV === 'production') {
    if (config.JWT_SECRET === 'dev-secret-change-in-production') {
      throw new Error('JWT_SECRET must be set in production');
    }
    if (!config.NEWS_API_KEY) {
      console.warn('NEWS_API_KEY not set - NewsAPI ingestion will be disabled');
    }
  }
}

export default config;
