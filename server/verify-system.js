#!/usr/bin/env node

/**
 * System Verification Script
 * Checks that all components are working correctly
 */

const mongoose = require('mongoose');

async function verifySystem() {
  console.log('🔍 NewsGator System Verification\n');

  try {
    // 1. Check MongoDB connection
    console.log('1. Checking MongoDB connection...');
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/newsgator');
    console.log('✅ MongoDB connected successfully\n');

    // 2. Check if sources are configured
    console.log('2. Checking news sources...');
    const { FREE_RSS_SOURCES } = require('./src/config/newsSources');
    const enabledSources = FREE_RSS_SOURCES.filter(s => s.enabled);
    console.log(`✅ ${enabledSources.length} sources configured and enabled`);
    
    // Show source breakdown
    const categories = {};
    enabledSources.forEach(source => {
      categories[source.category] = (categories[source.category] || 0) + 1;
    });
    
    console.log('   Source breakdown:');
    Object.entries(categories).forEach(([category, count]) => {
      console.log(`   - ${category}: ${count} sources`);
    });
    console.log('');

    // 3. Check if articles exist
    console.log('3. Checking article database...');
    const Article = require('./src/models/Article').default;
    const articleCount = await Article.countDocuments();
    console.log(`✅ ${articleCount} articles in database\n`);

    // 4. Check recent articles
    if (articleCount > 0) {
      console.log('4. Checking recent articles...');
      const recentArticles = await Article.find()
        .sort({ publishedAt: -1 })
        .limit(5)
        .select('title source.name publishedAt category');
      
      console.log('   Recent articles:');
      recentArticles.forEach(article => {
        const date = new Date(article.publishedAt).toLocaleDateString();
        console.log(`   - [${article.category}] ${article.title.substring(0, 60)}... (${article.source.name}, ${date})`);
      });
      console.log('');
    }

    // 5. Check source health
    console.log('5. Checking source health...');
    const Source = require('./src/models/Source').default;
    const sourceCount = await Source.countDocuments();
    console.log(`✅ ${sourceCount} sources initialized in database\n`);

    console.log('🎉 System verification complete!');
    console.log('\n📋 Summary:');
    console.log(`   - ${enabledSources.length} RSS sources configured`);
    console.log(`   - ${sourceCount} sources in database`);
    console.log(`   - ${articleCount} articles ingested`);
    console.log('\n🚀 Your NewsGator system is ready!');
    console.log('   Frontend: http://localhost:3000');
    console.log('   Backend:  http://localhost:3001');

  } catch (error) {
    console.error('❌ System verification failed:', error.message);
    
    if (error.message.includes('ECONNREFUSED')) {
      console.log('\n💡 Troubleshooting:');
      console.log('   - Make sure MongoDB is running: brew services start mongodb-community');
      console.log('   - Check connection string in .env file');
    }
    
    process.exit(1);
  } finally {
    await mongoose.disconnect();
  }
}

verifySystem();