"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.config = void 0;
exports.validateConfig = validateConfig;
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
function getEnvVar(key, defaultValue) {
    const value = process.env[key] || defaultValue;
    if (value === undefined) {
        throw new Error(`Missing required environment variable: ${key}`);
    }
    return value;
}
function getEnvVarInt(key, defaultValue) {
    const value = process.env[key];
    if (value === undefined)
        return defaultValue;
    const parsed = parseInt(value, 10);
    if (isNaN(parsed)) {
        throw new Error(`Environment variable ${key} must be a number`);
    }
    return parsed;
}
function getEnvVarBool(key, defaultValue) {
    const value = process.env[key];
    if (value === undefined)
        return defaultValue;
    return value.toLowerCase() === 'true';
}
exports.config = {
    NODE_ENV: process.env.NODE_ENV || 'development',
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
    LOG_LEVEL: process.env.LOG_LEVEL || 'info',
    // CORS
    CORS_ORIGIN: getEnvVar('CORS_ORIGIN', 'http://localhost:3000'),
    // Feature Flags
    ENABLE_COMMUNITY_SUBMISSIONS: getEnvVarBool('ENABLE_COMMUNITY_SUBMISSIONS', true),
    ENABLE_OAUTH: getEnvVarBool('ENABLE_OAUTH', false),
};
function validateConfig() {
    if (exports.config.NODE_ENV === 'production') {
        if (exports.config.JWT_SECRET === 'dev-secret-change-in-production') {
            throw new Error('JWT_SECRET must be set in production');
        }
        if (!exports.config.NEWS_API_KEY) {
            console.warn('NEWS_API_KEY not set - NewsAPI ingestion will be disabled');
        }
    }
}
exports.default = exports.config;
