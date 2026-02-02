import mongoose from 'mongoose'
import Article from '../models/Article'
import { connectDatabase } from '../config/database'
import dotenv from 'dotenv'

// Load environment variables
dotenv.config({ path: '../.env' })

/**
 * Test database connection and check articles
 */
async function testConnection() {
  try {
    console.log('Testing database connection...')
    console.log('MongoDB URI:', process.env.MONGODB_URI || 'mongodb://localhost:27017/newsgator')
    
    await connectDatabase()
    console.log('✅ Connected to MongoDB')

    // Check connection state
    console.log('Connection state:', mongoose.connection.readyState)
    console.log('Database name:', mongoose.connection.db?.databaseName)

    // Count articles
    const articleCount = await Article.countDocuments()
    console.log(`📊 Total articles: ${articleCount}`)

    if (articleCount > 0) {
      // Get a sample article
      const sampleArticle = await Article.findOne().select('title content source publishedAt')
      console.log('\n📄 Sample article:')
      console.log(`Title: ${sampleArticle?.title}`)
      console.log(`Source: ${sampleArticle?.source.name}`)
      console.log(`Content length: ${sampleArticle?.content.length} chars`)
      console.log(`Published: ${sampleArticle?.publishedAt}`)
    }

    // List collections
    const collections = await mongoose.connection.db?.listCollections().toArray()
    console.log('\n📁 Collections:', collections?.map(c => c.name))

  } catch (error) {
    console.error('❌ Error:', error)
  } finally {
    if (mongoose.connection.readyState === 1) {
      await mongoose.connection.close()
      console.log('\nDatabase connection closed')
    }
  }
}

// Run the script
if (require.main === module) {
  testConnection()
    .then(() => process.exit(0))
    .catch((error) => {
      console.error(error)
      process.exit(1)
    })
}

export default testConnection