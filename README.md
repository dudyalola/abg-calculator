# IM Tools: Preop · ABG · Abx · Liver · Calendar

One installable app with a bottom tab bar:

| Tab | Page | Lives in |
|---|---|---|
| Today | in `index.html` | this repo |
| Preop | `preop/` | this repo |
| ABG | `abg/` | this repo |
| Abx | `abx/` | this repo |
| Liver | `liver/` | this repo |
| Calendar | `../opd-calendar/` | `dudyalola/opd-calendar` (code only; data in a private repo) |

`index.html` is a thin shell that holds each tool in a same-origin iframe.
Switching tabs keeps each tool's scroll position and inputs. Tapping the active
tab again scrolls it to the top. `#home`, `#preop`, `#abg`, `#abx`, `#liver` and `#cal` open a specific tab.
The shell loads the tab you open first and warms the others in the
background, so all five work offline after one launch with signal.

The app opens on **Today**: one box that sends a pasted gas to ABG, liver labs to
Liver, and anything else to the antibiotic or patient search; the coming clinic
weeks as counts only, read from the calendar tab's own cached copy; and shortcuts
into each tool. Preop, ABG and Liver share one **Calculators** tab, which reopens
the one used last (`#calc`).

No analytics, no backend, no patient data in this repo.

## Install

**iPhone**: open the Pages URL in Safari → Share → Add to Home Screen.
**Mac**: open it in Safari → File → Add to Dock.

A home-screen app gets its own storage on iOS. The Calendar tab asks for its
GitHub token once inside this app, and ABGs saved in a different install don't
carry over.

## ABG calculator (`abg/`)

Acid–base, oxygenation and VBG interpretation, worked the way the PGH IM
procedures manual's ABG chapter does (Sections 1–4, pp. 61–74), ending in a
chart-ready one-line entry.

1. Primary disorder, named against pH 7.40 rather than the 7.35–7.45 range
2. Expected compensation, with an acute/chronic switch for respiratory processes
3. Secondary and mixed disorders, from actual against predicted
4. Anion gap, albumin-corrected gap, Δ/Δ, and bicarbonate deficit
5. Oxygenation: A–a gradient, P/F ratio, desired pO₂ and FiO₂ titration

Plus VBG→arterial estimation and all nine of the chapter's worked cases, which
the tool reproduces exactly. Saved ABGs stay in this device's `localStorage`.

An offline single-file copy also lives in the vault at
`IM RESIDENCY/ABG Calculator.html`. Edit `abg/index.html`, then run
`python3 make-offline.py`.

## Antibiotic guide (`abx/`)

A Sanford-style adult antibiotic reference in six sections: a coverage map
(Gram-negative and Gram-positive escalation ladders, who-covers-what, intrinsic
resistance), a spectrum grid, empiric regimens by syndrome (including
leptospirosis, typhoid, melioidosis and scrub typhus), renal dosing against a
live Cockcroft–Gault CrCl with IHD/CRRT, drug-class pearls with IV→PO and
penicillin-allergy panels, and the WHONET codes printed on micro reports. One
search box filters every section; `#map`, `#spec`, `#emp`, `#renal`, `#drugs`,
`#codes` deep-link inside the tab.

Renal doses are transcribed from the Stanford 2014 Antimicrobial Dosing
Reference Guide (itself built on Sanford 39th ed.); entries not in that table
are tagged *Added*, and doses the 2014 table gets out of date (vancomycin AUC,
polymyxins, daptomycin, oseltamivir) carry an *Update* flag. The other sections
summarise Sanford's layout and current IDSA/ATS and Philippine guidance without
reproducing the Sanford Guide. Nothing typed into the CrCl calculator is saved.

## Liver scores (`liver/`)

MELD-Na (OPTN 2016 formula, with its bounds and the dialysis rule) and
Child-Pugh (with the PBC/PSC bilirubin cut-offs), plus MELD 3.0 for comparison.
Same input panel as the ABG tab: a paste-a-line box that reads charted labs
(`TB 3.2 INR 1.8 Crea 110 Na 129 Alb 28 mild ascites HE gr 1 58M`), and units
read from the size of the number (bilirubin > 35 → µmol/L, creatinine > 12 →
µmol/L, albumin > 10 → g/L), each conversion shown. Copies a chart line in the
assessment's own wording, `Child Pugh B (8), MELD-Na 19`, or a computed block
with the points. Nothing typed is saved. `window.LIVER` exposes the pure
scoring functions.

## Preop clearance (`preop/`)

Procedure risk (ESC), RCRI and ARISCAT, feeding the clearance sentence.
This is the hosted copy of `~/Documents/RESIDENCY WIKI/Preop_Risk_Calculators.html`.

## One origin, shared storage

Everything on `dudyalola.github.io` shares one localStorage and one cache
store. Keys are namespaced (`imtools.*`, `abgcalc.*`, `abx.*`, `liver.*`, `opd.*`). Each service
worker deletes only caches with its own prefix (`abg-` here, `opdcal-` for the
calendar). Keep it that way: a worker that clears every cache but its own wipes
the other app's offline copy.

## Files

| File | |
|---|---|
| `index.html` | the shell (tab bar + iframes) |
| `sw.js` | offline cache for the shell, `abg/`, `abx/`, `liver/` and `preop/`; bump `CACHE` when assets change |
| `manifest.webmanifest`, `icon-*.png`, `apple-touch-icon.png` | install metadata for the combined app |
| `abg/` | the ABG calculator, with its own manifest and icons for the offline build |
| `preop/` | the preop worksheet |
| `abx/` | the antibiotic guide |
| `liver/` | MELD-Na, Child-Pugh, MELD 3.0 |
| `make-offline.py` | builds the vault's offline ABG file |

## Caveats

Decision support, not a decision. Every figure is an estimate, and none
replaces the clinical read on the patient.

## Theme

The look of all five tools (including `../opd-calendar/`) lives in `theme/`:
`shared.css` holds the palette and tool header, the other CSS files map it onto each
tool, `depth.css` the glow, soft shadows and ring, `motion.css` the movement,
`hero.js` draws each tool's ring or object. Every page stays self-contained, so after an
edit run `python3 theme/build.py` to inline it; never edit between the
`<!--THEME-->` markers. The light/dark choice is one key, `imtools.theme`.
