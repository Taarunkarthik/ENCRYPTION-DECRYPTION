import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));
const repositoryRoot = path.resolve(scriptDirectory, '..');
const windows = process.platform === 'win32';

const frontend = spawn(windows ? 'npm.cmd' : 'npm', ['run', 'dev'], {
  cwd: path.join(repositoryRoot, 'frontend'),
  stdio: 'inherit',
  shell: windows,
});
const backend = spawn(path.join(repositoryRoot, 'backend', windows ? 'mvnw.cmd' : 'mvnw'), ['spring-boot:run'], {
  cwd: path.join(repositoryRoot, 'backend'),
  stdio: 'inherit',
  shell: windows,
});

let stopping = false;
const stop = (exitCode = 0) => {
  if (stopping) return;
  stopping = true;
  frontend.kill();
  backend.kill();
  process.exitCode = exitCode;
};

frontend.on('error', (error) => {
  console.error(`Could not start the frontend: ${error.message}`);
  stop(1);
});
backend.on('error', (error) => {
  console.error(`Could not start the backend: ${error.message}`);
  stop(1);
});
frontend.on('exit', (code) => { if (!stopping) stop(code ?? 1); });
backend.on('exit', (code) => { if (!stopping) stop(code ?? 1); });
process.on('SIGINT', () => stop(0));
process.on('SIGTERM', () => stop(0));
