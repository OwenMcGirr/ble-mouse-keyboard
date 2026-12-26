import { build } from 'esbuild';
import { mkdir, readFile, writeFile } from 'node:fs/promises';

const bundle = await build({
  stdin: {
    contents:
      "import { createRoot } from 'react-dom/client'; import Home from './app/page'; createRoot(document.querySelector('#root')).render(<Home/>);",
    loader: 'tsx',
    resolveDir: process.cwd(),
  },
  bundle: true,
  minify: true,
  write: false,
  jsx: 'automatic',
  define: { 'process.env.NODE_ENV': '"production"' },
});
const css = await readFile('app/globals.css', 'utf8');
await mkdir('out', { recursive: true });
await writeFile(
  'out/Controller.html',
  `<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Mouse &amp; Keyboard</title><style>${css}</style>
<div id="root"></div><script>${bundle.outputFiles[0].text.replace(/<\/script/gi, '<\\/script')}</script></html>`,
);
