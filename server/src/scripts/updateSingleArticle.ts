import mongoose from 'mongoose'
import Article from '../models/Article'
import ContentFetchingService from '../services/ContentFetchingService'
import { connectDatabase } from '../config/database'

async function updateSingleArticle() {
  try {
    await connectDatabase()
    console.log('Connected to MongoDB')

    // Get the specific article we've been testing
    const article = await Article.findOne({ 
      slug: 'economic-inequality-does-not-equate-to-poor-well-being-or-mental-health' 
    })

    if (!article) {
      console.log('Article not found')
      return
    }

    console.log(`Current article content length: ${article.content.length} chars`)
    console.log(`Current content: "${article.content.substring(0, 200)}..."`)

    // Try to fetch full content from Nature
    const natureUrl = `https://www.nature.com/articles/d41586-025-03833-8`
    console.log(`\nFetching full content from: ${natureUrl}`)

    const fetchedContent = await ContentFetchingService.fetchArticleContent(natureUrl)
    
    if (fetchedContent && fetchedContent.content) {
      console.log(`\nFetched content length: ${fetchedContent.content.length} chars`)
      console.log(`Fetched content preview: "${fetchedContent.content.substring(0, 200)}..."`)
      
      if (fetchedContent.content.length > article.content.length) {
        // Update the article
        article.content = fetchedContent.content
        article.summary = generateSummary(fetchedContent.content)
        article.excerpt = generateExcerpt(fetchedContent.content)
        
        if (fetchedContent.author && fetchedContent.author !== 'Unknown') {
          article.author = fetchedContent.author
        }

        await article.save()
        console.log(`\n✅ Article updated successfully!`)
        console.log(`New content length: ${article.content.length} chars`)
      } else {
        console.log(`\n⚠️ Fetched content is not longer than existing content`)
      }
    } else {
      console.log(`\n❌ Failed to fetch content`)
    }

  } catch (error) {
    console.error('Error:', error)
  } finally {
    await mongoose.connection.close()
    console.log('\nDatabase connection closed')
  }
}

function generateSummary(content: string): string {
  const cleaned = content.replace(/<[^>]*>/g, '').trim()
  return cleaned.substring(0, 300).trim() + (cleaned.length > 300 ? '...' : '')
}

function generateExcerpt(content: string): string {
  const cleaned = content.replace(/<[^>]*>/g, '').trim()
  return cleaned.substring(0, 150).trim() + (cleaned.length > 150 ? '...' : '')
}

updateSingleArticle()