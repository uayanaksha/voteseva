#!/bin/bash

echo "🚀 Installing Voteseva Landing Page Dependencies..."
echo "=================================================="

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js first."
    echo "Visit: https://nodejs.org/"
    exit 1
fi

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed. Please install npm first."
    exit 1
fi

echo "✅ Node.js version: $(node --version)"
echo "✅ npm version: $(npm --version)"
echo ""

# Install main dependencies
echo "📦 Installing main dependencies..."
npm install next@^14.0.0 react@^18.0.0 react-dom@^18.0.0

# Install UI component dependencies
echo "🎨 Installing UI component dependencies..."
npm install @radix-ui/react-card@^1.0.4
npm install @radix-ui/react-label@^2.0.2
npm install @radix-ui/react-slot@^1.0.2

# Install utility dependencies
echo "🛠️ Installing utility dependencies..."
npm install class-variance-authority@^0.7.0
npm install clsx@^2.0.0
npm install lucide-react@^0.294.0
npm install tailwind-merge@^2.0.0

# Install Tailwind CSS and PostCSS
echo "🎨 Installing Tailwind CSS and PostCSS..."
npm install tailwindcss@^3.3.0
npm install autoprefixer@^10.0.1
npm install postcss@^8.4.31

# Install TypeScript and development dependencies
echo "🔧 Installing TypeScript and development dependencies..."
npm install --save-dev typescript@^5.0.0
npm install --save-dev @types/node@^20.0.0
npm install --save-dev @types/react@^18.0.0
npm install --save-dev @types/react-dom@^18.0.0
npm install --save-dev eslint@^8.0.0
npm install --save-dev eslint-config-next@^14.0.0

echo ""
echo "✅ All dependencies installed successfully!"
echo ""
echo "🎯 Next steps:"
echo "1. Run 'npm run dev' to start the development server"
echo "2. Open http://localhost:3000 in your browser"
echo "3. Start building your Voteseva application!"
echo ""
echo "📋 Available scripts:"
echo "- npm run dev     : Start development server"
echo "- npm run build   : Build for production"
echo "- npm run start   : Start production server"
echo "- npm run lint    : Run ESLint"
