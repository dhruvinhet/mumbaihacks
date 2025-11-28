#!/bin/bash

# Seed Agent Data Script
# Seeds realistic transaction and client data for testing agents

echo "🌱 Seeding FinWeave Agent Data..."
echo ""

# Check if emulators are running
if ! nc -z localhost 8080 2>/dev/null; then
    echo "❌ Firestore emulator is not running on port 8080"
    echo "Please start the Firebase emulators first:"
    echo "  cd backend && npm run serve"
    exit 1
fi

if ! nc -z localhost 9099 2>/dev/null; then
    echo "❌ Auth emulator is not running on port 9099"
    echo "Please start the Firebase emulators first:"
    echo "  cd backend && npm run serve"
    exit 1
fi

echo "✅ Emulators detected"
echo ""

# Run the seeder
cd backend
FIRESTORE_EMULATOR_HOST=localhost:8080 FIREBASE_AUTH_EMULATOR_HOST=localhost:9099 npm run seed-agents

echo ""
echo "🎉 Done! You can now test the agents with:"
echo "  - Email: test@finweave.com"
echo "  - Password: test123456"
echo ""
echo "Navigate to /agents page in the frontend to see the analysis."
