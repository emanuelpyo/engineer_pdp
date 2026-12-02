#!/usr/bin/env node
/*
 * Precompile public/app/app.jsx menjadi public/app/app.js memakai Babel
 * Standalone yang sudah ada di public/vendor (tanpa dependency atau Vite baru).
 *
 * Jalankan: node scripts/build-app.cjs
 */
const fs = require('fs');
const path = require('path');
const Module = require('module');

const root = path.resolve(__dirname, '..');
const babelPath = path.join(root, 'public/vendor/babel.min.js');
const inputPath = path.join(root, 'public/app/app.jsx');
const outputPath = path.join(root, 'public/app/app.js');

function loadBabel() {
  const loader = new Module(babelPath, module);
  loader.filename = babelPath;
  loader.paths = Module._nodeModulePaths(path.dirname(babelPath));
  loader._compile(fs.readFileSync(babelPath, 'utf8'), babelPath);
  return loader.exports;
}

const Babel = loadBabel();
const source = fs.readFileSync(inputPath, 'utf8');
const result = Babel.transform(source, {
  filename: 'app.jsx',
  presets: ['react'],
  compact: false,
  comments: true,
});

if (!result || typeof result.code !== 'string' || result.code.length === 0) {
  throw new Error('Babel tidak menghasilkan output.');
}

fs.writeFileSync(outputPath, result.code + '\n');
console.log(`built ${path.relative(root, outputPath)} (${result.code.length} bytes)`);
