// Build every manual in manuals.json into public/solutions/<slug>/.
//
//   node tools/tex2html/build-all.mjs [--force] [slug ...]
//
// Each solutions repo is shallow-cloned (or fetched) into .tex2html-work/ and
// rebuilt only when its HEAD commit changed since the sha recorded in
// public/solutions/manifest.json. --force rebuilds regardless. Exit code 1 if
// any manual failed to build, so CI notices; KaTeX/figure issues inside a
// manual are reported but do not fail the run.

import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';


const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..', '..');
const workDir = path.join(root, '.tex2html-work');
const outRoot = path.join(root, 'public', 'solutions');
const manifestPath = path.join(outRoot, 'manifest.json');

const args = process.argv.slice(2);
const force = args.includes('--force');
const only = args.filter((a) => !a.startsWith('--'));

const manuals = JSON.parse(fs.readFileSync(path.join(here, 'manuals.json'), 'utf8'))
  .filter((m) => !only.length || only.includes(m.slug));
if (!manuals.length) { console.error('no manuals matched'); process.exit(2); }

const manifest = fs.existsSync(manifestPath) ? JSON.parse(fs.readFileSync(manifestPath, 'utf8')) : {};

// A change to the pipeline itself must rebuild every manual, not just a
// change in a repo: hash the tool sources and store it alongside the sha.
const toolHash = (() => {
  const h = createHash('sha256');
  const files = ['build.mjs', 'build-all.mjs', 'manuals.json', 'pdfs.py', ...fs.readdirSync(path.join(here, 'lib')).map((f) => `lib/${f}`)];
  for (const f of files.sort()) h.update(fs.readFileSync(path.join(here, f)));
  return h.digest('hex').slice(0, 12);
})();
// core.longpaths: Meyer's "Chapter N - Title/Chapter N - Title.tex" paths
// exceed the Windows default limit
const git = (cwd, ...a) =>
  execFileSync('git', ['-c', 'core.longpaths=true', ...a], { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] }).trim();

function current(slug, sha) {
  const prev = manifest[slug];
  const folder = path.join(outRoot, slug);
  if (force || prev?.sha !== sha || prev?.tool !== toolHash ||
      !fs.existsSync(path.join(folder, 'index.json'))) return false;
  try {
    const pdf = path.join(folder, 'pdf');
    const { full, chapters } = JSON.parse(fs.readFileSync(path.join(pdf, 'index.json'), 'utf8'));
    return chapters.length > 0 && [full, ...chapters].every(({ file, version }) => {
      const data = fs.readFileSync(path.join(pdf, file));
      return createHash('sha256').update(data).digest('hex').slice(0, 16) === version;
    });
  } catch { return false; }
}

// Cheap scheduled check before installing Pandoc and TeX Live.
if (args.includes('--check')) {
  const needed = force || manuals.some(m => {
    try {
      const sha = git(root, 'ls-remote', '--exit-code', 'https://github.com/' + m.repo + '.git', 'HEAD').split(/\s/)[0];
      return !current(m.slug, sha);
    } catch {
      // Retry inside the per-manual loop so one unavailable repo cannot block the rest.
      console.error(`${m.slug}: could not check HEAD, retrying during the build`);
      return true;
    }
  });
  console.log('needed=' + needed);
  process.exit(0);
}
const { buildManual } = await import('./build.mjs');
fs.mkdirSync(workDir, { recursive: true });
fs.mkdirSync(outRoot, { recursive: true });
const saveManifest = () => fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n');
let failed = 0, unchanged = 0;
const rebuilt = [];

for (const m of manuals) {
  const repoDir = path.join(workDir, m.repo.split('/')[1]);
  const url = `https://github.com/${m.repo}.git`;
  try {
    if (fs.existsSync(path.join(repoDir, '.git'))) {
      git(repoDir, 'fetch', '--depth=1', 'origin', 'HEAD');
      git(repoDir, 'reset', '--hard', 'FETCH_HEAD');
    } else {
      fs.rmSync(repoDir, { recursive: true, force: true });
      git(workDir, 'clone', '--quiet', '--depth=1', url, repoDir);
    }
    const sha = git(repoDir, 'rev-parse', 'HEAD');

    const prev = manifest[m.slug];
    if (current(m.slug, sha)) {
      console.error(`${m.slug}: unchanged (${sha.slice(0, 7)})`);
      unchanged++;
      continue;
    }

    console.error(`${m.slug}: building ${sha.slice(0, 7)}${prev && prev.sha === sha ? ' (pipeline changed)' : ''}`);
    // Reconstruct from individual chapters. A push may contain a newly
    // started chapter even if the editor hasn't updated the merged PDF.
    const merged = path.join(workDir, m.slug + '.tex');
    execFileSync('python3', [path.join(here, 'pdfs.py'), m.slug,
      '--repo', repoDir, '--merged', merged], { cwd: root, stdio: 'inherit' });
    const r = await buildManual({
      merged,
      repoRoot: repoDir,
      doc: m.doc,
      outDir: path.join(outRoot, m.slug),
      figBase: `/solutions/${m.slug}/figs`,
      repo: m.repo,
      preset: m.preset,
    });
    manifest[m.slug] = { sha, tool: toolHash, builtAt: new Date().toISOString(), problems: r.problems, issues: r.errors.length };
    rebuilt.push(m.slug);
  } catch (e) {
    console.error(`${m.slug}: FAILED: ${e.message.split('\n')[0]}`);
    const stderr = e.stderr?.toString().trim();
    if (stderr) console.error('  ' + stderr.split('\n').slice(-5).join('\n  '));
    failed++;
  }
  saveManifest();
}

// A failed HTML build may have already written PDFs or figures. Only stage
// manuals that finished both renderers and received a new manifest entry.
if (process.env.GITHUB_OUTPUT) {
  fs.appendFileSync(process.env.GITHUB_OUTPUT, `rebuilt=${rebuilt.join(' ')}\n`);
}
console.error(`done: ${rebuilt.length} built, ${unchanged} unchanged, ${failed} failed`);
process.exit(failed ? 1 : 0);
