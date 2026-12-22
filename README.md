# The Economics of Winning | MLB Payroll Lab

**Milan Cermak — Sports Analytics Portfolio**

An interactive, browser-based research dashboard exploring the relationship between MLB Opening Day payroll and regular-season competitive performance. The analysis builds on my ALY 3015 final project, focusing on the opportunity cost of additional payroll spending and the competitiveness of lower-payroll organizations.

## Live dashboard

**[Open the interactive MLB Payroll Lab](https://cerms77.github.io/MLB-Economics-of-Winning/)**

The dashboard examines all 30 MLB franchises and the ten full seasons from 2016–2026 (2020 excluded). Select a franchise and season, then use the payroll simulator to model $10 million increments. The benchmark is 88.3 wins, the historical average of the final AL and NL wildcard qualification thresholds in the accompanying research sample.

The Chicago White Sox open by default. Explore their actual record, payroll rank, model-expected wins, Wins Above Financial Expectations (WAFE), Competitive Efficiency Index (CEI), and ten-season history. The league rankings support comparisons across all 30 franchises.

## Analysis

- **Linear regression:** winning percentage = 0.425095 + 0.074937 × relative payroll. R² = 0.1353.
- **Logarithmic regression:** winning percentage = 0.505530 + 0.065332 × ln(relative payroll). R² = 0.1218.
- **Relative payroll:** team Opening Day payroll divided by the league's average team payroll for that season.
- **Expected wins:** fitted winning percentage multiplied by games played. The scenario tool uses 162 games and holds the selected season's league-average payroll fixed.
- **WAFE:** actual wins minus linear-model expected wins.
- **CEI:** actual wins divided by linear-model expected wins.
- **ANOVA:** a one-way comparison of franchise-level average winning percentages by long-term payroll tertile (not a season-level independence assumption).

The linear model fits this sample better. The log model is an alternative assumption about diminishing returns, not evidence that they necessarily exist. These models quantify association, not causal impact. A payroll-based expected-win target does not establish a playoff probability; results outside the observed payroll range are extrapolations.

## Reproduce the analysis

Open `index.html` in a browser to run the static dashboard. No server, API key, or external dependencies are required. The research dataset is fixed, not a live MLB feed.

With R installed, from the repository root run:

```sh
Rscript analysis/reproduce.R
```

The script fits both regressions, recalculates WAFE and CEI, runs the franchise-level ANOVA, and demonstrates the White Sox payroll scenario. The original course dataset is available at `data/team_seasons.csv` and the dashboard's serialized snapshot at `data.js`.

## Data and scope

- The Baseball Cube, MLB payroll history: https://www.thebaseballcube.com/content/payroll/
- MLB Wild Card history: https://www.mlb.com/postseason/history/wild-card
- Baseball Almanac, MLB Wild Card Game: https://www.baseball-almanac.com/wild_card/MLB_Wild_Card_Game.shtml
- MLB official 2026 White Sox standings (record cross-check): https://www.mlb.com/whitesox/standings/2026

Payroll and regular-season results were manually collected and cleaned for the December 2026 course project. The dashboard preserves that dataset; it is not affiliated with MLB or any franchise and does not include player-level salary, postseason probabilities, or internal organizational expenditure. Individual source records should be independently verified before operational use.

## Technologies

R for statistical modeling; HTML, CSS and JavaScript for the interactive dashboard. Canvas charts and sortable tables run locally in the browser.
