#!/bin/bash
# Start script for Academia Guardian - Frontend & Backend

echo "🚀 Academia Guardian - Start Script"
echo "===================================="
echo ""
echo "This script will start both frontend and backend servers."
echo ""

# Check if running on Windows (Git Bash or WSL)
if [[ "$OSTYPE" == "msys" || "$OSTYPE" == "win32" ]]; then
    BACKEND_CMD="npm run dev"
    echo "🪟 Detected Windows environment"
else
    echo "🐧 Detected Unix-like environment"
    BACKEND_CMD="npm run dev"
fi

# Color codes
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if .env files exist
echo ""
echo "📋 Checking configuration..."

if [ ! -f "academia-guardian-backend/.env" ]; then
    echo -e "${RED}❌ Backend .env file not found!${NC}"
    echo "   Please run: cp academia-guardian-backend/.env.example academia-guardian-backend/.env"
    echo "   And fill in your Google OAuth credentials"
    exit 1
fi

if [ ! -f "academia-guardian/.env" ]; then
    echo -e "${RED}❌ Frontend .env file not found!${NC}"
    echo "   Please run: cp academia-guardian/.env.example academia-guardian/.env"
    echo "   And fill in your Google Client ID"
    exit 1
fi

echo -e "${GREEN}✅ Configuration files found${NC}"
echo ""

# Start backend
echo "🔧 Starting backend server..."
cd academia-guardian-backend
npm install > /dev/null 2>&1
$BACKEND_CMD &
BACKEND_PID=$!
echo -e "${GREEN}✅ Backend started (PID: $BACKEND_PID)${NC}"
echo "   Backend running at: http://localhost:3000"
echo ""

# Wait a moment for backend to start
sleep 2

# Start frontend
echo "🎨 Starting frontend server..."
cd ../academia-guardian
npm install > /dev/null 2>&1
npm run dev &
FRONTEND_PID=$!
echo -e "${GREEN}✅ Frontend started (PID: $FRONTEND_PID)${NC}"
echo "   Frontend running at: http://localhost:8080"
echo ""

echo "======================================"
echo -e "${GREEN}🎉 Both servers are running!${NC}"
echo ""
echo "Frontend:  http://localhost:8080"
echo "Backend:   http://localhost:3000"
echo ""
echo "Press Ctrl+C to stop both servers"
echo ""

# Cleanup function
cleanup() {
    echo ""
    echo "🛑 Stopping servers..."
    kill $BACKEND_PID 2>/dev/null
    kill $FRONTEND_PID 2>/dev/null
    echo -e "${GREEN}✅ Servers stopped${NC}"
    exit 0
}

# Set trap to cleanup on Ctrl+C
trap cleanup SIGINT

# Wait for both processes
wait
