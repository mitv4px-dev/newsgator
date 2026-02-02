"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.securityHeaders = securityHeaders;
exports.sanitizeString = sanitizeString;
exports.sanitizeObject = sanitizeObject;
exports.sanitizeBody = sanitizeBody;
exports.requestLogger = requestLogger;
exports.errorHandler = errorHandler;
const logger_1 = require("../utils/logger");
const logger = (0, logger_1.createLogger)('security');
// Security headers middleware
function securityHeaders(req, res, next) {
    // Prevent clickjacking
    res.setHeader('X-Frame-Options', 'DENY');
    // Prevent MIME type sniffing
    res.setHeader('X-Content-Type-Options', 'nosniff');
    // XSS protection
    res.setHeader('X-XSS-Protection', '1; mode=block');
    // Referrer policy
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    // Content Security Policy (basic)
    res.setHeader('Content-Security-Policy', "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self'");
    // Remove X-Powered-By header
    res.removeHeader('X-Powered-By');
    next();
}
// Input sanitization helpers
function sanitizeString(input) {
    if (typeof input !== 'string')
        return '';
    return input
        .replace(/[<>]/g, '') // Remove angle brackets
        .replace(/javascript:/gi, '') // Remove javascript: protocol
        .replace(/on\w+=/gi, '') // Remove event handlers
        .trim();
}
function sanitizeObject(obj) {
    const sanitized = {};
    for (const [key, value] of Object.entries(obj)) {
        if (typeof value === 'string') {
            sanitized[key] = sanitizeString(value);
        }
        else if (Array.isArray(value)) {
            sanitized[key] = value.map(item => typeof item === 'string' ? sanitizeString(item) : item);
        }
        else if (typeof value === 'object' && value !== null) {
            sanitized[key] = sanitizeObject(value);
        }
        else {
            sanitized[key] = value;
        }
    }
    return sanitized;
}
// Request body sanitization middleware
function sanitizeBody(req, res, next) {
    if (req.body && typeof req.body === 'object') {
        req.body = sanitizeObject(req.body);
    }
    next();
}
// Request logging middleware
function requestLogger(req, res, next) {
    const start = Date.now();
    res.on('finish', () => {
        const duration = Date.now() - start;
        const logData = {
            method: req.method,
            path: req.path,
            status: res.statusCode,
            duration,
            userAgent: req.headers['user-agent'],
            ip: req.ip,
        };
        if (res.statusCode >= 500) {
            logger.error('Request failed', undefined, logData);
        }
        else if (res.statusCode >= 400) {
            logger.warn('Request error', logData);
        }
        else {
            logger.debug('Request completed', logData);
        }
    });
    next();
}
// Error handling middleware
function errorHandler(err, req, res, next) {
    logger.error('Unhandled error', err, {
        method: req.method,
        path: req.path,
    });
    // Don't expose internal errors in production
    const message = process.env.NODE_ENV === 'production'
        ? 'Internal server error'
        : err.message;
    res.status(500).json({ error: message });
}
exports.default = {
    securityHeaders,
    sanitizeBody,
    requestLogger,
    errorHandler,
};
