import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = path.dirname(fileURLToPath(import.meta.url));
const isWin = process.platform === 'win32';

function launch(name, dir) {
  const cwd = path.join(rootDir, dir);
  const child = isWin
    ? spawn('cmd.exe', ['/c', 'npm run dev'], { cwd, stdio: 'inherit' })
    : spawn('npm', ['run', 'dev'], { cwd, stdio: 'inherit' });

  child.on('exit', (code) => {
    if (code && code !== 0) {
      console.error(`[${name}] exited with code ${code}`);
    }
  });

  return child;
}

const backend = launch('backend', 'backend');
const frontend = launch('frontend', 'frontend');

function shutdown() {
  backend.kill();
  frontend.kill();
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
