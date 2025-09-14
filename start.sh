#!/bin/bash

# AI Insurance Assistant - Startup Script
# This script starts both the backend and frontend servers

echo "🚀 Starting AI Insurance Assistant..."
echo "========================================"

# Colors for better output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to check if a port is in use
check_port() {
    local port=$1
    if lsof -Pi :$port -sTCP:LISTEN -t >/dev/null 2>&1; then
        return 0  # Port is in use
    else
        return 1  # Port is free
    fi
}

# Function to kill process on port
kill_port() {
    local port=$1
    echo -e "${YELLOW}Killing existing process on port $port...${NC}"
    lsof -ti:$port | xargs kill -9 2>/dev/null || true
    sleep 2
}

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo -e "${RED}❌ Node.js is not installed. Please install Node.js first.${NC}"
    exit 1
fi

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo -e "${RED}❌ npm is not installed. Please install npm first.${NC}"
    exit 1
fi

# Check if Python 3 is installed (for AI processing)
if ! command -v python3 &> /dev/null; then
    echo -e "${YELLOW}⚠️  Python 3 is not installed. AI features may not work.${NC}"
fi

echo -e "${BLUE}📋 System Requirements Check:${NC}"
echo "Node.js version: $(node --version)"
echo "npm version: $(npm --version)"
if command -v python3 &> /dev/null; then
    echo "Python version: $(python3 --version)"
fi
echo ""

# Check and kill existing processes on ports 3001 and 3002
if check_port 3001; then
    echo -e "${YELLOW}⚠️  Port 3001 is already in use.${NC}"
    kill_port 3001
fi

if check_port 3002; then
    echo -e "${YELLOW}⚠️  Port 3002 is already in use.${NC}"
    kill_port 3002
fi

# Navigate to project root
PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$PROJECT_ROOT"

echo -e "${BLUE}� Project Directory: $PROJECT_ROOT${NC}"
echo ""

# Install backend dependencies if needed
echo -e "${BLUE}🔧 Setting up Backend...${NC}"
cd backend

if [ ! -d "node_modules" ]; then
    echo -e "${YELLOW}Installing backend dependencies...${NC}"
    npm install
    if [ $? -ne 0 ]; then
        echo -e "${RED}❌ Failed to install backend dependencies${NC}"
        exit 1
    fi
fi

# Build backend
echo -e "${YELLOW}Building backend...${NC}"
npm run build
if [ $? -ne 0 ]; then
    echo -e "${RED}❌ Backend build failed${NC}"
    exit 1
fi

# Install frontend dependencies if needed
echo -e "${BLUE}🔧 Setting up Frontend...${NC}"
cd ../client

if [ ! -d "node_modules" ]; then
    echo -e "${YELLOW}Installing frontend dependencies...${NC}"
    npm install
    if [ $? -ne 0 ]; then
        echo -e "${RED}❌ Failed to install frontend dependencies${NC}"
        exit 1
    fi
fi

# Create .env.local if it doesn't exist
if [ ! -f ".env.local" ]; then
    echo -e "${YELLOW}Creating .env.local file...${NC}"
    echo "NEXT_PUBLIC_API_URL=http://localhost:3002" > .env.local
fi

echo ""
echo -e "${GREEN}✅ Setup completed successfully!${NC}"
echo ""

# Start backend server
echo -e "${BLUE}🚀 Starting Backend Server (Port 3002)...${NC}"
cd "$PROJECT_ROOT/backend"

# Start backend in background with log file
PORT=3002 npm run dev > ../backend.log 2>&1 &
BACKEND_PID=$!

# Wait a moment for backend to start
sleep 3

# Check if backend started successfully
if ! check_port 3002; then
    echo -e "${RED}❌ Backend server failed to start on port 3002${NC}"
    echo -e "${RED}Check backend.log for details:${NC}"
    tail -10 "$PROJECT_ROOT/backend.log"
    exit 1
fi

echo -e "${GREEN}✅ Backend server started successfully${NC}"

# Start frontend server
echo -e "${BLUE}🚀 Starting Frontend Server (Port 3001)...${NC}"
cd "$PROJECT_ROOT/client"

