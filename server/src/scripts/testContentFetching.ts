import ContentFetchingService from '../services/ContentFetchingService'
import dotenv from 'dotenv'

// Load environment variables
dotenv.config({ path: '../.env' })

async function testContentFetching() {
  try {
    console.log('Testing content fetching...')
    
    // Test with a Nature article
    const natureUrl = 'https://www.nature.com/articles/d41586-025-03833-8'
    console.log(`\nFetching from: ${natureUrl}`)
    
    const content = await ContentFetchingService.fetchArticleContent(natureUrl)
    
    if (content) {
      console.log(`✅ Success!`)
      console.log(`Title: ${content.title}`)
      console.log(`Author: ${content.author}`)
      console.log(`Content length: ${content.content.length} chars`)
      console.log(`Content preview: "${content.content.substring(0, 300)}..."`)
    } else {
      console.log(`❌ Failed to fetch content`)
    }

  } catch (error) {
    console.error('Error:', error)
  }
}

testContentFetching()