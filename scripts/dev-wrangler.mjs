import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = process.cwd();
const configPath = resolve(root, '.output', 'server', 'wrangler.json');
const envFilePath = resolve(root, '.dev.vars');

if (!existsSync(configPath)) {
  console.error('Missing Wrangler config. Run `npm run build` first.');
  process.exit(1);
}

if (!existsSync(envFilePath)) {
  console.error('Missing root .dev.vars file for local Supabase settings.');
  process.exit(1);
}

const npmCliPath = process.env.npm_execpath;
if (!npmCliPath) {
  console.error('Run this command with `npm run dev:wrangler`.');
  process.exit(1);
}

const npxCliPath = resolve(dirname(npmCliPath), 'npx-cli.js');
if (!existsSync(npxCliPath)) {
  console.error("Could not locate npm's npx launcher.");
  process.exit(1);
}

const child = spawn(
  process.execPath,
  [npxCliPath, 'wrangler', 'dev', '--config', configPath, '--env-file', envFilePath],
  {
    cwd: root,
    stdio: 'inherit',
  },
);

child.on('error', error => {
  console.error('Could not start Wrangler:', error);
  process.exitCode = 1;
});

child.on('exit', (code, signal) => {
  process.exitCode = signal ? 1 : (code ?? 1);
});
