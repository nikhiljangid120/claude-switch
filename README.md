# claude-switch

Zero-dependency local profile switcher for people juggling work, personal, and consulting Claude accounts.

Inspired by community demand on [anthropics/claude-code#18435](https://github.com/anthropics/claude-code/issues/18435).

## Features

- Works on Windows, macOS, and Linux (Node.js 18+)
- 100% local: never reads, prints, or uploads credentials
- Auto-saves the active profile before switching
- Zero runtime dependencies

## Usage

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

## Optional Environment Variables

- `CLAUDE_CONFIG_DIR`: Target config directory (defaults to `~/.claude`)
- `CLAUDE_SWITCH_HOME`: Where saved profiles live (defaults to `~/.claude-switch`)

## Important Note

This MVP swaps the local config directory on disk. It does not touch Claude servers or bypass authentication. Always make sure you have a backup before deleting profiles.
