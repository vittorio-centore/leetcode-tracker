#!/bin/bash

echo "🚀 Setting up LeetCode Tracker development environment..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+ first."
    exit 1
fi

# Check Node.js version
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "❌ Node.js version 18+ is required. Current version: $(node -v)"
    exit 1
fi

echo "✅ Node.js version: $(node -v)"

# Install frontend dependencies
echo "📦 Installing frontend dependencies..."
cd frontend
npm install

if [ $? -eq 0 ]; then
    echo "✅ Frontend dependencies installed successfully"
else
    echo "❌ Failed to install frontend dependencies"
    exit 1
fi

# Install additional Tailwind dependencies
echo "🎨 Installing Tailwind CSS dependencies..."
npm install -D tailwindcss-animate

# Create environment file
echo "🔧 Creating environment configuration..."
cat > .env.local << EOF
# Frontend Environment Variables
VITE_APP_NAME=LeetCode Tracker
VITE_APP_VERSION=0.0.0

# Backend Configuration (choose one)
# Firebase
VITE_FIREBASE_API_KEY=your_api_key_here
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id

# Supabase (alternative)
# VITE_SUPABASE_URL=your_supabase_url
# VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
EOF

echo "✅ Environment file created (.env.local)"

# Return to root
cd ..

echo ""
echo "🎉 Development environment setup complete!"
echo ""
echo "Next steps:"
echo "1. Configure your backend (Firebase or Supabase)"
echo "2. Update .env.local with your credentials"
echo "3. Run 'cd frontend && npm run dev' to start development"
echo ""
echo "📚 Check docs/ARCHITECTURE.md for detailed setup instructions"
echo "🔗 Backend configs are in the backend/ folder" 