import express, { Request, Response } from 'express';
import mongoose from 'mongoose';
import { createLogger } from '../utils/logger';

const router = express.Router();
const logger = createLogger('health');

interface HealthStatus {
  status: 'healthy' | 'degraded' | 'unhealthy';
  timestamp: string;
  uptime: number;
  version: string;
  checks: {
    database: ComponentHealth;
    memory: ComponentHealth;
  };
}

interface ComponentHealth {
  status: 'healthy' | 'unhealthy';
  latency?: number;
  message?: string;
}

async function checkDatabase(): Promise<ComponentHealth> {
  const start = Date.now();
  try {
    if (mongoose.connection.readyState !== 1) {
      return { status: 'unhealthy', message: 'Not connected' };
    }
    
    // Ping the database
    await mongoose.connection.db?.admin().ping();
    
    return {
      status: 'healthy',
      latency: Date.now() - start,
    };
  } catch (error) {
    logger.error('Database health check failed', error as Error);
    return {
      status: 'unhealthy',
      message: 'Connection failed',
    };
  }
}

function checkMemory(): ComponentHealth {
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
router.get('/', (req: Request, res: Response) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
  });
});

// Detailed health check
router.get('/detailed', async (req: Request, res: Response) => {
  const [dbHealth, memHealth] = await Promise.all([
    checkDatabase(),
    Promise.resolve(checkMemory()),
  ]);
  
  const allHealthy = dbHealth.status === 'healthy' && memHealth.status === 'healthy';
  const anyUnhealthy = dbHealth.status === 'unhealthy' || memHealth.status === 'unhealthy';
  
  const health: HealthStatus = {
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
router.get('/ready', async (req: Request, res: Response) => {
  const dbHealth = await checkDatabase();
  
  if (dbHealth.status === 'healthy') {
    res.json({ ready: true });
  } else {
    res.status(503).json({ ready: false, reason: 'Database not ready' });
  }
});

// Liveness check (for Kubernetes)
router.get('/live', (req: Request, res: Response) => {
  res.json({ alive: true });
});

export default router;
