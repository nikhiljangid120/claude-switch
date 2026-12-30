import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const bin = resolve(new URL('../bin/claude-switch.mjs', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
const root = mkdtempSync(join(tmpdir(), 'claude-switch-test-'));
const claudeDir = join(root, 'claude');
const switchHome = join(root, 'switch');
const env = { ...process.env, CLAUDE_CONFIG_DIR: claudeDir, CLAUDE_SWITCH_HOME: switchHome };

function run(...args) {
  return execFileSync(process.execPath, [bin, ...args], { env, encoding: 'utf8' }).trim();
}

try {
  mkdirSync(claudeDir, { recursive: true });
  writeFileSync(join(claudeDir, 'profile.txt'), 'work-account', 'utf8');
  assert.match(run('save', 'work'), /Saved profile "work"/);
  assert.equal(run('current'), 'work');

  writeFileSync(join(claudeDir, 'profile.txt'), 'personal-account', 'utf8');
  assert.match(run('save', 'personal'), /Saved profile "personal"/);
  assert.equal(run('current'), 'personal');

  assert.match(run('use', 'work'), /Switched active profile to "work"/);
  assert.equal(readFileSync(join(claudeDir, 'profile.txt'), 'utf8'), 'work-account');
  assert.equal(run('current'), 'work');

  assert.match(run('list'), /\* work/);
  assert.match(run('use', 'personal'), /Switched active profile to "personal"/);
  assert.equal(readFileSync(join(claudeDir, 'profile.txt'), 'utf8'), 'personal-account');

  assert.match(run('remove', 'work'), /Removed profile "work"/);
  assert.equal(run('list'), '* personal');
  console.log('claude-switch smoke test PASSED');
} finally {
  rmSync(root, { recursive: true, force: true });
}
