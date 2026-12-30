# M04 — Water Tank Demand & Conservation Simulator, Version 2

**Faculty contact:** Mohit Tiwari | Assistant Professor, Department of Computer Science and Engineering | Bharati Vidyapeeth’s College of Engineering, New Delhi.

## Run and features
Open `index.html` through the portfolio or a local static server. No API, dependencies or fee. Three workspace tabs cover inputs, projection dashboard with charts, and ledger/export. Seven editable daily demand/supply/rainfall records simulate a full week; tank size, initial stock, catchment, efficiency, leakage coefficient and demand/leak-repair interventions are configurable. Four paired scenarios (baseline, conservation only, repair only, combined) produce 168 hourly rows each. Dry-week and higher-leak presets, reset, daily/selected-day hourly CSV export, and stale-output invalidation support experimentation.

## Engineering method
Capture(L) = rainfall(mm) × catchment area(m²) × capture efficiency. Each day's supply is uniformly distributed, rain is received at the selected hour and demand follows an explicitly normalized 24-hour profile. Each hour: opening + supply + rain, then capacity overflow; leakage is the current capped available stock × daily leakage coefficient / 24, multiplied by (1 − repair percentage), followed by demand served and closing stock. Unmet demand is requested minus served. The leakage coefficient is a scenario parameter, not a measured daily leakage fraction; actual loss depends on stock. Repeat using prior hour's closing stock. Report daily and weekly mass-balance residuals. Rank only the entered four scenarios by lowest unmet demand, then lower leakage; this recommendation is not a field decision and has no cost optimization.

## Reproducible initial example
- Tank capacity 4,000 L; opening 2,400 L; catchment 140 m², 75% capture.
- Seven-day demand 39,500 L and supply 28,000 L with 23 mm rainfall, 2,415 L captured. Baseline leakage coefficient 8%; repair reduces coefficient 75%; conservation reduces demand 20%.
- Baseline deficit 7,429.85 L, leakage 417.06 L, closing 327.79 L.
- Conservation only deficit 911.20 L; repair only 7,123.51 L.
- Combined deficit 550.46 L, leakage 209.97 L, closing 1,555.49 L. Weekly deficit avoided 6,879.39 L; not a measured saving. No overflow; tiny residuals (<1e-8 L for these defaults).
- 12/12 automated Node model checks passed, including independent ledger conservation checks, simple analytic no-loss and geometric leakage models, capacity overflow, dry/high-leak scenarios, invalid inputs and export row counts. Run `node test.js` and inspect `test-results.json`.

## Hosted browser walkthrough targets
These expected values come from executed Node model tests. Hosted browser execution/screenshots are a separate verification step.
1. **Default:** Click Run seven-day comparison. Baseline unmet ≈7,430 L and combined ≈550 L; 6,879 L deficit avoided; closing ≈1,555 L. Inspect all four scorecard rows and daily deficit / end-of-day stock charts.
2. **Dry week:** Scenario editor → Try dry week → Run. Baseline unmet ≈9,778 L; combined ≈2,594 L; rain capture 0.
3. **High leakage:** Scenario editor → Try high leakage → Run. Baseline leakage 1,395.44 L, combined 713.63 L, combined deficit ≈884 L.
4. **Invalid initial stock:** Scenario editor → set Opening water to 5,000 L while capacity is 4,000 L → Run. Expect warning and no current results/export. Reset fictional example, rerun.
5. **Ledger and exports:** Select Daily & hourly ledger after a successful run. Choose Combined intervention and Wed. Expect 7 daily mass-balance records and 24 hourly records. Daily CSV has 28 records + header; selected-hourly CSV has 24 records + header.

## Limits and provenance
This is a deterministic scenario projection, not a forecast trained on observed data or a verified weather report. No actual campus demand, pressure-dependent leakage or water quality is measured, and no field deployment or institutional adoption is asserted. No pump or real infrastructure is controlled. AI-assisted software development, intended for academic demonstrations and independent faculty validation.
