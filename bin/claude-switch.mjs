#!/usr/bin/env node
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  cpSync,
  writeFileSync,
} from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

const PROFILE_NAME_RE = /^[a-zA-Z0-9][a-zA-Z0-9_-]{0,31}$/;

function getPaths() {
  const home = process.env.CLAUDE_SWITCH_HOME || join(homedir(), '.claude-switch');
  const claudeDir = process.env.CLAUDE_CONFIG_DIR || join(homedir(), '.claude');
  const profilesDir = join(home, 'profiles');
  const stateFile = join(home, 'state.json');
  return { home, claudeDir, profilesDir, stateFile };
}

function loadState(stateFile) {
  if (!existsSync(stateFile)) return { active: null };
  try {
    return JSON.parse(readFileSync(stateFile, 'utf8'));
  } catch {
    return { active: null };
  }
}

function saveState(stateFile, home, state) {
  mkdirSync(home, { recursive: true });
  writeFileSync(stateFile, JSON.stringify(state, null, 2) + '\n', 'utf8');
}

function assertValidName(name) {
  if (!name || !PROFILE_NAME_RE.test(name)) {
    throw new Error('Profile name must be 1 to 32 chars using letters, numbers, "-" or "_".');
  }
}

function listCredentialEntries(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir);
}

function copyDirContents(src, dest) {
  mkdirSync(dest, { recursive: true });
  for (const entry of readdirSync(src)) {
    cpSync(join(src, entry), join(dest, entry), { recursive: true, force: true });
  }
}

function clearDir(dir) {
  if (!existsSync(dir)) return;
  for (const entry of readdirSync(dir)) {
    rmSync(join(dir, entry), { recursive: true, force: true });
  }
}

function usage() {
  console.log(`claude-switch - Local profile switcher for Claude configs

Usage:
  claude-switch save <name>     Snapshot current config into a named profile
  claude-switch use <name>      Swap active config to a saved profile (auto-saves current)
  claude-switch list            List saved profiles
  claude-switch current         Print active profile name
  claude-switch remove <name>   Delete a saved profile

Environment overrides:
  CLAUDE_CONFIG_DIR   Target Claude config directory (default: ~/.claude)
  CLAUDE_SWITCH_HOME  Profile storage directory (default: ~/.claude-switch)

Note: Runs 100% locally. Never reads, prints, or uploads credentials.`);
}

function main() {
  const [cmd, name] = process.argv.slice(2);
  const { home, claudeDir, profilesDir, stateFile } = getPaths();
  mkdirSync(profilesDir, { recursive: true });

  if (!cmd || cmd === '-h' || cmd === '--help') {
    usage();
    return;
  }

  if (cmd === 'save') {
    assertValidName(name);
    if (!existsSync(claudeDir) || listCredentialEntries(claudeDir).length === 0) {
      throw new Error(`No config files found in ${claudeDir}`);
    }
    const target = join(profilesDir, name);
    rmSync(target, { recursive: true, force: true });
    copyDirContents(claudeDir, target);
    saveState(stateFile, home, { active: name, updatedAt: new Date().toISOString() });
    console.log(`Saved profile "${name}" from ${claudeDir}`);
    return;
  }

  if (cmd === 'use') {
    assertValidName(name);
    const target = join(profilesDir, name);
    if (!existsSync(target)) {
      throw new Error(`Profile "${name}" does not exist. Run "claude-switch list" to see profiles.`);
    }
    const state = loadState(stateFile);
    if (state.active && state.active !== name && existsSync(claudeDir)) {
      const prevDir = join(profilesDir, state.active);
      rmSync(prevDir, { recursive: true, force: true });
      copyDirContents(claudeDir, prevDir);
    } else if (!state.active && existsSync(claudeDir) && listCredentialEntries(claudeDir).length > 0) {
      const backupDir = join(profilesDir, '_backup_before_switch');
      rmSync(backupDir, { recursive: true, force: true });
      copyDirContents(claudeDir, backupDir);
    }
    mkdirSync(claudeDir, { recursive: true });
    clearDir(claudeDir);
    copyDirContents(target, claudeDir);
    saveState(stateFile, home, { active: name, updatedAt: new Date().toISOString() });
    console.log(`Switched active profile to "${name}"`);
    return;
  }

  if (cmd === 'list') {
    const state = loadState(stateFile);
    const profiles = readdirSync(profilesDir).sort();
    if (profiles.length === 0) {
      console.log('No saved profiles yet. Run "claude-switch save <name>".');
      return;
    }
    for (const p of profiles) {
      const marker = p === state.active ? '* ' : '  ';
      console.log(`${marker}${p}`);
    }
    return;
  }

  if (cmd === 'current') {
    const state = loadState(stateFile);
    console.log(state.active || 'none');
    return;
  }

  if (cmd === 'remove') {
    assertValidName(name);
    const target = join(profilesDir, name);
    if (!existsSync(target)) {
      throw new Error(`Profile "${name}" does not exist.`);
    }
    rmSync(target, { recursive: true, force: true });
    const state = loadState(stateFile);
    if (state.active === name) {
      saveState(stateFile, home, { active: null, updatedAt: new Date().toISOString() });
    }
    console.log(`Removed profile "${name}"`);
    return;
  }

  throw new Error(`Unknown command "${cmd}". Run "claude-switch --help".`);
}

try {
  main();
} catch (err) {
  console.error(`Error: ${err.message}`);
  process.exit(1);
}
