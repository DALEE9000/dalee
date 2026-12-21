"""Build the site's PDF set from standalone chapter sources, in an isolated copy."""
import argparse
import concurrent.futures
import hashlib
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import tempfile
import unicodedata

HERE = Path(__file__).resolve().parent
SITE = HERE.parents[1]
MANUALS = json.loads((HERE / "manuals.json").read_text())
HEADING = re.compile(r"^[ \t]*\\section\*?\{(.+)\}[ \t]*(?:%.*)?$", re.M)
END = re.compile(r"^[ \t]*\\end\{document\}", re.M)
EPS_GRAPHIC = re.compile(r"(\\includegraphics\*?\s*(?:\[[^\]]*\]\s*)?\{[^{}\n]+)\.eps\}")


def discover(root, name):
    chapters = {}
    for folder in root.iterdir():
        if not folder.is_dir():
            continue
        short = re.fullmatch(r"(ch|pt)(\d+)", folder.name)
        old = re.fullmatch(re.escape(name) + r"(chap|part)(\d+)", folder.name)
        meyer = re.fullmatch(r"Chapter (\d+) - .+", folder.name)
        if short or old:
            kind, number = (short or old).groups()
            part = kind in ("pt", "part")
            stem = name + ("part" if part else "chap") + number
        elif meyer:
            part, number, stem = False, meyer[1], folder.name
        else:
            continue
        source = folder / (stem + ".tex")
        if not source.is_file():
            source = folder / (folder.name + ".tex")
        if not source.is_file():
            if list(folder.glob("*.tex")):
                raise ValueError(f"Expected {folder.name}/{stem}.tex")
            continue
        key = (int(number), "part" if part else "chapter")
        if key in chapters:
            raise ValueError(f"Duplicate {key}: {source} and {chapters[key]}")
        chapters[key] = source
    if not chapters:
        raise ValueError(f"No chapter sources found in {name}")
    return sorted(chapters.items())


def label(title, number, kind):
    title = re.sub(r'\\(["\x27\x60~^])\{?([a-zA-Z])\}?',
                   lambda m: unicodedata.normalize("NFC", m[2] + dict(zip(
                       "\"'\x60~^", "\u0308\u0301\u0300\u0303\u0302"))[m[1]]), title)
    title = re.sub(r"\\(?:textsf|textbf|emph|mathrm|textit)\b", "", title)
    title = title.replace("{", "").replace("}", "").replace(r"\&", "&").strip()
    title = title.removeprefix("Solutions to ")
    if re.match(r"^(?:Part|Chapter)\s+", title):
        return title
    return f"{kind.title()} {number}: " + re.sub(r"^\d+\s*[-:–]\s*", "", title)


def assemble(main, chapters, meyer):
    original = main.read_text()
    # Keep the title, table of contents and preamble. Meyer's first section
    # already has counter and TOC commands, so replace those as well.
    if meyer:
        marker = re.search(r"^% =+\n% Chapter \d+", original, re.M)
    else:
        marker = HEADING.search(original) or END.search(original)
    if not marker or r"\begin{document}" not in original[:marker.start()]:
        raise ValueError(f"Cannot identify the preamble in {main.name}")
    preamble = original[:marker.start()].rstrip()
    bodies, docs = [], []
    for (number, kind), source in chapters:
        tex = source.read_text()
        heading, end = HEADING.search(tex), END.search(tex)
        if not heading or not end or heading.start() >= end.start():
            raise ValueError(f"Incomplete chapter {source.name}: expected a section and end of document")
        body = tex[heading.start():end.start()].strip()
        if meyer:
            body = (r"\setcounter{cor}{0}\setcounter{prop}{0}\setcounter{cor*}{0}" + "\n"
                    + r"\phantomsection" + "\n" + r"\addcontentsline{toc}{section}{"
                    + heading[1] + "}\n" + body)
        bodies.append(body)
        docs.append((source, f"{kind}-{number}", label(heading[1], number, kind)))
    main.write_text(preamble + "\n\n" + "\n\n\\newpage\n\n".join(bodies) + "\n\n\\end{document}\n")
    return docs


