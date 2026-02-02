const puppeteer = require('puppeteer');
const fs = require('fs');

async function deepScrapeFramagz() {
  console.log('🚀 Starting deep scrape of Framagz...');
  
  const browser = await puppeteer.launch({ headless: 'new' });
  const page = await browser.newPage();
  await page.setViewport({ width: 1920, height: 1080 });
  
  console.log('📡 Navigating to Framagz...');
  await page.goto('https://framagz.framer.media/', { 
    waitUntil: 'networkidle0',
    timeout: 30000 
  });
  
  console.log('⏳ Waiting for page to fully load...');
  await new Promise(resolve => setTimeout(resolve, 3000));
  
  // Extract comprehensive design data
  const designData = await page.evaluate(() => {
    const data = {
      colors: new Set(),
      fonts: new Set(),
      spacing: {},
      animations: [],
      elements: []
    };
    
    // Helper to get computed styles
    function getStyles(element) {
      const computed = window.getComputedStyle(element);
      return {
        fontFamily: computed.fontFamily,
        fontSize: computed.fontSize,
        fontWeight: computed.fontWeight,
        lineHeight: computed.lineHeight,
        letterSpacing: computed.letterSpacing,
        color: computed.color,
        backgroundColor: computed.backgroundColor,
        padding: computed.padding,
        margin: computed.margin,
        borderRadius: computed.borderRadius,
        display: computed.display,
        position: computed.position,
        width: computed.width,
        height: computed.height,
        transition: computed.transition,
        transform: computed.transform,
        boxShadow: computed.boxShadow
      };
    }
    
    // Capture header
    const header = document.querySelector('header') || document.querySelector('[data-framer-name="Header"]');
    if (header) {
      data.elements.push({
        type: 'header',
        styles: getStyles(header),
        text: header.innerText,
        html: header.outerHTML.substring(0, 500)
      });
    }
    
    // Capture all headings
    document.querySelectorAll('h1, h2, h3, h4, h5, h6').forEach((heading, i) => {
      if (i < 10) { // Limit to first 10
        data.elements.push({
          type: heading.tagName.toLowerCase(),
          styles: getStyles(heading),
          text: heading.innerText.substring(0, 100)
        });
      }
    });
    
    // Capture buttons
    document.querySelectorAll('button, [role="button"]').forEach((btn, i) => {
      if (i < 5) {
        data.elements.push({
          type: 'button',
          styles: getStyles(btn),
          text: btn.innerText
        });
      }
    });
    
    // Capture article cards
    document.querySelectorAll('[data-framer-name*="Card"], article, .card').forEach((card, i) => {
      if (i < 3) {
        data.elements.push({
          type: 'card',
          styles: getStyles(card),
          html: card.outerHTML.substring(0, 300)
        });
      }
    });
    
    // Extract all unique colors
    document.querySelectorAll('*').forEach(el => {
      const styles = window.getComputedStyle(el);
      if (styles.color && styles.color !== 'rgba(0, 0, 0, 0)') {
        data.colors.add(styles.color);
      }
      if (styles.backgroundColor && styles.backgroundColor !== 'rgba(0, 0, 0, 0)') {
        data.colors.add(styles.backgroundColor);
      }
    });
    
    // Extract all unique fonts
    document.querySelectorAll('*').forEach(el => {
      const font = window.getComputedStyle(el).fontFamily;
      if (font) data.fonts.add(font);
    });
    
    return {
      ...data,
      colors: Array.from(data.colors),
      fonts: Array.from(data.fonts)
    };
  });
  
  // Take screenshots
  console.log('📸 Taking screenshots...');
  await page.screenshot({ 
    path: 'framagz-full-page.png', 
    fullPage: true 
  });
  
  await page.screenshot({ 
    path: 'framagz-viewport.png',
    fullPage: false
  });
  
  // Save design data
  fs.writeFileSync(
    'framagz-design-data.json',
    JSON.stringify(designData, null, 2)
  );
  
  console.log('✅ Scraping complete!');
  console.log(`📊 Found ${designData.colors.length} unique colors`);
  console.log(`🔤 Found ${designData.fonts.length} unique fonts`);
  console.log(`📦 Captured ${designData.elements.length} elements`);
  
  await browser.close();
}

deepScrapeFramagz().catch(console.error);
