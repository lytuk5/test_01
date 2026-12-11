import { writeFile } from 'node:fs/promises';
import { build } from 'vite';

const result = await build({ build: { write: false } });
const styles = result.output.filter(
  (asset) => asset.type === 'asset' && asset.fileName.endsWith('.css'),
);
if (styles.length !== 1) throw new Error('Expected one shared CSS asset');

await writeFile(new URL('../styles.css', import.meta.url), styles[0].source);
