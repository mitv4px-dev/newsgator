"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const mongoose_1 = __importDefault(require("mongoose"));
const logger_1 = require("../utils/logger");
const router = express_1.default.Router();
const logger = (0, logger_1.createLogger)('health');
async function checkDatabase() {
    const start = Date.now();
    try {
        if (mongoose_1.default.connection.readyState !== 1) {
            return { status: 'unhealthy', message: 'Not connected' };
        }
        // Ping the database
        await mongoose_1.default.connection.db?.admin().ping();
        return {
            status: 'healthy',
            latency: Date.now() - start,
        };
    }
    catch (error) {
        logger.error('Database health check failed', error);
        return {
            status: 'unhealthy',
            message: 'Connection failed',
        };
    }
}
function checkMemory() {
    const used = process.memoryUsage();
    const heapUsedMB = Math.round(used.heapUsed / 1024 / 1024);
    const heapTotalMB = Math.round(used.heapTotal / 1024 / 1024);
    const usagePercent = (used.heapUsed / used.heapTotal) * 100;
    // Consider unhealthy if using more than 90% of heap
    if (usagePercent > 90) {
        return {
            status: 'unhealthy',
            message: `High memory usage: ${heapUsedMB}MB / ${heapTotalMB}MB (${usagePercent.toFixed(1)}%)`,
        };
    }
    return {
        status: 'healthy',
        message: `${heapUsedMB}MB / ${heapTotalMB}MB (${usagePercent.toFixed(1)}%)`,
    };
}
// Basic health check (for load balancers)
router.get('/', (req, res) => {
    res.json({
        status: 'ok',
        timestamp: new Date().toISOString(),
    });
});
// Detailed health check
router.get('/detailed', async (req, res) => {
    const [dbHealth, memHealth] = await Promise.all([
        checkDatabase(),
        Promise.resolve(checkMemory()),
    ]);
    const allHealthy = dbHealth.status === 'healthy' && memHealth.status === 'healthy';
    const anyUnhealthy = dbHealth.status === 'unhealthy' || memHealth.status === 'unhealthy';
    const health = {
        status: allHealthy ? 'healthy' : anyUnhealthy ? 'unhealthy' : 'degraded',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        version: process.env.npm_package_version || '1.0.0',
        checks: {
            database: dbHealth,
            memory: memHealth,
        },
    };
    const statusCode = health.status === 'healthy' ? 200 : health.status === 'degraded' ? 200 : 503;
    res.status(statusCode).json(health);
});
// Readiness check (for Kubernetes)
router.get('/ready', async (req, res) => {
    const dbHealth = await checkDatabase();
    if (dbHealth.status === 'healthy') {
        res.json({ ready: true });
    }
    else {
        res.status(503).json({ ready: false, reason: 'Database not ready' });
    }
});
// Liveness check (for Kubernetes)
router.get('/live', (req, res) => {
    res.json({ alive: true });
});
exports.default = router;