# Start frontend in background with log file
PORT=3001 npm run dev > ../frontend.log 2>&1 &
FRONTEND_PID=$!

# Wait a moment for frontend to start
sleep 5

# Check if frontend started successfully
if ! check_port 3001; then
    echo -e "${RED}❌ Frontend server failed to start on port 3001${NC}"
    echo -e "${RED}Check frontend.log for details:${NC}"
    tail -10 "$PROJECT_ROOT/frontend.log"
    kill $BACKEND_PID 2>/dev/null
    exit 1
fi

echo -e "${GREEN}✅ Frontend server started successfully${NC}"
echo ""

# Display success information
echo -e "${GREEN}🎉 AI Insurance Assistant is now running!${NC}"
echo "========================================"
echo -e "${BLUE}� Frontend (UI):${NC} http://localhost:3001"
echo -e "${BLUE}� Backend (API):${NC} http://localhost:3002"
echo ""
echo -e "${YELLOW}� Available Pages:${NC}"
echo "  • Dashboard: http://localhost:3001/ai-assistant"
echo "  • Marketing Assistant: http://localhost:3001/ai-assistant (Marketing Assistant tab)"
echo "  • Customer Manager: http://localhost:3001/ai-assistant (Customer Manager tab)"
echo "  • Analytics: http://localhost:3001/ai-assistant (Analytics tab)"
echo ""
echo -e "${YELLOW}📋 Process Information:${NC}"
echo "  • Backend PID: $BACKEND_PID"
echo "  • Frontend PID: $FRONTEND_PID"
echo "  • Log files: backend.log, frontend.log"
echo ""
echo -e "${BLUE}ℹ️  To stop the servers:${NC}"
echo "  • Press Ctrl+C or run: ./stop.sh"
echo "  • Or kill processes: kill $BACKEND_PID $FRONTEND_PID"
echo ""

# Create stop script
cat > "$PROJECT_ROOT/stop.sh" << 'EOF'
#!/bin/bash

# AI Insurance Assistant - Stop Script

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${YELLOW}🛑 Stopping AI Insurance Assistant...${NC}"

# Kill processes on ports 3001 and 3002
if lsof -Pi :3001 -sTCP:LISTEN -t >/dev/null 2>&1; then
    echo -e "${YELLOW}Stopping frontend server (port 3001)...${NC}"
    lsof -ti:3001 | xargs kill -9 2>/dev/null || true
fi

if lsof -Pi :3002 -sTCP:LISTEN -t >/dev/null 2>&1; then
    echo -e "${YELLOW}Stopping backend server (port 3002)...${NC}"
    lsof -ti:3002 | xargs kill -9 2>/dev/null || true
fi

sleep 2

echo -e "${GREEN}✅ AI Insurance Assistant stopped successfully${NC}"
EOF

chmod +x "$PROJECT_ROOT/stop.sh"

# Function to handle script termination
cleanup() {
    echo ""
    echo -e "${YELLOW}🛑 Shutting down servers...${NC}"
    kill $BACKEND_PID 2>/dev/null
    kill $FRONTEND_PID 2>/dev/null
    sleep 2
    echo -e "${GREEN}✅ Servers stopped${NC}"
    exit 0
}

# Set up trap to catch Ctrl+C
trap cleanup SIGINT SIGTERM

# Keep script running and show live status
echo -e "${BLUE}📊 Server Status (Press Ctrl+C to stop):${NC}"
echo "----------------------------------------"

while true; do
    # Check server status
    if check_port 3002 && check_port 3001; then
        echo -e "\r${GREEN}✅ Both servers running${NC} | Backend: ✅ | Frontend: ✅ | $(date '+%H:%M:%S')"
    elif check_port 3002; then
        echo -e "\r${YELLOW}⚠️  Backend only${NC}      | Backend: ✅ | Frontend: ❌ | $(date '+%H:%M:%S')"
    elif check_port 3001; then
        echo -e "\r${YELLOW}⚠️  Frontend only${NC}     | Backend: ❌ | Frontend: ✅ | $(date '+%H:%M:%S')"
    else
        echo -e "\r${RED}❌ Both servers down${NC}   | Backend: ❌ | Frontend: ❌ | $(date '+%H:%M:%S')"
    fi
    
    sleep 5
done
