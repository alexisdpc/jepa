import { copyFile, lstat, mkdir, realpath, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { files, root } from './check.mjs';

const output = join(root, 'dist');
const marker = join(output, '.nojekyll');
const previous = await lstat(output).catch(error => {
  if (error.code !== 'ENOENT') throw error;
});
if (previous) {
  if (previous.isSymbolicLink() || await realpath(output) !== output || !(await lstat(marker)).isFile()) {
    throw new Error('Refusing to replace an unrecognized dist directory.');
  }
  await rm(output, { recursive: true });
}
await mkdir(output);
await writeFile(marker, '');
for (const file of files) {
  const dest = join(output, file);
  await mkdir(dirname(dest), { recursive: true });
  await copyFile(join(root, file), dest);
}
console.log('Prepared %d website files in dist/.', files.size);
