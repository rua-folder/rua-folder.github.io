# RUA-Folder project page

This directory is a standalone, buildless project page for GitHub Pages. It was rebuilt with the paper-specific workflow from [paper-webpage-builder](https://git.mitgai.net/OpenRaiser/paper-webpage-builder), using the paper's figures, three complete evidence tables, and a figure-led system workflow. Open `index.html` locally or publish the directory contents as the root of a Pages repository.

## Before release

Edit `site-config.js` with the affiliation, arXiv URL, and code repository URL. Add the arXiv identifier to the citation in `index.html` when available. The page hides the arXiv button until a URL is supplied.

The page includes local copies of the manuscript and supplementary PDFs, converted paper figures under `static/figures/`, the demonstration video, and garment photographs under `static/`, so it can be copied into a separate Pages repository without changing relative paths.

The opening screen uses the approved video overlay and title treatment. The synchronized four-panel folding animation loops automatically before section 01, and section 04 uses the calibration figure from the paper.

## Local preview

From this directory, run a static server if your browser blocks local video playback:

```sh
python3 -m http.server 8000
```

Then open `http://localhost:8000`.

## Additional Franka demonstrations

The final content section shows writing and ball-balancing experiments as looping WebP animations, with links to their recordings. The ball-balancing animation plays the complete camera recording at 8× speed; the linked MP4 retains its original timing. The writing animation preserves the supplied 28-second edit, including the final result photograph. Reduced-motion preferences show static previews.