def compile_pdf(doc):
    source, key, title = doc
    # With shell escape off, graphicx can silently print the EPS filename
    # instead of the figure. Point the temporary TeX at our converted PDF.
    tex, count = EPS_GRAPHIC.subn(r"\1-eps-converted-to.pdf}", source.read_text())
    if count:
        source.write_text(tex)
    # No per-user success hooks or repository-supplied latexmkrc. Never
    # execute a workbook's make-figures.sh or enable TeX shell escapes.
    cmd = ["latexmk", "-norc", "-pdf", "-interaction=nonstopmode", "-halt-on-error",
           "-no-shell-escape", "-outdir=build/site", source.name]
    result = subprocess.run(cmd, cwd=source.parent, stdout=subprocess.PIPE,
                            stderr=subprocess.STDOUT, timeout=480,
                            env={**os.environ, "openin_any": "r", "openout_any": "p"})
    if result.returncode:
        log = result.stdout.decode(errors="replace").splitlines()
        errors = [line for line in log if line.startswith(("!", "l.", "Latexmk: Missing"))]
        raise RuntimeError(f"{source.name}: " + "\n".join(errors[:8] or log[-16:]))
    pdf = source.parent / "build/site" / (source.stem + ".pdf")
    info = subprocess.check_output(["pdfinfo", pdf], env={**os.environ, "LC_ALL": "C"})
    pages = int(re.search(rb"Pages:\s+(\d+)", info)[1])
    if pages < 1:
        raise ValueError(f"Empty PDF for {source.name}")
    digest = hashlib.sha256(pdf.read_bytes()).hexdigest()[:16]
    return pdf, dict(title=title, file=key + ".pdf", version=digest, pages=pages)


def build(manual, repo, out, merged=None):
    name = Path(manual["doc"]).stem
    with tempfile.TemporaryDirectory(prefix="solutions-") as tmp:
        root = Path(tmp) / "manual"
        ignore = shutil.ignore_patterns(".git", ".github", "build", "notebooks",
                                        "*-eps-converted-to.pdf", "*.mp4", "*.mov")
        shutil.copytree(repo, root, ignore=ignore, symlinks=True)
        if any(p.is_symlink() for p in root.rglob("*")):
            raise ValueError("Unexpected symlink in manual sources")
        main = root / manual["doc"]
        docs = assemble(main, discover(root, name), manual.get("preset") == "meyer")
        # HTML resolves the original graphic paths against the source repo.
        merged_tex = main.read_bytes() if merged else None
        for eps in root.rglob("*.eps"):
            target = eps.with_name(eps.stem + "-eps-converted-to.pdf")
            subprocess.run(["epstopdf", eps, f"--outfile={target}"], check=True, timeout=60)
            # Extensionless graphicx references also need a plain .pdf
            # when automatic EPS conversion is disabled by -no-shell-escape.
            if not eps.with_suffix(".pdf").exists():
                os.link(target, eps.with_suffix(".pdf"))
        with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:
            compiled = list(pool.map(compile_pdf, [(main, "full", "Full Solutions"), *docs]))

        # Publish only after *all* compilations and pdfinfo checks succeed.
        out.mkdir(parents=True, exist_ok=True)
        with tempfile.TemporaryDirectory(dir=out.parent) as stage:
            stage = Path(stage)
            for pdf, entry in compiled:
                shutil.copyfile(pdf, stage / entry["file"])
            index = dict(full=compiled[0][1], chapters=[item for _, item in compiled[1:]])
            (stage / "index.json").write_text(json.dumps(index, ensure_ascii=False, indent=2) + "\n")
            for _, entry in compiled:
                (stage / entry["file"]).replace(out / entry["file"])
            (stage / "index.json").replace(out / "index.json")
            keep = {entry["file"] for _, entry in compiled}
            for p in out.glob("*.pdf"):
                if re.fullmatch(r"(chapter|part)-\d+\.pdf", p.name) and p.name not in keep:
                    p.unlink()
        if merged:
            merged.write_bytes(merged_tex)
        print(f"{manual['slug']} — {len(docs)} chapters, {index['full']['pages']} pages", flush=True)


def local_repo(manual):
    name = Path(manual["doc"]).stem
    if name == "master":
        name = "meyer-prob-stats"
    for subject in ("math", "physics"):
        repo = Path.home() / subject / name
        if (repo / manual["doc"]).is_file():
            return repo
    raise FileNotFoundError(f"No local source for {name}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("slugs", nargs="*")
    parser.add_argument("--repo", type=Path, help="CI checkout for a single manual")
    parser.add_argument("--merged", type=Path, help="Write the same combined TeX for HTML rendering")
    args = parser.parse_args()
    if (args.repo or args.merged) and len(args.slugs) != 1:
        parser.error("Specify one slug with --repo or --merged")
    if set(args.slugs) - {m["slug"] for m in MANUALS}:
        parser.error("Unknown textbook")
    failures = []
    for manual in MANUALS:
        slug = manual["slug"]
        if args.slugs and slug not in args.slugs:
            continue
        try:
            build(manual, args.repo or local_repo(manual), SITE / "public/solutions" / slug / "pdf", args.merged)
        except Exception as exc:
            failures.append(slug)
            print(f"{slug}: {exc}", flush=True)
    if failures:
        raise SystemExit(f"Failed: {failures}")
