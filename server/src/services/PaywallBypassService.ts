/**
 * PaywallBypassService
 * 
 * IMPORTANT LEGAL NOTICE:
 * This service is provided for EDUCATIONAL and RESEARCH purposes only.
 * 
 * LEGAL CONSIDERATIONS:
 * - Bypassing paywalls may violate Terms of Service agreements
 * - May infringe on copyright and intellectual property rights
 * - Could violate the Computer Fraud and Abuse Act (CFAA) in the US
 * - May breach the Digital Millennium Copyright Act (DMCA)
 * - Different jurisdictions have different laws
 * 
 * ETHICAL CONSIDERATIONS:
 * - Journalism requires funding to survive
 * - Quality reporting depends on subscription revenue
 * - Bypassing paywalls harms independent journalism
 * 
 * RECOMMENDED ALTERNATIVES:
 * - Use official RSS feeds (often provide full content)
 * - Partner with news organizations for API access
 * - Use services like Apple News+ or Google News
 * - Implement a "pay per article" micropayment system
 * - Encourage users to subscribe to quality journalism
 * 
 * USE AT YOUR OWN RISK. The developers are not responsible for any
 * legal consequences arising from the use of this service.
 */

import axios from 'axios';
import * as cheerio from 'cheerio';
import { logger } from '../utils/logger';

interface BypassResult {
  success: boolean;
  content?: string;
  title?: string;
  author?: string;
  publishedDate?: string;
  method?: string;
  error?: string;
}

export class PaywallBypassService {
  private readonly TIMEOUT = 10000;
  
  /**
   * Attempt to bypass paywall using multiple methods
   */
  async bypassPaywall(url: string): Promise<BypassResult> {
    logger.info(`Attempting to bypass paywall for: ${url}`);
    
    // Try methods in order of reliability
    const methods = [
      () => this.tryGoogleCache(url),
      () => this.tryArchiveService(url),
      () => this.tryBotUserAgent(url),
      () => this.tryReaderMode(url),
    ];
    
    for (const method of methods) {
      try {
        const result = await method();
        if (result.success) {
          return result;
        }
      } catch (error) {
        logger.warn(`Bypass method failed: ${error}`);
        continue;
      }
    }
    
    return {
      success: false,
      error: 'All bypass methods failed',
    };
  }
  
  /**
   * Method 1: Try Google Cache
   * Google often has cached versions that bypass paywalls
   */
  private async tryGoogleCache(url: string): Promise<BypassResult> {
    try {
      const cacheUrl = `https://webcache.googleusercontent.com/search?q=cache:${encodeURIComponent(url)}`;
      
      const response = await axios.get(cacheUrl, {
        timeout: this.TIMEOUT,
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        },
      });
      
      const $ = cheerio.load(response.data);
      
      // Remove scripts and styles
      $('script, style, iframe, .paywall, .subscription-wall').remove();
      
      const content = this.extractArticleContent($);
      
      if (content && content.length > 200) {
        return {
          success: true,
          content,
          method: 'google-cache',
          title: $('h1').first().text().trim(),
        };
      }
      
      return { success: false };
    } catch (error) {
      return { success: false };
    }
  }
  
  /**
   * Method 2: Try Archive.org Wayback Machine
   */
  private async tryArchiveService(url: string): Promise<BypassResult> {
    try {
      // Get latest snapshot
      const availabilityUrl = `https://archive.org/wayback/available?url=${encodeURIComponent(url)}`;
      const availabilityResponse = await axios.get(availabilityUrl, {
        timeout: this.TIMEOUT,
      });
      
      const snapshot = availabilityResponse.data?.archived_snapshots?.closest;
      if (!snapshot?.available) {
        return { success: false };
      }
      
      const archiveUrl = snapshot.url;
      const response = await axios.get(archiveUrl, {
        timeout: this.TIMEOUT,
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        },
      });
      
      const $ = cheerio.load(response.data);
      $('script, style, iframe, .paywall, .subscription-wall').remove();
      
      const content = this.extractArticleContent($);
      
      if (content && content.length > 200) {
        return {
          success: true,
          content,
          method: 'archive-org',
          title: $('h1').first().text().trim(),
        };
      }
      
      return { success: false };
    } catch (error) {
      return { success: false };
    }
  }
  
  /**
   * Method 3: Try with Search Engine Bot User-Agent
   * Some sites allow bots to access full content for SEO
   */
  private async tryBotUserAgent(url: string): Promise<BypassResult> {
    try {
      const botUserAgents = [
        'Googlebot/2.1 (+http://www.google.com/bot.html)',
        'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)',
        'facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)',
      ];
      
      for (const userAgent of botUserAgents) {
        const response = await axios.get(url, {
          timeout: this.TIMEOUT,
          headers: {
            'User-Agent': userAgent,
            'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
            'Accept-Language': 'en-US,en;q=0.5',
            'Referer': 'https://www.google.com/',
          },
        });
        
        const $ = cheerio.load(response.data);
        $('script, style, iframe, .paywall, .subscription-wall').remove();
        
        const content = this.extractArticleContent($);
        
        if (content && content.length > 200) {
          return {
            success: true,
            content,
            method: 'bot-user-agent',
            title: $('h1').first().text().trim(),
          };
        }
      }
      
      return { success: false };
    } catch (error) {
      return { success: false };
    }
  }
  
  /**
   * Method 4: Try Reader Mode Extraction
   * Extract content before JavaScript paywall loads
   */
  private async tryReaderMode(url: string): Promise<BypassResult> {
    try {
      const response = await axios.get(url, {
        timeout: this.TIMEOUT,
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        },
      });
      
      const $ = cheerio.load(response.data);
      
      // Remove common paywall elements
      $(
        'script, style, iframe, ' +
        '.paywall, .subscription-wall, .piano-inline-content-wrapper, ' +
        '.tp-modal, .tp-backdrop, [id*="paywall"], [class*="paywall"], ' +
        '[id*="subscription"], [class*="subscription"]'
      ).remove();
      
      const content = this.extractArticleContent($);
      
      if (content && content.length > 200) {
        return {
          success: true,
          content,
          method: 'reader-mode',
          title: $('h1').first().text().trim(),
        };
      }
      
      return { success: false };
    } catch (error) {
      return { success: false };
    }
  }
  
  /**
   * Extract article content using common selectors
   */
  private extractArticleContent($: cheerio.CheerioAPI): string {
    // Try common article selectors
    const selectors = [
      'article',
      '[role="article"]',
      '.article-content',
      '.article-body',
      '.post-content',
      '.entry-content',
      '.story-body',
      'main article',
      '#article-content',
    ];
    
    for (const selector of selectors) {
      const element = $(selector);
      if (element.length > 0) {
        const text = element.text().trim();
        if (text.length > 200) {
          return text;
        }
      }
    }
    
    // Fallback: get all paragraphs
    const paragraphs = $('p')
      .map((_, el) => $(el).text().trim())
      .get()
      .filter(text => text.length > 50);
    
    return paragraphs.join('\n\n');
  }
  
  /**
   * Check if URL is likely behind a paywall
   */
  isLikelyPaywalled(url: string): boolean {
    const paywallDomains = [
      'nytimes.com',
      'wsj.com',
      'washingtonpost.com',
      'ft.com',
      'economist.com',
      'bloomberg.com',
      'medium.com',
      'substack.com',
    ];
    
    return paywallDomains.some(domain => url.includes(domain));
  }
}

export default new PaywallBypassService();
