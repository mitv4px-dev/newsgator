import express, { Request, Response } from 'express'
import TrustEngine from '../services/TrustEngine'

const router = express.Router()

/**
 * Get trust metrics for an article
 * GET /api/trust/metrics/:articleId
 */
router.get('/metrics/:articleId', async (req: Request, res: Response) => {
  try {
    const { articleId } = req.params

    const metrics = await TrustEngine.calculateTrustMetrics(articleId)

    res.json(metrics)
  } catch (error) {
    console.error('Error getting trust metrics:', error)
    res.status(500).json({
      error: 'Failed to get trust metrics',
    })
  }
})

/**
 * Get trust explanation for an article
 * GET /api/trust/explanation/:articleId
 */
router.get('/explanation/:articleId', async (req: Request, res: Response) => {
  try {
    const { articleId } = req.params

    const explanation = await TrustEngine.getTrustExplanation(articleId)

    res.json(explanation)
  } catch (error) {
    console.error('Error getting trust explanation:', error)
    res.status(500).json({
      error: 'Failed to get trust explanation',
    })
  }
})

/**
 * Get source reputation
 * GET /api/trust/source/:sourceId
 */
router.get('/source/:sourceId', async (req: Request, res: Response) => {
  try {
    const { sourceId } = req.params

    const reputation = await TrustEngine.getSourceReputation(sourceId)

    if (!reputation) {
      return res.status(404).json({
        error: 'Source reputation not found',
      })
    }

    res.json(reputation)
  } catch (error) {
    console.error('Error getting source reputation:', error)
    res.status(500).json({
      error: 'Failed to get source reputation',
    })
  }
})

/**
 * Get all source reputations
 * GET /api/trust/sources
 */
router.get('/sources', async (req: Request, res: Response) => {
  try {
    const limit = parseInt(req.query.limit as string) || 50

    const reputations = await TrustEngine.getAllSourceReputations(limit)

    res.json(reputations)
  } catch (error) {
    console.error('Error getting source reputations:', error)
    res.status(500).json({
      error: 'Failed to get source reputations',
    })
  }
})

/**
 * Track article publication
 * POST /api/trust/track/publication
 */
router.post('/track/publication', async (req: Request, res: Response) => {
  try {
    const { sourceId, sourceName } = req.body

    if (!sourceId || !sourceName) {
      return res.status(400).json({
        error: 'sourceId and sourceName are required',
      })
    }

    await TrustEngine.trackArticlePublication(sourceId, sourceName)

    res.json({
      message: 'Article publication tracked successfully',
    })
  } catch (error) {
    console.error('Error tracking publication:', error)
    res.status(500).json({
      error: 'Failed to track article publication',
    })
  }
})

/**
 * Track correction
 * POST /api/trust/track/correction
 */
router.post('/track/correction', async (req: Request, res: Response) => {
  try {
    const { sourceId, articleId } = req.body

    if (!sourceId || !articleId) {
      return res.status(400).json({
        error: 'sourceId and articleId are required',
      })
    }

    await TrustEngine.trackCorrection(sourceId, articleId)

    res.json({
      message: 'Correction tracked successfully',
    })
  } catch (error) {
    console.error('Error tracking correction:', error)
    res.status(500).json({
      error: 'Failed to track correction',
    })
  }
})

/**
 * Track cross-source confirmation
 * POST /api/trust/track/confirmation
 */
router.post('/track/confirmation', async (req: Request, res: Response) => {
  try {
    const { sourceId, confirmedBySourceIds } = req.body

    if (!sourceId || !Array.isArray(confirmedBySourceIds)) {
      return res.status(400).json({
        error: 'sourceId and confirmedBySourceIds array are required',
      })
    }

    await TrustEngine.trackCrossConfirmation(sourceId, confirmedBySourceIds)

    res.json({
      message: 'Cross-source confirmation tracked successfully',
    })
  } catch (error) {
    console.error('Error tracking confirmation:', error)
    res.status(500).json({
      error: 'Failed to track cross-source confirmation',
    })
  }
})

/**
 * Update accuracy record
 * POST /api/trust/accuracy/:sourceId
 */
router.post('/accuracy/:sourceId', async (req: Request, res: Response) => {
  try {
    const { sourceId } = req.params
    const { accuracyScore, articlesPublished, correctionsIssued, factChecksPassed, factChecksFailed } = req.body

    if (
      accuracyScore === undefined ||
      articlesPublished === undefined ||
      correctionsIssued === undefined ||
      factChecksPassed === undefined ||
      factChecksFailed === undefined
    ) {
      return res.status(400).json({
        error: 'All accuracy record fields are required',
      })
    }

    await TrustEngine.updateAccuracyRecord(sourceId, {
      accuracyScore,
      articlesPublished,
      correctionsIssued,
      factChecksPassed,
      factChecksFailed,
    })

    res.json({
      message: 'Accuracy record updated successfully',
    })
  } catch (error) {
    console.error('Error updating accuracy record:', error)
    res.status(500).json({
      error: 'Failed to update accuracy record',
    })
  }
})

/**
 * Update article trust scores for a source
 * POST /api/trust/update-scores/:sourceId
 */
router.post('/update-scores/:sourceId', async (req: Request, res: Response) => {
  try {
    const { sourceId } = req.params

    const updated = await TrustEngine.updateArticleTrustScores(sourceId)

    res.json({
      message: `Updated trust scores for ${updated} articles`,
      articlesUpdated: updated,
    })
  } catch (error) {
    console.error('Error updating article trust scores:', error)
    res.status(500).json({
      error: 'Failed to update article trust scores',
    })
  }
})

export default router
