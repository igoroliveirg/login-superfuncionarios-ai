import { readFile, writeFile } from 'node:fs/promises';
import { extname, resolve } from 'node:path';

const [inputArg, outputArg = inputArg] = process.argv.slice(2);

if (!inputArg) {
  throw new Error('Uso: node scripts/embed-design-system-assets.mjs <entrada.html> [saida.html]');
}

const input = resolve(inputArg);
const output = resolve(outputArg);
const root = resolve(input, '..');
const mimeByExtension = new Map([
  ['.svg', 'image/svg+xml'],
  ['.png', 'image/png'],
  ['.jpg', 'image/jpeg'],
  ['.jpeg', 'image/jpeg'],
  ['.webp', 'image/webp'],
]);

const toDataUri = async (assetPath) => {
  const mime = mimeByExtension.get(extname(assetPath).toLowerCase());
  if (!mime) throw new Error(`Formato não suportado: ${assetPath}`);
  const bytes = await readFile(resolve(root, assetPath));
  return `data:${mime};base64,${bytes.toString('base64')}`;
};

let html = await readFile(input, 'utf8');
const glyphPattern = /style="--glyph:url\('([^']+)'\)"/g;
const glyphs = [...html.matchAll(glyphPattern)].map((match) => match[1]);

for (const assetPath of [...new Set(glyphs)]) {
  const dataUri = await toDataUri(assetPath);
  html = html.replaceAll(
    `style="--glyph:url('${assetPath}')"`,
    `data-glyph-source="${assetPath}" style="--glyph:url('${dataUri}')"`,
  );
}

const sourcePattern = /src="(assets\/[^"]+\.(?:svg|png|jpe?g|webp))"/gi;
const sources = [...html.matchAll(sourcePattern)].map((match) => match[1]);

for (const assetPath of [...new Set(sources)]) {
  const dataUri = await toDataUri(assetPath);
  html = html.replaceAll(
    `src="${assetPath}"`,
    `data-asset-source="${assetPath}" src="${dataUri}"`,
  );
}

const inventory = [...new Set([...glyphs, ...sources])].sort();
html = html.replace(
  '</head>',
  `  <!-- Assets embutidos: ${inventory.length}. Este documento funciona sem arquivos externos. -->\n</head>`,
);

await writeFile(output, html);
console.log(JSON.stringify({ output, embeddedAssets: inventory.length }));
