#!/usr/bin/env bash
#
# Builds the themes, packages them into a .vsix, and installs it locally.
#
#   ./install.sh              # installs into every editor CLI it can find
#   ./install.sh code cursor  # installs into the ones you name
#
set -euo pipefail
cd "$(dirname "$0")"

echo "==> Building themes"
node build/build.js
node build/icon.js
node build/terminal.js

echo
echo "==> Packaging"
rm -f ./*.vsix
npx --yes @vscode/vsce package \
	--no-dependencies \
	--allow-missing-repository \
	--skip-license >/dev/null
VSIX=$(ls -t ./*.vsix | head -1)
echo "    $VSIX"

if [ "$#" -gt 0 ]; then
	CANDIDATES=("$@")
else
	CANDIDATES=(code cursor code-insiders windsurf codium)
fi

echo
echo "==> Installing"
FOUND=0
for CLI in "${CANDIDATES[@]}"; do
	if command -v "$CLI" >/dev/null 2>&1; then
		"$CLI" --install-extension "$VSIX" --force
		FOUND=$((FOUND + 1))
	fi
done

if [ "$FOUND" -eq 0 ]; then
	echo "    No editor CLI found on PATH."
	echo "    In VS Code run: Shell Command: Install 'code' command in PATH"
	echo "    Or install by hand: Extensions ▸ ⋯ ▸ Install from VSIX… ▸ $VSIX"
	exit 1
fi

echo
echo "Done. Pick a theme with Cmd+K Cmd+T:"
echo "  Killua · Killua (Super Dark) · Killua Godspeed · Killua Godspeed (Super Dark)"
