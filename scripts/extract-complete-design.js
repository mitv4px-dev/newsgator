const puppeteer = require('puppeteer');
const fs = require('fs');

async function extractCompleteDesign() {
  console.log('🚀 Extracting complete design from Framagz...');
  
  const browser = await puppeteer.launch({ headless: 'new' });
  const page = await browser.newPage();
  await page.setViewport({ width: 1920, height: 1080 });
  
  console.log('📡 Loading Framagz...');
  await page.goto('https://framagz.framer.media/', { 
    waitUntil: 'networkidle0',
    timeout: 60000 
  });
  
  await new Promise(resolve => setTimeout(resolve, 5000));
  
  // Extract EVERYTHING
  const completeData = await page.evaluate(() => {
    const result = {
      html: document.documentElement.outerHTML,
      styles: [],
      structure: {},
      measurements: {}
    };
    
    // Get all stylesheets
    Array.from(document.styleSheets).forEach(sheet => {
      try {
        Array.from(sheet.cssRules).forEach(rule => {
          result.styles.push(rule.cssText);
        });
      } catch (e) {
        // Cross-origin stylesheet
      }
    });
    
    // Get inline styles
    document.querySelectorAll('[style]').forEach(el => {
      result.styles.push(`${el.tagName} { ${el.getAttribute('style')} }`);
    });
    
    // Extract structure with exact measurements
    function extractElement(el, depth = 0) {
      if (depth > 5) return null; // Limit depth
      
      const computed = window.getComputedStyle(el);
      const rect = el.getBoundingClientRect();
      
      return {
        tag: el.tagName.toLowerCase(),
        classes: Array.from(el.classList),
        id: el.id,
        text: el.childNodes.length === 1 && el.childNodes[0].nodeType === 3 
          ? el.textContent.trim().substring(0, 100) 
          : '',
        styles: {
          position: computed.position,
          display: computed.display,
          width: computed.width,
          height: computed.height,
          padding: computed.padding,
          margin: computed.margin,
          backgroundColor: computed.backgroundColor,
          color: computed.color,
          fontSize: computed.fontSize,
          fontFamily: computed.fontFamily,
          fontWeight: computed.fontWeight,
          lineHeight: computed.lineHeight,
          letterSpacing: computed.letterSpacing,
          textTransform: computed.textTransform,
          borderRadius: computed.borderRadius,
          boxShadow: computed.boxShadow,
          transform: computed.transform,
          transition: computed.transition
        },
        rect: {
          top: rect.top,
          left: rect.left,
          width: rect.width,
          height: rect.height
        },
        children: Array.from(el.children).slice(0, 10).map(child => extractElement(child, depth + 1)).filter(Boolean)
      };
    }
    
    // Extract main sections
    const header = document.querySelector('header');
    const main = document.querySelector('main') || document.body;
    
    if (header) {
      result.structure.header = extractElement(header);
    }
    
    // Extract first few major sections
    const sections = Array.from(main.children).slice(0, 5);
    result.structure.sections = sections.map(s => extractElement(s)).filter(Boolean);
    
    return result;
  });
  
  // Save everything
  fs.writeFileSync('framagz-complete.json', JSON.stringify(completeData, null, 2));
  fs.writeFileSync('framagz-complete.html', completeData.html);
  fs.writeFileSync('framagz-styles.css', completeData.styles.join('\n\n'));
  
  console.log('✅ Complete extraction done!');
  console.log(`📄 Saved ${completeData.styles.length} CSS rules`);
  console.log(`📦 Extracted structure with ${completeData.structure.sections?.length || 0} sections`);
  
  await browser.close();
}

extractCompleteDesign().catch(console.error);
