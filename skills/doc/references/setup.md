# DOCX Setup and Rendering Commands

## Temp and output conventions
- Use `tmp/docs/` for intermediate files; delete when done.
- Write final artifacts under `output/doc/` in this repo.
- Keep filenames stable and descriptive.

## Dependencies

Prefer `uv` for Python dependencies:

```bash
uv pip install python-docx pdf2image
```

Fallback:

```bash
python3 -m pip install python-docx pdf2image
```

System tools for rendering:

```bash
# macOS (Homebrew)
brew install libreoffice poppler

# Ubuntu/Debian
sudo apt-get install -y libreoffice poppler-utils
```

No required environment variables.

## Rendering commands

DOCX -> PDF:

```bash
soffice -env:UserInstallation=file:///tmp/lo_profile_$$ --headless --convert-to pdf --outdir $OUTDIR $INPUT_DOCX
```

PDF -> PNG:

```bash
pdftoppm -png $OUTDIR/$BASENAME.pdf $OUTDIR/$BASENAME
```

Bundled helper:

```bash
python3 scripts/render_docx.py /path/to/file.docx --output_dir /tmp/docx_pages
```
