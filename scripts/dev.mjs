import { spawn, spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const launch = join(root, 'scripts', 'launch.py');
const isWindows = process.platform === 'win32';

const candidates = isWindows
  ? [
      { command: 'py', args: ['-3'] },
      { command: 'python', args: [] },
      { command: 'python3', args: [] },
    ]
  : [
      { command: 'python3', args: [] },
      { command: 'python3.12', args: [] },
      { command: 'python3.11', args: [] },
      { command: 'python3.13', args: [] },
      { command: 'python3.14', args: [] },
      { command: 'python', args: [] },
    ];

const versionCheck = 'import sys; sys.exit(sys.version_info < (3, 11))';
const python = candidates.find((candidate) => {
  const result = spawnSync(candidate.command, [...candidate.args, '-c', versionCheck], {
    stdio: 'ignore',
  });
  return !result.error && result.status === 0;
});

if (!python) {
  console.error('Install Python 3.11+ with venv support.');
  process.exit(1);
}

const child = spawn(python.command, [...python.args, launch, ...process.argv.slice(2)], {
  cwd: root,
  stdio: 'inherit',
  // Own process group on Unix so a terminal Ctrl+C reaches this wrapper
  // once and is forwarded once, instead of also hitting launch.py directly.
  detached: !isWindows,
});

let stopping = false;
function forward(signal) {
  if (stopping || child.exitCode !== null || child.signalCode !== null) return;
  stopping = true;
  child.kill(signal);
}

for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP']) {
  process.on(signal, () => forward(signal));
}

child.on('error', (error) => {
  console.error(error.message);
  process.exit(1);
});

child.on('exit', (code, signal) => {
  if (signal) {
    process.removeAllListeners(signal);
    process.kill(process.pid, signal);
    return;
  }
  process.exit(code ?? 0);
});
