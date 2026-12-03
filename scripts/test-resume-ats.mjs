import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import ts from 'typescript';

const source = await readFile(new URL('../src/lib/resume-ats.ts', import.meta.url), 'utf8');
const { outputText } = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } });
const { analyzeResume, splitAtsKeywords, suggestAtsKeywords } = await import(
  `data:text/javascript;base64,${Buffer.from(outputText).toString('base64')}`
);

const keywords = splitAtsKeywords('JavaScript, Java, C++, C#, Docker, Kubernetes, NodeJS, .NET, JAVASCRIPT');
const report = analyzeResume({
  text: 'Ada Example\nada@example.test | +1 555-123-4567\nEXPERIENCE\nBuilt JavaScript tools with C++ and Docker/Kubernetes.\nSKILLS\nNode.js and CI/CD.',
  label: 'Fixture', format: 'Text',
}, keywords);
assert.deepEqual(report.matched, ['JavaScript', 'C++', 'Docker', 'Kubernetes', 'NodeJS']);
assert.deepEqual(report.missing, ['Java', 'C#', '.NET']);
assert.deepEqual(report.sections, ['Experience', 'Skills']);
assert.equal(report.email, 'ada@example.test');
assert.equal(report.phone, '+1 555-123-4567');

const scanned = analyzeResume({ text: '', format: 'PDF', label: 'Scan', pages: 1, pagesWithoutText: [1] }, ['JavaScript']);
assert.equal(scanned.hasText, false);
assert.equal(scanned.checks[0].status, 'review');
assert.deepEqual(scanned.missing, []);

assert.deepEqual(suggestAtsKeywords('Go to the office. Docker/Kubernetes experience is needed.'), ['Docker', 'Kubernetes']);
assert.deepEqual(suggestAtsKeywords('Experience with Go and Docker/Kubernetes.'), ['Go', 'Docker', 'Kubernetes']);
console.log('Resume ATS regressions passed.');
