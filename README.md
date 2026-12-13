![Edgework trading practice lab](docs/edgework.svg)

<div align="center">

**[Get started](#get-started) · [Practice a setup](#practice-a-setup) · [Explore the studio](#explore-the-studio) · [Data and privacy](#data-and-privacy)**

30 chart lessons　 /　 30 quant days　 /　 13 Python strategies　 /　 287 original readings

</div>

Edgework is a local trading school for Windows. Start with a historical chart, make a decision before the reveal, and work through a short film and an exercise. Your next session draws on the mistakes you made. All orders are simulated.

![Today's decision with a BTC-USD chart and two interpretations of a prior low](docs/today.png)

## Get started

Use **Node.js 24** and a current Chromium browser. The Windows launcher prefers Brave and falls back to the default browser. The app, videos, fonts and course index are included.

```powershell
git clone https://github.com/Lind-hack/edgework.git
Set-Location edgework
& ".\Start Edgework.cmd"
```

| To use | Set up once |
| --- | --- |
| Daily exercises, library and CSV backtests | Open `index.html` directly or use the launcher. Keep the same browser profile and location to retain progress. |
| Market data and replay | Use the launcher. The connector listens on `127.0.0.1:47832`. |
| Python lab | Install Python 3.11 with `python` on PATH. Run [Setup Python.cmd](Setup%20Python.cmd) to install the course requirements in a local virtual environment. |
| AI tutor | Install the [Codex CLI](https://github.com/openai/codex), run `codex login` if needed and verify `codex login status`. Use a CLI version supporting `--ignore-user-config` and `--ephemeral`. |
| Obsidian | Open exactly one vault before launch or set `EDGEWORK_VAULT` to your vault folder. The connector checks for `.obsidian`. |

If the connector was running when you changed its configuration or updated its code, restart that Node process before reopening the launcher. Reading and manual practice work offline. Online features depend on the relevant providers and account limits.

## Practice a setup

![Illustrative candles showing a sweep, gap and retest](docs/setup.svg)

1. **Make a call.** Which side of the marked level did the candle close on? Explain what would change your answer.
2. **Mark it yourself.** Open Practice → Chart challenge. Identify the sweep, fair value gap and order block. Choose a direction, entry, stop and target. Compare the seven checks with your marks.
3. **Write one rule.** For example, require a close above the opposite boundary after sweeping a low. Test it with and without that condition on the same dates.
4. **Review the evidence.** Inspect the number of orders filled, costs and losing streak. Grade execution separately in Journal. Ask your coach for a new scenario about a missed rule.

## Explore the studio

| [Your coach](research.js) | [Strategy builder](engine.js) |
| --- | --- |
| ![Tutor selection controls and priorities](docs/coach.png) | ![Historical BTC-USD test in the strategy builder](docs/builder.png) |
| Recent chart grades, missed quizzes, daily calls and journal flags reorder the next drills. Preview the data sent with each question. | Specify direction, rolling range, UTC hours, shift, candle body, retest zone, expiry, stop buffer, reward multiple and costs. |
| **Trade review** | **Python lab** |
| ![Performance of a fictional journal](docs/review.png) | ![Synthetic beta strategy run](docs/python.png) |
| Compare setups, direction, symbol and execution. Discuss the differences with Codex. Journal examples above are fictional. | Read the source, run one of 13 original strategies with synthetic or Yahoo data, and ask for an explanation of the output. |

**Course library** searches all 307 files in the pinned [awesome-claude-trading snapshot](vendor/awesome-claude-trading). Read an English, Japanese or Chinese chapter, follow its local links or open its source in GitHub. The Quant track adapts the 30-day plan, 91 glossary terms, seven workflow steps, eight checkpoints and 25 review checks. Command templates are reading material. The lab executes the included strategy scripts only.

### How to interpret a run

- The builder uses a specific, reproducible interpretation of TJR-style concepts. A sweep must pierce and reclaim a prior extreme. Confirmation uses the opposite rolling range boundary. The block is the last opposite candle since the sweep. All entries require a directional three-candle gap.
- The earliest entry is the next bar. A stop takes priority on an ambiguous candle. A fill-bar target requires a confirming close. The final candle closes outstanding positions. The simulator has one active order or position and assumes full fills.
- **1R** is initial entry-to-stop risk. Net R deducts both sides’ costs. Drawdown is the largest fall from the running peak of cumulative net R. The normal interval for average R assumes independent observations. It is hidden below 30 trades.
- The first 70% and final 30% are split by candle count. Trades crossing the boundary appear in the combined sample only. Revisiting the same final sample while optimizing rules weakens the test.
- Market requests return up to 300 completed candles. Coinbase supplies crypto pairs. Yahoo supplies recent equity history and limits available dates by interval. For longer runs import 30–100,000 ordered OHLC rows with UTC ISO time or Unix seconds or milliseconds.

```csv
time,open,high,low,close
2025-01-02T14:30:00Z,101,103,100,102
2025-01-02T14:35:00Z,102,104,101,103
```

Runs with fills are saved as separate Strategy tests. Replay trades can populate the journal. This separation keeps automated experiments out of your execution grades. Original Python scripts use their own portfolio assumptions and defaults. Synthetic output is a software check. No backtest predicts future performance.

## Data and privacy

- Browser storage holds lessons, saved simulations, journal, habits and the last eight tutor exchanges. Clearing site data can erase progress. Export your journal and keep backups. Obsidian reports are one-way snapshots.
- The launcher starts a loopback connector with a session token. When a vault is configured, **Trading journal**, **Backtests** and **Market replay** in its `Edgework` folder refresh automatically. Keep personal annotations in **Practice review**. Generated reports can include your trade notes.
- **Ask Codex** sends the question and checked selections through your signed-in CLI. Review the preview first. Journal notes are off by default. A previous turn, group labels or attached results may contain information you shared earlier. Clear chat removes the local exchanges. Treat AI feedback as fallible.
- Scripts run locally with the permissions of the signed-in Windows user. Only run a trusted checkout. The connector is for a single-user computer. Avoid exposing its port or sharing its launch URL.

## Development

```powershell
npm ci
npm run build
npm test
```

The build regenerates the local learning map and searchable library. Tests use Brave or the executable in `BROWSER_PATH`. Browser checks use a temporary profile and an isolated connector on port 47833. Set `PYTHON_TEST=1`, `MARKET_TEST=1` or `AI_TEST=1` for optional integration tests. The AI test sends fictional records and consumes Codex usage. Set `CAPTURE=1` to update screenshots.

[Simulation engine](engine.js) · [Studio](research.js) · [Local services](services.cjs) · [Vault connector](bridge.cjs) · [Test cases](tests/engine.test.cjs)

## Credits

Based on [awesome-claude-trading by RitOnchain](https://github.com/RitOnchain/awesome-claude-trading/tree/4c1ddb2f9cc33f467e179cd5efd3461968863919). The [upstream license](rit-license.txt) covers its MIT code and [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) written content. Edgework adds navigation, abridged examples, original exercises, feedback and local execution. The upstream directory preserves the pinned Git tree.

Bundled dependencies include [Marked](vendor/marked.LICENSE), [DOMPurify](vendor/dompurify.LICENSE), [Barlow Condensed](fonts/barlowcondensed-license.txt) and [DM Sans](fonts/dmsans-license.txt). Edgework is an independent educational project. It has no broker connection or real-money order function.
