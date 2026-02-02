import express, { Request, Response } from 'express';
import Source from '../../models/Source';
import SourceManager from '../../services/SourceManager';
import { FREE_RSS_SOURCES } from '../../config/newsSources';
import { createLogger } from '../../utils/logger';

const router = express.Router();
const logger = createLogger('admin-sources');

// GET /api/admin/sources - List all sources
router.get('/', async (_req: Request, res: Response) => {
  try {
    const sources = await Source.find({}).sort({ name: 1 }).lean();
    res.json({ sources, total: sources.length });
  } catch (error) {
    logger.error('Failed to fetch sources', error as Error);
    res.status(500).json({ error: 'Failed to fetch sources' });
  }
});

// GET /api/admin/sources/health - Get source health status
router.get('/health', async (_req: Request, res: Response) => {
  try {
    const health = await SourceManager.getSourceHealth();
    const queueStats = await SourceManager.getQueueStats();
    
    res.json({ 
      sources: health,
      queue: queueStats,
      summary: {
        total: health.length,
        healthy: health.filter(h => h.status === 'healthy').length,
        degraded: health.filter(h => h.status === 'degraded').length,
        unhealthy: health.filter(h => h.status === 'unhealthy').length,
      }
    });
  } catch (error) {
    logger.error('Failed to fetch source health', error as Error);
    res.status(500).json({ error: 'Failed to fetch source health' });
  }
});

// GET /api/admin/sources/available - List available source configurations
router.get('/available', (_req: Request, res: Response) => {
  res.json({ 
    sources: FREE_RSS_SOURCES,
    total: FREE_RSS_SOURCES.length 
  });
});

// GET /api/admin/sources/:id - Get single source
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const source = await Source.findById(req.params.id);
    if (!source) {
      return res.status(404).json({ error: 'Source not found' });
    }
    res.json(source);
  } catch (error) {
    logger.error('Failed to fetch source', error as Error);
    res.status(500).json({ error: 'Failed to fetch source' });
  }
});

// POST /api/admin/sources/:id/enable - Enable a source
router.post('/:id/enable', async (req: Request, res: Response) => {
  try {
    await SourceManager.reEnableSource(req.params.id);
    res.json({ message: 'Source enabled successfully' });
  } catch (error) {
    logger.error('Failed to enable source', error as Error);
    res.status(500).json({ error: 'Failed to enable source' });
  }
});

// POST /api/admin/sources/:id/disable - Disable a source
router.post('/:id/disable', async (req: Request, res: Response) => {
  try {
    await Source.findByIdAndUpdate(req.params.id, { enabled: false });
    res.json({ message: 'Source disabled successfully' });
  } catch (error) {
    logger.error('Failed to disable source', error as Error);
    res.status(500).json({ error: 'Failed to disable source' });
  }
});

// POST /api/admin/sources/:id/trigger - Trigger immediate ingestion
router.post('/:id/trigger', async (req: Request, res: Response) => {
  try {
    await SourceManager.triggerIngestion(req.params.id);
    res.json({ message: 'Ingestion triggered successfully' });
  } catch (error) {
    logger.error('Failed to trigger ingestion', error as Error);
    res.status(500).json({ error: 'Failed to trigger ingestion' });
  }
});

// POST /api/admin/sources/initialize - Initialize all configured sources
router.post('/initialize', async (_req: Request, res: Response) => {
  try {
    await SourceManager.initializeSources();
    res.json({ message: 'Sources initialized successfully' });
  } catch (error) {
    logger.error('Failed to initialize sources', error as Error);
    res.status(500).json({ error: 'Failed to initialize sources' });
  }
});

// POST /api/admin/sources/schedule-all - Schedule all sources for ingestion
router.post('/schedule-all', async (_req: Request, res: Response) => {
  try {
    await SourceManager.scheduleAllSources();
    res.json({ message: 'All sources scheduled successfully' });
  } catch (error) {
    logger.error('Failed to schedule sources', error as Error);
    res.status(500).json({ error: 'Failed to schedule sources' });
  }
});

// PUT /api/admin/sources/:id - Update source settings
router.put('/:id', async (req: Request, res: Response) => {
  try {
    const { reputation, credibilityScore, trustTier, enabled } = req.body;
    
    const updateData: Record<string, any> = {};
    if (reputation !== undefined) updateData.reputation = reputation;
    if (credibilityScore !== undefined) updateData.credibilityScore = credibilityScore;
    if (trustTier !== undefined) updateData.trustTier = trustTier;
    if (enabled !== undefined) updateData.enabled = enabled;

    const source = await Source.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true }
    );

    if (!source) {
      return res.status(404).json({ error: 'Source not found' });
    }

    res.json(source);
  } catch (error) {
    logger.error('Failed to update source', error as Error);
    res.status(500).json({ error: 'Failed to update source' });
  }
});

export default router;
