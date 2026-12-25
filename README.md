# Court Compass AI

## Put it online (₹0, about 15 minutes)
1. Create a free account at https://github.com. Press **New repository**, name it `court-compass-ai`, create it.
2. Unzip this project. On the new repository page press **uploading an existing file** and drag in everything *inside* the folder, including the `functions` folder. Press **Commit changes**.
3. Create a free account at https://dash.cloudflare.com. Go to **Workers & Pages > Create > Pages > Connect to Git** and pick your repository.
4. Framework preset: **None**. Build command: `exit 0`. Output directory: `/`. Press **Save and Deploy**.
5. Your site is live at `https://<project-name>.pages.dev`. No credit card is needed. A custom domain is optional and usually costs money.

Cloudflare's menus change from time to time; if a label differs, look for "Pages" and "import a Git repository".

## Optional AI second opinion
1. Get a free key at https://aistudio.google.com (do not add billing).
2. In your Pages project: **Settings > Variables and secrets**, add the secret `GEMINI_API_KEY`, then redeploy.
3. Never put the key in any file on GitHub.
4. If Google retires the default model, add a variable `GEMINI_MODEL` with a current free model name.
5. `ENABLE_SEARCH=1` lets the AI search the web. This works only if your model and plan include it.

## Limits to know
- The main site (questions, report, graphs) is static: Cloudflare serves static files free and without a request cap.
- The AI button uses free quotas (Cloudflare Functions 100,000 requests/day; Gemini much lower). When used up, only that button pauses.
- On Gemini's free plan Google may use and review submitted text. The site asks consent first. Leave the key out for a strict "nothing leaves the browser" site.
- Free-plan terms can change.

## Editing (pencil icon on GitHub; the site redeploys itself)
| To change | File |
|---|---|
| Sections, evidence, keywords | `laws.js` |
| Case-wise questions, proof choices, time estimate | `flow.js` |
| Court statistics, add a new year | `stats.js` |
| Colours and background | `styles.css` |
| Title and notices | `index.html` |
| Questions and report | `app.js` |

## Keep it accurate
- Once a year, when NCRB publishes "Crime in India" (https://ncrb.gov.in), add the new year to `stats.js`. The date and year axis update by themselves; the figures do not.
- Years without official figures (2023, and 2025 onwards) show estimates, marked on the graph. Add real figures to `stats.js` and they replace the estimates. The 2023 report, Volume III, tables 18A.1 and 18A.2, has the 2023 figures.
- Ask an advocate to review `laws.js` before you promote the site widely.
