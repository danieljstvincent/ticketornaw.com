#!/bin/bash
# Optional: Setup local virtual environment for IDE support
# This is NOT required - Docker handles all dependencies

set -e

echo "Creating virtual environment for IDE support..."
python3 -m venv venv

echo "Activating virtual environment..."
source venv/bin/activate

echo "Installing dependencies..."
pip install --upgrade pip
pip install -r requirements.txt

echo ""
echo "✅ Virtual environment created!"
echo ""
echo "To activate it, run:"
echo "  source venv/bin/activate"
echo ""
echo "Note: This is optional. Docker handles all dependencies at runtime."
echo "The # type: ignore comments in the code handle linter warnings."

