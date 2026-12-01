# Wetland Square Design Studio

A zero-build, brand-aligned graphic and carousel design studio built for **Wetland Square Banjarmasin**. Create multi-slide Instagram feeds, stories, carousels, and presentation slides with real Wetland Square photos, logos, Tetas Studio visual accents, and live Brand DNA QA checks.

## Features

- **Multi-Format Artboards**: Supports IG Feed / Carousel (`4:5`), IG Tall Feed (`3:4`), IG Square (`1:1`), Story / Reels Cover (`9:16`), and Landscape Deck (`16:9`).
- **Direct Canvas Manipulation**: Drag, resize (aspect-preserving for images/logos), rotate with live angle readouts, nudge with arrow keys (`2px` / `Shift+Arrow` `10px`), double-click inline text editing, magnetic smart snap guides, 3x3 rule-of-thirds grid, and safe-zone overlays.
- **Editorial Typography & Masks**: Automatic `*italic accent*` parsing (`Times New Roman` italic paired with `Montserrat` or `Open Sans`), pill badges, 9 photo masks (`rounded`, `arch`, `quarter-*`, `circle`, `pill`), focal zoom/pan, and photo warmth/exposure filters.
- **5-Tab Studio Dock & Context Inspector**: Quick access to curated templates, official brand assets & Tetas Studio elements, categorized Wetland Square photography (plus drag-and-drop custom uploads), typography & copy presets, and layer stack controls.
- **Single-Slide & Carousel Strip Views**: Switch between focused single-slide editing and a seamless side-by-side carousel strip preview, managed through the live bottom filmstrip.
- **High-Res Export & Project Files**: Export individual slides as `1x` / `2x` PNGs, bundle entire carousels into a `.zip` with standardized filenames, or save/load `.wlsdesign.json` project files.

## Light & Dark Mode

The studio includes two custom-tuned workspaces:

- **Light Mode — Warm Editorial Studio** (`[data-theme="light"]`): Warm parchment stage (`#F3EFE6`), soft ivory panels (`#FAF8F2`), and terracotta (`#EE5631`) accents.
- **Dark Mode — Obsidian Studio Pro** (`[data-theme="dark"]`): Deep obsidian canvas (`#141312`), charcoal panels (`#1C1B19`), terracotta primary (`#EE5631`), and sand highlights (`#FBCB78`).

Toggle themes anytime from the topbar switch or with `Alt+T`. Theme preference persists in `localStorage` (`wls.studio.theme`) and can be previewed directly via `?theme=light` or `?theme=dark`.

## Brand DNA Alignment

Built-in palettes, typography, copy snippets, and the automated **Brand QA** checker enforce Wetland Square's official brand standards:

- **Programs & Pillars**: `Wetland Field Notes`, `Everyday Wetland`, `Wetland Voices`, `Event at Wetland`, `Wetland Wedding`, and `CONEST & Venue`.
- **Official Palettes**: Core Brand (`#FEFCEF`, `#EE5631`, `#C03628`, `#E9952A`, `#FBCB78`, `#262626`), Room Catalog & CONEST (`#ECEAE5`, `#C03628`, `#FFFFFF`, `#262626`, `#EE5631`), and Wetland Wedding (`#F7F3EB`, `#FFFDF9`, `#9C7A44`, `#3B2E25`).
- **Official Fonts**: Self-hosted `Montserrat`, `Open Sans`, `Times New Roman` (regular & italic), and `Georgia`.
- **Verified Contacts**: Venue/Wedding RSVP (`+62 811-5312-021`), CONEST RSVP (`+62 877-5128-7555`), `@wetlandsquare`, and `#MulaiDariSini`.

## Local Preview

### Option 1: PowerShell Local Server (Recommended)

Run the included HTTP server from inside `wetland-design-studio/`:

```powershell
.\serve.ps1
```

Then open [http://localhost:4173/](http://localhost:4173/) in your browser (pass `-Port 8080` to use a custom port).

### Option 2: Direct Browser Open

Because all fonts, assets, and scripts are self-contained, you can also open `index.html` directly in a modern Chromium/Edge/Firefox browser. Using `.\serve.ps1` is recommended for cleanest font loading and local storage isolation.

## Deployment (Vercel / GitHub Pages)

The app is 100% static HTML, CSS, and vanilla JS with no build step required.

- **Vercel**: `vercel.json` is preconfigured (`cleanUrls: true`, `trailingSlash: false`). Deploy the `wetland-design-studio` folder directly with the framework preset set to **Other** and no build command.
- **GitHub Pages**: Push the repository to GitHub and enable **Settings → Pages → Deploy from a branch** (`main` / `/root`).
