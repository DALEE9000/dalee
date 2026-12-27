// TikZ pictures: pandoc drops a tikzpicture environment and KaTeX cannot draw
// one, so each is compiled by LaTeX itself and handed to the ordinary figure
// pipeline as a PDF.
//
// Every \begin{tikzpicture}...\end{tikzpicture} in the document body is cut
// out and replaced with \includegraphics{tex2html-tikz/tikz-<hash>.pdf}. All
// pictures are compiled in ONE pdflatex run under the manual's own preamble
// (so its colours, tikz libraries and macros apply), using the `preview`
// package to give each picture a tightly cropped page of its own; pdfseparate
// then splits the pages. lib/figures.mjs turns the PDFs into dark-themed SVG
// like any other figure.
//
// A picture's page is named by a hash of its source, so identical pictures
// share one file. If the combined run does not yield one page per picture
// (one of them has an error), each is compiled alone so a single bad picture
// costs only itself; it is reported as an issue and left out of the page.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { envEnd } from './preprocess.mjs';

const DIR = 'tex2html-tikz';

// Setup commands that sit just before a picture and that it depends on
// (tikz-3dplot's view angles); they travel with the picture.
const LEAD = /(?:\\tdplotsetmaincoords\{[^}]*\}\{[^}]*\}\s*|\\tdplotsetrotatedcoords\{[^}]*\}\{[^}]*\}\{[^}]*\}\s*)+$/;

// index just past the } that closes the { at `open`, or -1
function groupEnd(tex, open) {
  let depth = 0;
  for (let i = open; i < tex.length; i++) {
    if (tex[i] === '\\') i++;
    else if (tex[i] === '{') depth++;
    else if (tex[i] === '}' && --depth === 0) return i + 1;
  }
  return -1;
}

function pdflatex(cwd, outDir, texFile) {
  try {
    execFileSync('pdflatex', ['-interaction=nonstopmode', `-output-directory=${outDir}`, texFile],
      { cwd, stdio: 'ignore', timeout: 300_000 });
  } catch { /* nonstopmode exits non-zero on any error; the page count decides */ }
}

function pageCount(pdf) {
  if (!fs.existsSync(pdf)) return 0;
  try {
    return Number(/^Pages:\s+(\d+)/m.exec(execFileSync('pdfinfo', [pdf], { encoding: 'utf8' }))?.[1] ?? 0);
  } catch { return 0; }
}

// tex: the preprocessed document (pictures are replaced in it).
// source: the document as written, whose preamble compiles the pictures.
// docDir: where the document builds from, so its \input{header} resolves.
export function renderTikz(tex, { source, docDir }) {
  const errors = [];
  const bodyStart = tex.indexOf('\\begin{document}');
  if (bodyStart < 0 || !tex.includes('\\begin{tikzpicture}', bodyStart)) return { tex, count: 0, errors };

  // collect the pictures. A \\resizebox{..}{..}{ pictures } (two pictures set side by side, scaled to
  // the text width) is taken whole: pandoc drops \\resizebox together with whatever is inside it.
  const found = [];
  const add = (start, end, lead = '') => {
    const code = tex.slice(start, end);
    found.push({ start: start - lead.length, end, lead, code,
      name: 'tikz-' + createHash('sha1').update(lead + code).digest('hex').slice(0, 12) });
  };
  const re = /\\begin\{tikzpicture\}|\\resizebox\{/g;
  re.lastIndex = bodyStart;
  let m;
  while ((m = re.exec(tex))) {
    let end;
    if (m[0].startsWith('\\resizebox')) {
      end = m.index + '\\resizebox'.length;
      for (let g = 0; g < 3 && end > 0; g++) end = tex[end] === '{' ? groupEnd(tex, end) : -1;
      if (end < 0 || !tex.slice(m.index, end).includes('\\begin{tikzpicture}')) continue;
    } else {
      end = envEnd(tex, 'tikzpicture', m.index);
    }
    add(m.index, end, LEAD.exec(tex.slice(bodyStart, m.index))?.[0] ?? '');
    re.lastIndex = end;
  }

  const outDir = path.join(docDir, DIR);
  const tmp = path.join(outDir, 'tmp');
  fs.rmSync(outDir, { recursive: true, force: true });
  fs.mkdirSync(tmp, { recursive: true });

  const preamble = source.slice(0, source.indexOf('\\begin{document}')) +
    '\\usepackage[active,tightpage]{preview}\n\\setlength\\PreviewBorder{3pt}\n';
  const unique = [...new Map(found.map((f) => [f.name, f])).values()];
  const compile = (job, pics) => {
    fs.writeFileSync(path.join(tmp, `${job}.tex`),
      `${preamble}\\begin{document}\n${pics.map((p) => `${p.lead}\\begin{preview}${p.code}\\end{preview}`).join('\n\n')}\n\\end{document}\n`);
    pdflatex(docDir, path.join(DIR, 'tmp'), path.join(DIR, 'tmp', `${job}.tex`));
    return path.join(tmp, `${job}.pdf`);
  };

  const all = compile('all', unique);
  if (pageCount(all) === unique.length) {
    execFileSync('pdfseparate', [all, path.join(tmp, 'page-%d.pdf')]);
    unique.forEach((p, i) => fs.renameSync(path.join(tmp, `page-${i + 1}.pdf`), path.join(outDir, `${p.name}.pdf`)));
  } else {
    for (const p of unique) {
      const one = compile(p.name, [p]);
      if (pageCount(one) === 1) fs.renameSync(one, path.join(outDir, `${p.name}.pdf`));
    }
  }
  fs.rmSync(tmp, { recursive: true, force: true });

  let count = 0;
  for (const f of found.reverse()) {
    const ok = fs.existsSync(path.join(outDir, `${f.name}.pdf`));
    if (ok) count++;
    else errors.push(`tikzpicture did not compile: ${f.code.replace(/\s+/g, ' ').slice(0, 70)}...`);
    tex = tex.slice(0, f.start) + (ok ? `\\includegraphics{${DIR}/${f.name}.pdf}` : '') + tex.slice(f.end);
  }
  return { tex, count, errors };
}
