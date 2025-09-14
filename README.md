# Micro-Entrepreneur AI Assistant - Complete Setup Guide

## Project Overview

This is a complete AI-powered assistant for insurance micro-entrepreneurs that helps with:
- **AI Marketing Assistant**: Generate targeted advertisements using LLM analysis
- **Customer Relationship Management**: AI-powered customer analysis and follow-up message generation
- **Dashboard**: Business insights and quick actions

## Architecture

- **Backend**: Node.js/Express with TypeScript + Python AI modules
- **Frontend**: Next.js with React and Tailwind CSS
- **Database**: MongoDB for data persistence
- **AI Engine**: Google Gemini API for content generation

## Installation Instructions

### Prerequisites

1. **Node.js** (v18 or higher)
2. **Python 3** (for AI modules)
3. **MongoDB** (local or cloud instance)
4. **pnpm** (recommended package manager)

### Step 1: Clone and Setup Backend

```bash
cd backend

# Install dependencies
pnpm install

# Create .env file (already created)
# Make sure MongoDB is running locally or update MONGODB_URI in .env

# Build TypeScript
npm run build

# Seed the database with sample data
npm run seed

# Start the backend server
npm run dev
```

Backend will be running on http://localhost:3001

### Step 2: Setup Frontend

```bash
cd client

# Install dependencies
pnpm install

# Start the development server
npm run dev
```

Frontend will be running on http://localhost:3000

### Step 3: Python Dependencies

```bash
# Install Python dependencies for AI modules
pip install google-genai

# Make sure Python bridge script has execute permissions
chmod +x backend/python_bridge.py
```

## Features Implemented

### ✅ Core AI Engine
- **Ad Generator**: Creates platform-specific marketing content with image prompts
- **CRM Analyzer**: Analyzes customer conversations and suggests follow-ups
- **Follow-up Generator**: Creates personalized messages for different platforms

### ✅ Backend API
- RESTful API endpoints for all AI functions
- Customer and policy management
- MongoDB integration with proper schemas
- Python-Node.js bridge for AI processing

### ✅ Frontend UI
- Modern, responsive dashboard built with Next.js and Tailwind CSS
- Three main sections:
  - **Dashboard**: Business overview and quick stats
  - **Marketing Assistant**: AI ad generation interface
  - **Customer Manager**: CRM with AI-powered insights

### ✅ Database & Data Management
- Sample customers and policies pre-loaded
- Conversation history tracking
- Analytics and reporting

## API Endpoints

### AI Endpoints
- `POST /api/v1/ai/generate-ad` - Generate marketing advertisements
- `POST /api/v1/ai/generate-image` - Generate images from prompts
- `POST /api/v1/ai/analyze-note` - Analyze customer conversation notes
- `POST /api/v1/ai/generate-followup` - Generate follow-up messages

### Data Management
- `GET /api/v1/data/customers` - Get all customers
- `GET /api/v1/data/customers/:id` - Get specific customer
- `POST /api/v1/data/customers` - Create new customer
- `PUT /api/v1/data/customers/:id` - Update customer
- `POST /api/v1/data/customers/:id/notes` - Add conversation note
- `GET /api/v1/data/policies` - Get all policies
- `POST /api/v1/data/policies` - Create new policy
- `GET /api/v1/data/dashboard` - Get dashboard statistics

## Usage Instructions

### 1. Access the Application
1. Start both backend and frontend servers
2. Navigate to http://localhost:3000
3. Click "Create an Account!/Login" (authentication is simplified for demo)

### 2. Dashboard
- View business statistics
- See top-performing policies
- Access quick actions

### 3. Marketing Assistant
- Fill in campaign settings (platform, length, demographics)
- Add news/updates and current offers
- Click "Generate Advertisement"
- Copy the generated ad caption and image prompt

### 4. Customer Manager
- View customer list on the left
- Click on a customer to see details
- Add conversation notes
- AI will analyze and suggest follow-up actions
- Generate ready-to-send messages for Email/WhatsApp

## Environment Configuration

### Backend (.env)
```
NODE_ENV=development
PORT=3001
MONGODB_URI=mongodb://localhost:27017/ai-assistant
FRONTEND=http://localhost:3000
JWT_SECRET=your-jwt-secret-key-here
GEMINI_API_KEY=AIzaSyAIeZAEGm4EkZ480ajuvGy6lcILlbdf1_8
```

### Frontend (.env.local)
```
NEXT_PUBLIC_API_URL=http://localhost:3001
```

## Troubleshooting

### Common Issues

1. **Python Bridge Not Working**
   - Ensure Python 3 is installed and accessible as `python3`
   - Install required Python packages: `pip install google-genai`

2. **MongoDB Connection Error**
   - Make sure MongoDB is running locally
   - Or update MONGODB_URI to point to your MongoDB instance

3. **API Calls Failing**
   - Ensure backend is running on port 3001
   - Check that proxy API route is working

4. **Gemini API Errors**
   - The provided API key should work for testing
   - If issues persist, get a new key from Google AI Studio

## Development Status

### ✅ Completed Features
- Full AI backend integration
- Complete UI with all three main sections  
- Customer and policy management
- Real-time AI analysis and generation
- Responsive design
- Sample data and seeding

### 🚧 Future Enhancements
- Image generation integration (currently generates prompts only)
- Advanced authentication and user management
- Email/SMS integration for sending follow-ups
- Advanced analytics and reporting
- Mobile app version

## Demo Data

The application includes sample data:
- 5 insurance policies across different categories
- 5 customers with different scenarios (positive, at-risk, etc.)
- Various conversation histories for testing

## Technical Notes

- Python AI modules are accessed via child processes from Node.js
- All AI responses are structured as JSON for easy parsing
- Frontend uses Next.js 15 with React 19 and Tailwind CSS 4
- Backend uses Express with TypeScript and MongoDB with Mongoose
- Error handling and loading states implemented throughout

This completes the Micro-Entrepreneur AI Assistant project with full integration between Python AI modules, Node.js backend, and React frontend!
