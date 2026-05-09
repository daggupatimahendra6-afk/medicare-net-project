#!/bin/bash

# ============================================================
#  Medicare Intelligence — Frontend Starter Script
# ============================================================

FRONTEND_DIR="$(cd "$(dirname "$0")/../frontend" && pwd)"
PORT=8765

echo ""
echo "🏥 Medicare Intelligence — Frontend Server"
echo "==========================================="
echo ""

# Check if Python3 is installed
if ! command -v python3 &> /dev/null; then
    echo "❌ ERROR: Python 3 not found."
    echo "   Please install it from: https://www.python.org/downloads/"
    exit 1
fi

echo "✅ Python found: $(python3 --version)"
echo ""

# Check if port is already in use
if lsof -Pi :$PORT -sTCP:LISTEN -t &> /dev/null; then
    echo "⚠️  WARNING: Port $PORT is already in use."
    echo "   To kill it, run: kill -9 \$(lsof -ti :$PORT)"
    echo ""
fi

echo "📂 Serving frontend from: $FRONTEND_DIR"
cd "$FRONTEND_DIR"

echo ""
echo "🌐 Frontend server starting..."
echo "   Open: http://localhost:$PORT"
echo ""
echo "   Press Ctrl+C to stop."
echo ""

python3 -m http.server $PORT
