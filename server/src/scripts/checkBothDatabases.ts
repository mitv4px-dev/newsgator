import mongoose from 'mongoose'
import Article from '../models/Article'
import dotenv from 'dotenv'

// Load environment variables
dotenv.config({ path: '../.env' })

/**
 * Check both databases to see where articles are stored
 */
async function checkBothDatabases() {
  try {
    console.log('Checking both databases...\n')

    // Check newsgator database (from .env)
    console.log('1. Checking newsgator database:')
    await mongoose.connect('mongodb://localhost:27017/newsgator')
    console.log('✅ Connected to newsgator database')
    
    const newsgatorCount = await Article.countDocuments()
    console.log(`📊 Articles in newsgator: ${newsgatorCount}`)
    
    if (newsgatorCount > 0) {
      const sample = await Article.findOne().select('title content source')
      console.log(`📄 Sample: "${sample?.title}" (${sample?.content.length} chars)`)
    }
    
    await mongoose.disconnect()
    console.log('Disconnected from newsgator\n')

    // Check news-platform database (default)
    console.log('2. Checking news-platform database:')
    await mongoose.connect('mongodb://localhost:27017/news-platform')
    console.log('✅ Connected to news-platform database')
    
    const newsPlatformCount = await Article.countDocuments()
    console.log(`📊 Articles in news-platform: ${newsPlatformCount}`)
    
    if (newsPlatformCount > 0) {
      const sample = await Article.findOne().select('title content source')
      console.log(`📄 Sample: "${sample?.title}" (${sample?.content.length} chars)`)
    }
    
    await mongoose.disconnect()
    console.log('Disconnected from news-platform')

  } catch (error) {
    console.error('❌ Error:', error)
  }
}

// Run the script
if (require.main === module) {
  checkBothDatabases()
    .then(() => process.exit(0))
    .catch((error) => {
      console.error(error)
      process.exit(1)
    })
}

export default checkBothDatabases