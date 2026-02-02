#!/bin/bash

echo "🚀 Installing MongoDB for NewsGator Production System"
echo ""

# Check if we're on macOS
if [[ "$OSTYPE" == "darwin"* ]]; then
    echo "📱 Detected macOS - Installing MongoDB Community Edition"
    
    # Download MongoDB
    echo "⬇️  Downloading MongoDB..."
    curl -O https://fastdl.mongodb.org/osx/mongodb-macos-x86_64-7.0.4.tgz
    
    # Extract
    echo "📦 Extracting MongoDB..."
    tar -zxvf mongodb-macos-x86_64-7.0.4.tgz
    
    # Move to /usr/local
    sudo mkdir -p /usr/local/mongodb
    sudo mv mongodb-macos-x86_64-7.0.4/* /usr/local/mongodb/
    
    # Add to PATH
    echo 'export PATH="/usr/local/mongodb/bin:$PATH"' >> ~/.zshrc
    export PATH="/usr/local/mongodb/bin:$PATH"
    
    # Create data directory
    sudo mkdir -p /usr/local/var/mongodb
    sudo mkdir -p /usr/local/var/log/mongodb
    sudo chown $(whoami) /usr/local/var/mongodb
    sudo chown $(whoami) /usr/local/var/log/mongodb
    
    echo "✅ MongoDB installed successfully!"
    echo ""
    echo "🎯 To start MongoDB:"
    echo "   mongod --dbpath /usr/local/var/mongodb"
    echo ""
    echo "🔄 Reload your terminal or run:"
    echo "   source ~/.zshrc"
    
else
    echo "❌ This script is for macOS. Please install MongoDB manually for your OS."
    echo "Visit: https://docs.mongodb.com/manual/installation/"
fi