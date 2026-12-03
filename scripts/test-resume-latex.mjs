import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { TexEngine, unpackTarGz } from 'glyphtex-engine';
import ts from 'typescript';

const templates = await readFile(new URL('../src/app/pdftools/resume-generator/resume-templates.ts', import.meta.url), 'utf8');
const { outputText } = ts.transpileModule(templates, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } });
const { RESUME_TEMPLATES, addResumeTemplateCredit, migrateSavedResumeTemplate } = await import(
  `data:text/javascript;base64,${Buffer.from(outputText).toString('base64')}`
);

const asset = (name) => readFile(new URL(import.meta.resolve(`glyphtex-engine/${name}`)));
const engine = await TexEngine.load(await asset('wasm'));
for (const name of ['bundle', 'packs/pack-writing.tar.gz', 'packs/pack-template-helpers.tar.gz', 'packs/pack-fonts-latinmodern.tar.gz']) {
  engine.addFiles(await unpackTarGz(await asset(name)));
}

for (const template of RESUME_TEMPLATES) {
  engine.clearOutputs();
  engine.addFile('resume.tex', template.source);
  const result = engine.compile({ entry: 'resume.tex' });
  assert(['spotless', 'warnings'].includes(result.status), JSON.stringify(result.diagnostics));
  assert.equal(Buffer.from(engine.pdf()).subarray(0, 5).toString(), '%PDF-');
}

const sample = RESUME_TEMPLATES[0].source;
const notice = await readFile(new URL('../public/third-party-notices/jakes-resume.txt', import.meta.url), 'utf8');
const mit = notice.slice(notice.indexOf('MIT License')).trim();
assert(sample.includes(mit.split(/\r?\n/).map((line) => line ? `% ${line}` : '%').join('\n')));
assert.equal(addResumeTemplateCredit(sample), sample);

const legacy = sample.replace(
  /% Adapted from https:\/\/github\.com\/jakegut\/resume[\s\S]*?(?=\n%-------------------------)/,
  '% Based on the popular open-source template',
);
assert.equal(addResumeTemplateCredit(legacy), sample);
assert(addResumeTemplateCredit(legacy.replaceAll('\n', '\r\n')).includes('% Copyright (c) 2020 Jake Gutierrez'));
assert.equal(migrateSavedResumeTemplate(legacy + '\n% Custom notes'), sample + '\n% Custom notes');
assert.equal(migrateSavedResumeTemplate(legacy.replace('\\usepackage{color}', '\\usepackage[usenames,dvipsnames]{color}')), sample);
const saved = sample.replace('\\usepackage{color}', '\\usepackage[usenames,dvipsnames]{color}');
assert.equal(migrateSavedResumeTemplate(saved), sample);
assert.equal(migrateSavedResumeTemplate(saved + '\n% Custom notes'), saved + '\n% Custom notes');
console.log('All shipped LaTeX resume templates compile successfully.');
