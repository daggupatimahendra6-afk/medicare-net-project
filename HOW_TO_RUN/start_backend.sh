#!/bin/bash

# ============================================================
#  Medicare Intelligence — Backend Starter Script
# ============================================================

BACKEND_DIR="$(cd "$(dirname "$0")/../backend" && pwd)"

echo ""
echo "🏥 Medicare Intelligence — Backend Server"
echo "=========================================="
echo ""

# Check if .NET is installed
if ! command -v dotnet &> /dev/null; then
    echo "❌ ERROR: .NET SDK not found."
    echo "   Please install it from: https://dotnet.microsoft.com/download/dotnet/8.0"
    exit 1
fi

echo "✅ .NET SDK found: $(dotnet --version)"
echo ""

# Check if dotnet-ef is installed
if ! dotnet ef --version &> /dev/null; then
    echo "⚙️  Installing dotnet-ef tools..."
    dotnet tool install --global dotnet-ef
    export PATH="$PATH:$HOME/.dotnet/tools"
fi

echo "📂 Navigating to backend: $BACKEND_DIR"
cd "$BACKEND_DIR"

echo ""
echo "🗄️  Applying database migrations..."
dotnet ef database update

echo ""
echo "🚀 Starting backend server..."
echo "   API:     http://localhost:5000"
echo "   Swagger: http://localhost:5000/swagger"
echo ""
echo "   Press Ctrl+C to stop."
echo ""

dotnet run
