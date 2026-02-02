/**
 * EnhancedContentFetchingService
 * 
 * Extended content fetching with optional paywall bypass capabilities
 * 
 * LEGAL WARNING: See PaywallBypassService for important legal notices
 */

import { ContentFetchingService } from './ContentFetchingService';
import PaywallBypassService from './PaywallBypassService';
import { logger } from '../utils/logger';

interface FetchOptions {
  bypassPaywall?: boolean;
  preferredMethod?: 'standard' | 'bypass' | 'auto';
}

interface EnhancedArticleContent {
  title: string;
  content: string;
  author?: string;
  publishedDate?: Date;
  images?: string[];
  bypassUsed?: boolean;
  bypassMethod?: string;
}

export class EnhancedContentFetchingService extends ContentFetchingService {
  /**
   * Fetch article content with optional paywall bypass
   */
  async fetchWithBypass(
    url: string,
    options: FetchOptions = {}
  ): Promise<EnhancedArticleContent | null> {
    const { bypassPaywall = false, preferredMethod = 'auto' } = options;
    
    // Try standard fetch first
    if (preferredMethod === 'standard' || preferredMethod === 'auto') {
      try {
        const standardResult = await this.fetchArticleContent(url);
        
        if (standardResult && this.isContentComplete(standardResult.content)) {
          logger.info(`Standard fetch successful for: ${url}`);
          return {
            ...standardResult,
            bypassUsed: false,
          };
        }
        
        logger.info(`Standard fetch incomplete for: ${url}`);
      } catch (error) {
        logger.warn(`Standard fetch failed for: ${url}`, error as Record<string, any>);
      }
    }
    
    // Try bypass if enabled and standard failed
    if (bypassPaywall || preferredMethod === 'bypass') {
      logger.info(`Attempting paywall bypass for: ${url}`);
      
      const bypassResult = await PaywallBypassService.bypassPaywall(url);
      
      if (bypassResult.success && bypassResult.content) {
        logger.info(`Paywall bypass successful using: ${bypassResult.method}`);
        
        return {
          title: bypassResult.title || '',
          content: bypassResult.content,
          author: bypassResult.author,
          publishedDate: bypassResult.publishedDate 
            ? new Date(bypassResult.publishedDate) 
            : undefined,
          bypassUsed: true,
          bypassMethod: bypassResult.method,
        };
      }
      
      logger.warn(`Paywall bypass failed for: ${url}`);
    }
    
    return null;
  }
  
  /**
   * Check if content appears complete (not truncated by paywall)
   */
  private isContentComplete(content: string): boolean {
    // Heuristics to detect incomplete content
    const minLength = 500; // Minimum reasonable article length
    const paywallIndicators = [
      'subscribe to continue',
      'subscription required',
      'become a member',
      'sign up to read',
      'this article is for subscribers',
      'premium content',
      'paywall',
    ];
    
    if (content.length < minLength) {
      return false;
    }
    
    const lowerContent = content.toLowerCase();
    return !paywallIndicators.some(indicator => lowerContent.includes(indicator));
  }
  
  /**
   * Batch fetch with bypass support
   */
  async fetchMultiple(
    urls: string[],
    options: FetchOptions = {}
  ): Promise<Map<string, EnhancedArticleContent | null>> {
    const results = new Map<string, EnhancedArticleContent | null>();
    
    // Process in parallel with concurrency limit
    const concurrency = 5;
    for (let i = 0; i < urls.length; i += concurrency) {
      const batch = urls.slice(i, i + concurrency);
      const batchResults = await Promise.all(
        batch.map(url => this.fetchWithBypass(url, options))
      );
      
      batch.forEach((url, index) => {
        results.set(url, batchResults[index]);
      });
    }
    
    return results;
  }
}

export default new EnhancedContentFetchingService();
