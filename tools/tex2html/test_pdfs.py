"""Run with python3 -B tools/tex2html/test_pdfs.py (requires TeX Live and poppler)."""
import json
from pathlib import Path
import subprocess
import tempfile
import unittest
from pdfs import assemble, build, discover, label


class PdfTests(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.base = Path(tmp.name)
        self.root = self.base / "physics" / "sample"
        self.main = self.root / "sample/sample.tex"
        self.main.parent.mkdir(parents=True)
        self.doc = "\\documentclass{article}\n\\begin{document}\n%s\n\\end{document}\n"
        self.main.write_text(self.doc % "\\section{Old}\nStale manual")
        self.out = self.base / "pdf"
        self.manual = dict(doc="sample/sample.tex", slug="sample")

    def chapter(self, n, text):
        path = self.root / f"ch{n}/samplechap{n}.tex"
        path.parent.mkdir(exist_ok=True)
        path.write_text(self.doc % (f"\\section{{{n} - Chapter title}}\n" + text))
        return path

    def text(self, file):
        return subprocess.check_output(["pdftotext", self.out / file, "-"], text=True)

    def test_publish_and_update(self):
        # Start a chapter without a committed PDF or a corresponding entry
        # in the merged document. Stale artifacts should never be used.
        self.chapter(2, "Earlier work")
        self.chapter(12, "New exercise").with_suffix(".pdf").write_bytes(b"stale")
        merged = self.base / "combined.tex"
        build(self.manual, self.root, self.out, merged)
        info = json.loads((self.out / "index.json").read_text())
        self.assertEqual([c["file"] for c in info["chapters"]], ["chapter-2.pdf", "chapter-12.pdf"])
        self.assertIn("New exercise", self.text("chapter-12.pdf"))
        self.assertIn("Earlier work", self.text("full.pdf"))
        self.assertIn("New exercise", self.text("full.pdf"))
        self.assertNotIn("Stale manual", self.text("full.pdf"))
        self.assertIn("Stale manual", self.main.read_text())
        self.assertIn("New exercise", merged.read_text())
        self.chapter(12, "Updated exercise")
        build(self.manual, self.root, self.out)
        for file in ["full.pdf", "chapter-12.pdf"]:
            self.assertIn("Updated exercise", self.text(file))
        before = {f.name: f.read_bytes() for f in self.out.iterdir()}
        self.chapter(13, r"\InvalidLatexCommand")
        with self.assertRaises(RuntimeError):
            build(self.manual, self.root, self.out)
        self.assertEqual(before, {f.name: f.read_bytes() for f in self.out.iterdir()})

    def test_explicit_eps_in_chapter_and_manual(self):
        self.doc = self.doc.replace(r"\begin{document}", "\\usepackage{graphicx}\n\\begin{document}")
        self.main.write_text(self.doc % "\\graphicspath{{../ch1/}}\n\\section{Old}")
        graphic = r"\includegraphics[width=72pt]{diagram(a).eps}"
        source = self.chapter(1, graphic)
        (source.parent / "diagram(a).eps").write_text(
            "%!PS-Adobe-3.0 EPSF-3.0\n%%BoundingBox: 0 0 72 72\n"
            "0 0 72 72 rectfill\nshowpage\n%%EOF\n")
        merged = self.base / "combined.tex"
        build(self.manual, self.root, self.out, merged)
        for file in ("full.pdf", "chapter-1.pdf"):
            self.assertNotIn(".eps", self.text(file))
            # A solid 1-inch square should contribute about 72² black pixels.
            image = subprocess.check_output(["pdftoppm", "-singlefile", "-r", "72", "-gray", self.out / file])
            self.assertGreater(image.count(b"\x00"), 4500)
        self.assertIn(graphic, source.read_text())
        self.assertIn(graphic, merged.read_text())

    def test_parts_and_legacy(self):
        part = self.root / "pt1/samplepart1.tex"
        part.parent.mkdir()
        part.write_text(self.doc % r"\section{\textsf{Part I: Matrices}}")
        legacy = self.root / "samplechap3/samplechap3.tex"
        legacy.parent.mkdir()
        legacy.write_text(self.doc % r"\section{3 - Vectors}")
        docs = assemble(self.main, discover(self.root, "sample"), False)
        self.assertEqual([entry[1] for entry in docs], ["part-1", "chapter-3"])
        self.assertEqual(docs[0][2], "Part I: Matrices")
        self.assertEqual(label(r'\textsf{2 - Schr\"{o}dinger}', 2, "chapter"), "Chapter 2: Schrödinger")
        self.chapter(3, "Duplicate")
        with self.assertRaises(ValueError):
            discover(self.root, "sample")

    def test_meyer(self):
        main = self.root / "master.tex"
        main.write_text(self.doc % "% ===\n% Chapter 1 - Test\n\\section*{Old}")
        for n in [10, 2]:
            name = f"Chapter {n} - Chapter title"
            folder = self.root / name
            folder.mkdir()
            (folder / f"{name}.tex").write_text(self.doc % f"\\section*{{Solutions to Chapter {n}: Chapter title}}")
        docs = assemble(main, discover(self.root, "master"), True)
        self.assertEqual([entry[1] for entry in docs], ["chapter-2", "chapter-10"])
        self.assertEqual(main.read_text().count(r"\addcontentsline"), 2)


if __name__ == "__main__":
    unittest.main()
