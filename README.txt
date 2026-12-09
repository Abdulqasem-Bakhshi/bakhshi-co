BAKHSHI & CO™ — STATIC WEBSITE

Contents
- index.html: responsive Independent Trading Office landing page
- legal.html: legal notice and content license page
- verify.html / verify.js: certificate verification against the existing published Google Sheets CSV
- styles.css / script.js: shared responsive styling and navigation
- LICENSE.txt: supplied plain-text license

Run locally
Open index.html in a browser, or serve this folder with any static web server.

Deploy
Upload the contents of this folder to the root of your static hosting service (for example GitHub Pages).

Important notes
1. The original upload referenced a logo, favicon, and three PDF documents under assets/, but those files were not included in the uploaded project. Your supplied logo is included at assets/design/Logo.png and is displayed in the header and footer. The PDF section is marked unavailable rather than linking to broken files; add the PDFs to assets/pdf/ and update index.html when available.
2. Certificate verification still uses the Google Sheets CSV URL present in the original verify.html. It requires the spreadsheet to remain publicly published and accessible. The CSV parser and output handling have been made more robust.
3. Google Fonts and the QR-code library are external resources; the site remains readable if fonts or QR rendering cannot load.


Statistics page:
- statistics.html provides capital/performance KPI placeholders and a video directory.
- Replace the em-dash values with verified figures and add the destination URLs to each video link before publishing.
- The capital field is labelled Proprietary Capital to avoid implying third-party client assets.
