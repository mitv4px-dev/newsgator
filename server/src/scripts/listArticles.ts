import mongoose from 'mongoose'
import Article from '../models/Article'
import { connectDatabase } from '../config/database'

async function listArticles() {
  try {
    await connectDatabase()
    console.log('Connected to MongoDB')

    const articles = await Article.find({}).limit(5).select('slug title content')
    
    console.log(`Found ${articles.length} articles:`)
    articles.forEach((article, index) => {
      console.log(`\n${index + 1}. Slug: ${article.slug}`)
      console.log(`   Title: ${article.title}`)
      console.log(`   Content length: ${article.content.length} chars`)
      console.log(`   Content preview: "${article.content.substring(0, 100)}..."`)
    })

  } catch (error) {
    console.error('Error:', error)
  } finally {
    await mongoose.connection.close()
    console.log('\nDatabase connection closed')
  }
}

listArticles()