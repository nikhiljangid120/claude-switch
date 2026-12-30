# claude-switch

[![CI](https://github.com/nikhiljangid120/claude-switch/actions/workflows/ci.yml/badge.svg)](https://github.com/nikhiljangid120/claude-switch/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Node](https://img.shields.io/badge/Node-%3E%3D18-brightgreen.svg)](https://nodejs.org/)

Zero-dependency local profile switcher for people juggling work, personal, and consulting Claude accounts.

Inspired by community demand on [anthropics/claude-code#18435](https://github.com/anthropics/claude-code/issues/18435) (+1,285 upvotes).

## Why

Switching between a work/team account and a personal account usually means signing out and back in every time (or running separate OS/WSL setups). `claude-switch` snapshots your local config directory into named profiles and swaps them cleanly on disk.

## Features

- Works on Windows, macOS, and Linux (Node.js 18+)
- 100% local: never reads, prints, or uploads credentials
- Auto-saves the active profile before switching
- Zero runtime dependencies

## Quick Start

```bash
# Save your current config directory as a named profile
node bin/claude-switch.mjs save work

# Switch to another saved profile
node bin/claude-switch.mjs use personal

# List profiles and check active one
node bin/claude-switch.mjs list
node bin/claude-switch.mjs current

# Remove a profile
node bin/claude-switch.mjs remove old-account
```

### Example Output

```text
$ claude-switch save work
Saved profile "work" from C:\Users\you\.claude

$ claude-switch list
* work
  personal

$ claude-switch use personal
Switched active profile to "personal"
```

## Optional Environment Variables

- `CLAUDE_CONFIG_DIR`: Target config directory (defaults to `~/.claude`)
- `CLAUDE_SWITCH_HOME`: Where saved profiles live (defaults to `~/.claude-switch`)

## Testing

```bash
npm test
```

## Safety Note

This tool only copies and swaps local config directories on disk. It does not touch Anthropic servers or bypass authentication. Always keep a backup before deleting profiles.

If `claude-switch` saved you time, consider giving the repo a star!
