"use strict";
/**
 * Unit Tests: Authentication Flows
 *
 * Feature: news-platform-clone
 * Task 8.2: Write unit tests for authentication flows
 *
 * Tests JWT token validation, generation, and authentication middleware
 *
 * Validates: Requirements 3.1, 3.5
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const auth_1 = require("../utils/auth");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
describe('Authentication Flows', () => {
    describe('JWT Token Generation and Validation', () => {
        it('should generate valid access token', () => {
            const payload = { userId: '123', email: 'test@example.com' };
            const token = (0, auth_1.generateAccessToken)(payload);
            expect(token).toBeTruthy();
            expect(typeof token).toBe('string');
            expect(token.split('.').length).toBe(3); // JWT has 3 parts
            const decoded = (0, auth_1.verifyToken)(token);
            expect(decoded.userId).toBe(payload.userId);
            expect(decoded.email).toBe(payload.email);
        });
        it('should generate valid refresh token', () => {
            const payload = { userId: '456', email: 'user@example.com' };
            const token = (0, auth_1.generateRefreshToken)(payload);
            expect(token).toBeTruthy();
            expect(typeof token).toBe('string');
            expect(token.split('.').length).toBe(3);
            const decoded = (0, auth_1.verifyToken)(token);
            expect(decoded.userId).toBe(payload.userId);
            expect(decoded.email).toBe(payload.email);
        });
        it('should reject invalid token format', () => {
            expect(() => {
                (0, auth_1.verifyToken)('invalid-token');
            }).toThrow();
        });
        it('should reject empty token', () => {
            expect(() => {
                (0, auth_1.verifyToken)('');
            }).toThrow();
        });
        it('should reject malformed JWT', () => {
            expect(() => {
                (0, auth_1.verifyToken)('header.payload');
            }).toThrow();
        });
        it('should generate different tokens for different payloads', () => {
            const payload1 = { userId: '123', email: 'user1@example.com' };
            const payload2 = { userId: '456', email: 'user2@example.com' };
            const token1 = (0, auth_1.generateAccessToken)(payload1);
            const token2 = (0, auth_1.generateAccessToken)(payload2);
            expect(token1).not.toBe(token2);
            const decoded1 = (0, auth_1.verifyToken)(token1);
            const decoded2 = (0, auth_1.verifyToken)(token2);
            expect(decoded1.userId).toBe(payload1.userId);
            expect(decoded2.userId).toBe(payload2.userId);
        });
        it('should include expiration in token', () => {
            const payload = { userId: '123', email: 'test@example.com' };
            const token = (0, auth_1.generateAccessToken)(payload);
            const decoded = (0, auth_1.verifyToken)(token);
            expect(decoded).toHaveProperty('exp');
            expect(decoded).toHaveProperty('iat');
            expect(decoded.exp).toBeGreaterThan(decoded.iat);
        });
    });
    describe('Password Hashing', () => {
        it('should hash password correctly', async () => {
            const password = 'password123';
            const salt = await bcryptjs_1.default.genSalt(10);
            const hashedPassword = await bcryptjs_1.default.hash(password, salt);
            expect(hashedPassword).toBeTruthy();
            expect(hashedPassword).not.toBe(password);
            expect(hashedPassword.length).toBeGreaterThan(password.length);
        });
        it('should verify correct password', async () => {
            const password = 'password123';
            const salt = await bcryptjs_1.default.genSalt(10);
            const hashedPassword = await bcryptjs_1.default.hash(password, salt);
            const isMatch = await bcryptjs_1.default.compare(password, hashedPassword);
            expect(isMatch).toBe(true);
        });
        it('should reject incorrect password', async () => {
            const password = 'password123';
            const wrongPassword = 'wrongpassword';
            const salt = await bcryptjs_1.default.genSalt(10);
            const hashedPassword = await bcryptjs_1.default.hash(password, salt);
            const isMatch = await bcryptjs_1.default.compare(wrongPassword, hashedPassword);
            expect(isMatch).toBe(false);
        });
        it('should generate different hashes for same password', async () => {
            const password = 'password123';
            const salt1 = await bcryptjs_1.default.genSalt(10);
            const salt2 = await bcryptjs_1.default.genSalt(10);
            const hash1 = await bcryptjs_1.default.hash(password, salt1);
            const hash2 = await bcryptjs_1.default.hash(password, salt2);
            expect(hash1).not.toBe(hash2);
            // But both should verify correctly
            expect(await bcryptjs_1.default.compare(password, hash1)).toBe(true);
            expect(await bcryptjs_1.default.compare(password, hash2)).toBe(true);
        });
    });
    describe('Token Payload Validation', () => {
        it('should preserve userId in token', () => {
            const userId = 'user-12345';
            const payload = { userId, email: 'test@example.com' };
            const token = (0, auth_1.generateAccessToken)(payload);
            const decoded = (0, auth_1.verifyToken)(token);
            expect(decoded.userId).toBe(userId);
        });
        it('should preserve email in token', () => {
            const email = 'test@example.com';
            const payload = { userId: '123', email };
            const token = (0, auth_1.generateAccessToken)(payload);
            const decoded = (0, auth_1.verifyToken)(token);
            expect(decoded.email).toBe(email);
        });
        it('should handle special characters in email', () => {
            const email = 'test+tag@example.co.uk';
            const payload = { userId: '123', email };
            const token = (0, auth_1.generateAccessToken)(payload);
            const decoded = (0, auth_1.verifyToken)(token);
            expect(decoded.email).toBe(email);
        });
    });
    describe('Token Lifecycle', () => {
        it('should generate access and refresh tokens with same payload', () => {
            const payload = { userId: '123', email: 'test@example.com' };
            const accessToken = (0, auth_1.generateAccessToken)(payload);
            const refreshToken = (0, auth_1.generateRefreshToken)(payload);
            const decodedAccess = (0, auth_1.verifyToken)(accessToken);
            const decodedRefresh = (0, auth_1.verifyToken)(refreshToken);
            expect(decodedAccess.userId).toBe(decodedRefresh.userId);
            expect(decodedAccess.email).toBe(decodedRefresh.email);
        });
        it('should allow token refresh workflow', () => {
            const payload = { userId: '123', email: 'test@example.com' };
            // Generate initial tokens
            const refreshToken = (0, auth_1.generateRefreshToken)(payload);
            // Verify refresh token
            const decoded = (0, auth_1.verifyToken)(refreshToken);
            // Generate new access token from refresh token payload
            const newAccessToken = (0, auth_1.generateAccessToken)({
                userId: decoded.userId,
                email: decoded.email,
            });
            const newDecoded = (0, auth_1.verifyToken)(newAccessToken);
            expect(newDecoded.userId).toBe(payload.userId);
            expect(newDecoded.email).toBe(payload.email);
        });
    });
    describe('Security Validations', () => {
        it('should not accept tokens with modified payload', () => {
            const payload = { userId: '123', email: 'test@example.com' };
            const token = (0, auth_1.generateAccessToken)(payload);
            // Try to modify the token (change payload)
            const parts = token.split('.');
            const modifiedPayload = Buffer.from(JSON.stringify({
                userId: '456',
                email: 'hacker@example.com'
            })).toString('base64');
            const modifiedToken = `${parts[0]}.${modifiedPayload}.${parts[2]}`;
            expect(() => {
                (0, auth_1.verifyToken)(modifiedToken);
            }).toThrow();
        });
        it('should handle empty payload gracefully', () => {
            // TypeScript prevents this, but test runtime behavior
            const token = (0, auth_1.generateAccessToken)({ userId: '', email: '' });
            const decoded = (0, auth_1.verifyToken)(token);
            expect(decoded.userId).toBe('');
            expect(decoded.email).toBe('');
        });
    });
});
