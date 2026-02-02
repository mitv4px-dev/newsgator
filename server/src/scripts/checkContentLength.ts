import mongoose from 'mongoose'
import Article from '../models/Article'
import { connectDatabase } from '../config/database'

async function checkContentLength() {
  try {
    await connectDatabase()
    console.log('Connected to MongoDB')

    // Get a few articles to check their content length
    const articles = await Article.find({}).limit(10).select('title content')

    console.log('Article content lengths:')
    articles.forEach((article, index) => {
      console.log(`${index + 1}. "${article.title.substring(0, 50)}..." - ${article.content.length} chars`)
      console.log(`   Content preview: "${article.content.substring(0, 100)}..."`)
      console.log('')
    })

  } catch (error) {
    console.error('Error:', error)
  } finally {
    await mongoose.connection.close()
  }
}

checkContentLength()