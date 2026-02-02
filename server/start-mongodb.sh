#!/bin/bash

# Start MongoDB for NewsGator
echo "🚀 Starting MongoDB..."

# Create data directory if it doesn't exist
mkdir -p ./data/db

# Start MongoDB
/usr/local/mongodb/bin/mongod --dbpath ./data/db --port 27017 --bind_ip 127.0.0.1 &

echo "✅ MongoDB started on port 27017"
echo "📊 Data directory: ./data/db"
echo ""
echo "To stop MongoDB, run: pkill mongod"
