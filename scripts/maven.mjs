import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));
const repositoryRoot = path.resolve(scriptDirectory, '..');
const backendDirectory = path.join(repositoryRoot, 'backend');
const windows = process.platform === 'win32';
const wrapper = path.join(backendDirectory, windows ? 'mvnw.cmd' : 'mvnw');
const result = spawnSync(wrapper, process.argv.slice(2), {
  cwd: backendDirectory,
  stdio: 'inherit',
  shell: windows,
});

if (result.error) {
  console.error(`Could not start the Maven wrapper: ${result.error.message}`);
  process.exit(1);
}

process.exit(result.status ?? 1);
