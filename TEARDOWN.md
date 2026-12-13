# Edgework / implementation notes

The old home screen coupled DOM lessons with a fixed WebGL mountain flight and a static fallback. The redesign uses the existing local file launcher and plain JS. The old flight script and scene assets are no longer loaded. There is no external clone target in the confirmed broadcast brief.

## Surface map

- Today uses a DOM question and a responsive SVG. deck.js derives 68 historical decisions from 30 stored windows, skips ambiguous candles and deduplicates timestamps per market. The chart can be inspected with the pointer or left and right keys. A hollow marker identifies the close after a decision.
- The film room uses SVG covers, native MP4 playback, captions incorporated in the video and text transcripts. Each lesson has a film, and each decision has its own matching clip. The original two explainers are also available.
- The chart review opens the corresponding longer practice window. A setup grade and per-attempt mistake history live in edgework.chartLessons. Existing scores have no reconstructed history. New chart decisions, retries and video progress use edgework.broadcast.v1. Practice days use the existing local habit log. The journal, replay and backtests retain their existing Obsidian connector.
- The course, reading, quiz and grading screens use DOM controls and the existing local state. The interactive replay and grading charts remain SVG.
- The dashboard has no server-side route build step. Start Edgework.cmd runs the existing local connector for live feeds and Markdown reports. Open index.html directly for offline charts, reading and videos. Use the same browser profile to continue saved work.

## Course source

Course switches between RitOnchain’s Quant foundations plan and Edgework’s chart lessons. The selected track is remembered. The two courses have independent completion records. Both can earn practice days. Quant progress, notes and rule-set reviews stay in this browser under edgework.quant.v1. A strategy sent from Day 28 becomes an editable draft until saved through the existing strategy test form.

Run `node import-course.cjs` inside trading-course to rebuild the data-only snapshot from the installed awesome-claude-trading skill. The importer reads Markdown and the upstream license. It checks the structure before writing rit-course.js and rit-license.txt. Review any changes in lesson order against quant.js before distributing an updated snapshot. The source commit is recorded in rit-course.js. Python and Claude commands are separate exercises, never executed by this importer.

## Rebuilding the films

From trading-course in PowerShell, with Node, Windows PowerShell, Microsoft Zira Desktop, FFmpeg, Python, Pillow, fontTools and Brotli available, run the commands below in order. The intermediate JSON, fonts and WAVs are disposable. The app only needs the finished films and the JS transcripts. Keep the deck order and videos together.

    node build-films/prepare.cjs
    powershell.exe -NoProfile -File build-films/narrate.ps1
    powershell.exe -NoProfile -File build-films/narrate.ps1 calls c
    python build-films/produce.py
    python build-films/highlights.py

## Verification

Inspected home at 1440, 768 and 390 pixels in Brave. Checked all ten routes for document overflow at 320, 390, 768, 1024 and 1440 pixels and ran automated accessibility checks on route entry. Tested chart decisions, playback, read-through, failed grading, retry after a reload, progress, day rollover, search, lesson access, replay fills and journal recording. Tested the data connector with journal exports intercepted in the test profile. FFprobe checked H.264 and AAC streams and durations for all 98 new movies. The redesign intentionally replaces the old composition, so pixel identity to the former dashboard is not a quality target.

