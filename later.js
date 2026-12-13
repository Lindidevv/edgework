// Each exercise uses hypothetical prices, fills and outcomes.
window.later = [
  {
    title: "Expected value",
    intro: "Find what one sweep-and-retest trade earned on average, including the losing attempts.",
    steps: [
      ["Choose a common unit", "Call your planned initial risk 1R. If a simulated stop would cost $40, a $60 gain earns 1.5R. Keep that original denominator even if you move the stop."],
      ["Weight both outcomes", "Of ten fair value gap entries, four earn 2R each and six lose 1R each. The sum is 8R − 6R = 2R. Divide by all ten trades for an average of +0.2R."],
      ["Deduct costs", "A round trip costing 0.05R leaves +0.15R per attempt. This small sample estimates past performance. A future group of ten could easily lose money."]
    ],
    homework: ["Calculate the mean of +2R, −1R, −1R, +1.5R and 0R.", "Deduct 0.04R per trade. Explain how a flat trade affects the denominator."],
    quiz: [
      ["Three +2R wins and seven −1R losses give what average?", ["+0.3R", "−0.1R", "−1R"], 1, "The ten attempts lose 1R in total, or 0.1R each."],
      ["A +0.08R gross average costs 0.1R per trade. What remains?", ["−0.02R", "+0.18R", "+0.02R"], 0, "Subtract 0.1 from 0.08 once per trade."]
    ]
  },
  {
    title: "Risk and reward",
    intro: "Measure the distance to invalidation and compare it with the room to your target.",
    steps: [
      ["Mark the price levels", "A fictional stock sweeps a low, closes above a swing and pulls back to a gap. Sketch a long entry at $52, a stop at $51 and a target at $54."],
      ["Measure the payoff", "The downside is $1 per share and the upside is $2. Risk to reward is 1 to 2, so a full target would earn 2R before costs."],
      ["Check actual exits", "Taking half at $53 and half at $54 earns 0.5 × 1R + 0.5 × 2R = 1.5R. Use that realized result when measuring the strategy."]
    ],
    homework: ["Sketch a short at 110 with a stop at 112 and a target at 104. Calculate the planned reward in R.", "Calculate the result if half exits at 108 and half at 110, ignoring fees."],
    quiz: [
      ["Long at 40, stop at 38, target at 46. What is the planned reward?", ["2R", "6R", "3R"], 2, "Six points of reward divided by two points of risk equals three."],
      ["Half exits at +2R and half at entry. What did the position earn before costs?", ["+1R", "+2R", "0R"], 0, "Only half the initial size earned 2R."]
    ]
  },
  {
    title: "Break-even win rate",
    intro: "Calculate how often a setup must win to cover its losses.",
    steps: [
      ["State the assumptions", "Start with two outcomes and no scratches. Let W be the average win and L the positive size of the average loss. At break-even, wins exactly pay for losses."],
      ["Find the threshold", "Divide L by W + L. With a 2R win and a 1R loss, 1 ÷ 3 is about 33.3%. One full win covers two full losses."],
      ["Include friction", "A 0.1R cost per trade reduces the win to 1.9R and increases the loss to 1.1R. Now the threshold is 1.1 ÷ 3, about 36.7%. Use actual average exits."]
    ],
    homework: ["Find the threshold for 1.5R winners and 1R losses.", "Repeat after charging 0.05R per trade and compare the two rates."],
    quiz: [
      ["With equal-sized wins and losses before costs, what rate breaks even?", ["25%", "50%", "75%"], 1, "One win covers one loss."],
      ["Average net win 3R, average net loss 1R. What is the threshold?", ["33.3%", "75%", "25%"], 2, "One divided by four equals 25%."]
    ]
  },
  {
    title: "Position sizing",
    intro: "Translate a paper loss budget into a number of shares.",
    steps: [
      ["Set a practice budget", "Use a fictional $10,000 simulator account and a $50 planned loss for this exercise. Choose the stop from your setup’s invalidation rule before calculating quantity."],
      ["Divide by risk per unit", "An entry at $80 with a $79.20 stop risks $0.80 per share. Allow another $0.05 per share for costs. Divide $50 by $0.85 and round down to 58 whole shares."],
      ["Check the constraints", "58 × $0.85 = $49.30 of modeled risk. Check buying power too. Gaps can produce worse fills. For futures, convert points to dollars per contract before dividing."]
    ],
    homework: ["Size a fictional $30 budget with $1.20 stop distance and $0.05 costs per share.", "Repeat with twice the stop distance. Explain why rounding up can exceed the budget."],
    quiz: [
      ["A $45 budget and $2 risk per whole share permit how many shares?", ["23", "22", "45"], 1, "22 shares model $44 of risk. A 23rd raises it to $46."],
      ["One contract risks $75 against a $50 budget. What fits?", ["Zero contracts", "One contract", "Two contracts"], 0, "The minimum unit already exceeds the exercise budget."]
    ]
  },
  {
    title: "Drawdowns and losing streaks",
    intro: "Follow your simulated balance from its high point through a losing stretch.",
    steps: [
      ["Track the running peak", "After each closed trade, record the highest balance so far. A path from $1,000 to $1,100 to $990 has a $110 drop from its peak."],
      ["Measure recovery", "Divide $110 by $1,100 to get a 10% drawdown. Returning to the peak requires $110 ÷ $990, about 11.1% growth from the lower balance."],
      ["Put streaks in context", "Assume independent trades with a constant 50% loss probability. The next three all lose with probability 0.5³ = 12.5%. A long series contains many chances for that streak. Real losses may cluster."]
    ],
    homework: ["Find the maximum percentage drawdown along 100, 105, 96, 108, 90, 100.", "Write a simulator pause rule and a checklist for reviewing a run of losses."],
    quiz: [
      ["A fall from 200 to 160 is what drawdown?", ["40%", "25%", "20%"], 2, "The decline is 40 out of the peak of 200."],
      ["What gain takes 160 back to 200?", ["20%", "25%", "40%"], 1, "The recovery uses 160 as its denominator."]
    ]
  },
  {
    title: "Trading math review",
    intro: "Audit a small set of trades from entry to final balance.",
    steps: [
      ["Rebuild the sample", "Five hypothetical gap entries finish at +2R, −1R, −1R, +2R and −1R before fees. Count two wins in five attempts, a 40% observed win rate."],
      ["Calculate the net", "The series adds to +1R. Five round trips at 0.06R cost 0.30R, leaving +0.70R total or +0.14R per trade."],
      ["Follow the path", "Net cumulative results are 1.94, 0.88, −0.18, 1.76 and 0.70R. The worst fall runs from 1.94R to −0.18R, a 2.12R drawdown. A positive average can hide a difficult path."]
    ],
    homework: ["Recalculate this sample with each win cut to 1.5R.", "Draw the new cumulative line. Report net average, drawdown and one limitation of five observations."],
    quiz: [
      ["Which statistic changes when the same net trades are reordered?", ["Mean return", "Win rate", "Maximum drawdown can change"], 2, "Peaks and troughs depend on sequence."],
      ["A series totals +3R over 12 trades after costs. What is its mean?", ["+0.25R", "+3R", "+4R"], 0, "Divide total net R by all 12 attempts."]
    ]
  },
  {
    title: "Objective trading rules",
    intro: "Turn a familiar chart pattern into instructions another learner could reproduce.",
    steps: [
      ["Fix the context", "Use a fictional US stock, five-minute candles and New York local time. Mark the prior regular session low before 9:30. Examine only candles closing by 11:00."],
      ["Define each event", "For this exercise a sweep trades below that low and closes back above it. A later candle must close above the last confirmed swing high known before the sweep. Require one lower high on either side of that swing."],
      ["Finish the rule", "For a bullish three-candle gap, the third low must exceed the first high. After confirmation, test a midpoint buy on a trade through within three bars. Stop one cent below the sweep low, target 2R and close any open trade at 11:00. Cancel pending orders then."]
    ],
    homework: ["Write a mirrored short setup with exact times, levels and cancellation rules.", "Give a second reader one replay and check whether you both choose the same candles."],
    quiz: [
      ["Which trigger is reproducible?", ["A strong move", "A five-minute close above the marked high", "A convincing bounce"], 1, "The timeframe, closing price and reference level are observable."],
      ["When can the third candle confirm a gap under these rules?", ["At its close", "At its open", "Before the sweep"], 0, "Its low can change while the candle is forming."]
    ]
  },
  {
    title: "Backtest a TJR setup",
    intro: "Replay one setup in chronological order and record every eligible attempt.",
    steps: [
      ["Separate your data", "Choose consecutive practice sessions and reserve a later block for Day 28. Use timestamped open, high, low and close data. Record missing bars and keep future candles hidden."],
      ["Simulate the entry", "A sweep reaches 99.51 before a confirmed shift. A gap spans 100 to 100.40, so the midpoint is 100.20. A later bar trading through that price qualifies under the practice rule. A 99.50 stop gives 0.70 risk and a 101.60 target at 2R."],
      ["Handle uncertainty", "If one bar reaches both stop and target, its range cannot tell you which came first. Check finer data or flag the trade and report both possible outcomes. Record unfilled orders separately."]
    ],
    homework: ["Replay five consecutive sessions, saving a chart before each entry and after each exit.", "Count signals, fills, expired orders and ambiguous outcomes. Explain any missing bars."],
    quiz: [
      ["A buy limit expires untouched. What belongs in the log?", ["A loss", "A flat filled trade", "An unfilled order"], 2, "An unfilled signal never created a position."],
      ["Both exits appear in one candle. What can the range establish?", ["Target first", "Both levels were reached", "Stop first"], 1, "The range alone omits the path between high and low."]
    ]
  },
  {
    title: "Hindsight bias",
    intro: "Find information that quietly leaks from later candles into earlier decisions.",
    steps: [
      ["Timestamp the evidence", "Label candles by closing time. A swing high at 10:00 requires a lower high on the next five-minute candle. You can first confirm it at 10:05."],
      ["Freeze the decision", "Before advancing replay, write the direction, trigger and cancellation reason. Save the screenshot. If a bullish bias depends on today’s final daily close, it is unavailable at 10:05."],
      ["Audit the labels", "Cover the right side of a winning chart and mark the setup again. If your preferred swing changes once the rally disappears, replace the subjective label with a timestamped rule."]
    ],
    homework: ["Mark five swings and write the earliest time each became knowable.", "Find a chart where a later move changed your interpretation. Rewrite the original decision using only earlier information."],
    quiz: [
      ["A 10:15 pivot needs two later five-minute bars. When is it confirmed?", ["10:15", "10:25", "10:20"], 1, "Two completed bars add ten minutes."],
      ["Which reference is available at today’s regular-session open?", ["Today’s closing price", "Today’s full range", "Yesterday’s regular-session low"], 2, "The prior session has already finished."]
    ]
  },
  {
    title: "Overfitting",
    intro: "Check whether a promising rule depends on one lucky combination of settings.",
    steps: [
      ["Count the versions", "Five entry depths, four expiration times and three targets create 60 combinations. Selecting the highest return gives luck 60 opportunities to look convincing."],
      ["Inspect neighbors", "On practice data, expiry at two, three and four bars earns −0.1R, +0.6R and −0.2R per trade. Investigate what makes three bars special and whether a handful of trades explain the spike."],
      ["Freeze one hypothesis", "Write the chosen rule, rationale and failure criteria before opening the reserved period. Once a period has guided revisions, classify it as development data."]
    ],
    homework: ["List every setting you have tried, including abandoned variants.", "Choose one parameter and compare nearby values on development data. Keep the final period sealed."],
    quiz: [
      ["Three stops and six targets create how many pairs?", ["18", "9", "3"], 0, "Each of three stops pairs with six targets."],
      ["You changed a filter after seeing the holdout. How should you classify those dates?", ["Untouched", "Development data", "Future proof"], 1, "Those observations influenced your chosen rule."]
    ]
  },
  {
    title: "Trading costs",
    intro: "Reconcile a chart’s apparent profit with a simulated fill report.",
    steps: [
      ["Identify the spread", "With a 50.00 bid and 50.04 ask, an immediate buy at the ask and sale at the unchanged bid costs $0.04 per share. A chart drawn at the midpoint can hide this."],
      ["Reconcile your fills", "A 100-share buy fills at 50.05 and a sale at 50.25. The $20 difference already includes the quoted prices you received. Subtract $2 total commissions for an $18 net gain."],
      ["Stress the model", "If your replay uses idealized prices, estimate spread, slippage and fees separately. Recalculate with doubled friction. For actual fills, avoid charging the same spread twice."]
    ],
    homework: ["Estimate costs for a 50-share round trip with a $0.06 spread and $1 total fees at unchanged quotes.", "Compare your replay mean under normal and doubled estimated costs."],
    quiz: [
      ["Bid 20.10 and ask 20.13 imply which spread?", ["$0.13", "$0.23", "$0.03"], 2, "The ask exceeds the bid by three cents."],
      ["A $15 fill-to-fill gain has $3 total fees. What remains?", ["$12", "$18", "$9"], 0, "Subtract the total fees once."]
    ]
  },
  {
    title: "Trading sessions",
    intro: "Compare time windows while holding the rest of your setup constant.",
    steps: [
      ["Declare the windows", "On five-minute US stock data, group entries by New York local time. Test 9:30 to before 10:30 and 10:30 to before 11:30. Use the same setup and exit horizon for each group."],
      ["Compare like with like", "The first window produces +4R across 20 fills. The second produces +3R across six. Their averages are +0.2R and +0.5R, but the second estimate comes from far fewer trades."],
      ["Check what else changed", "Compare spreads, news days and missing records. Convert timestamps with a named time zone so seasonal clock changes do not shift your windows."]
    ],
    homework: ["Group practice entries into two non-overlapping windows and report count, net mean and worst loss.", "Describe one reason a difference between the two groups might disappear."],
    quiz: [
      ["Which window contains 10:30 under today’s rule?", ["The first", "The second", "Both"], 1, "The first interval excludes its end."],
      ["What accompanies each average to show how much evidence it has?", ["Chart color", "Highest stock price", "Number of observations"], 2, "An average based on six fills deserves different confidence from one based on hundreds."]
    ]
  },
  {
    title: "Review your backtest",
    intro: "Write a short research report someone else can check.",
    steps: [
      ["Reconcile the counts", "Of 30 signals, 22 fill, six expire and two lack data. Label the two unknown cases and explain how excluding them could affect the result."],
      ["Report the distribution", "Suppose net winners total 12R and absolute net losses total 10R. Profit factor is 12 ÷ 10 = 1.2. Net mean across 22 fills is 2 ÷ 22, or about 0.09R."],
      ["Challenge the result", "If one winner contributes 4R, removing it would leave −2R. Keep it in the main record and report the sensitivity alongside drawdown, costs and dates."]
    ],
    homework: ["Summarize the test in five lines covering dates, rules, count, costs and results.", "Recalculate without the largest winner as a sensitivity check. Document the main limitation."],
    quiz: [
      ["Gross winning amounts total 9R and losses total 6R in magnitude. Profit factor?", ["1.5", "3", "0.67"], 0, "Divide the sum of gains by the magnitude of losses."],
      ["One trade explains the entire gain. What should the report include?", ["Only that trade", "Full results and a sensitivity check", "Only the adjusted result"], 1, "Show how strongly the conclusion depends on one observation."]
    ]
  },
  {
    title: "Displacement",
    intro: "Give a forceful move away from a sweep a measurable definition.",
    steps: [
      ["Measure the body", "Subtract the open from the close and take the absolute value. A candle opening at 100 and closing at 100.80 has a body of 0.80, regardless of its wicks."],
      ["Compare recent candles", "For this experiment, require a bullish body at least twice the median body of the previous ten completed bars. With a median of 0.35, the cutoff is 0.70. The 0.80 example qualifies."],
      ["Test the extra filter", "Keep the original sweep and shift rules. Tag each candidate with whether it passed the body test. Compare net results and trade counts for both groups before drawing a conclusion."]
    ],
    homework: ["Measure the previous ten bodies on a replay chart and calculate the cutoff before advancing.", "Find one qualifying move that fails and one that succeeds. Record what was visible at confirmation."],
    quiz: [
      ["Open 12, high 15, low 11, close 14. What is the body size?", ["4", "2", "3"], 1, "The body spans open to close."],
      ["The prior median is 0.60. Which body meets the two-times rule?", ["0.90", "1.19", "1.20"], 2, "Twice 0.60 is 1.20, and equality qualifies."]
    ]
  },
  {
    title: "Internal and external liquidity",
    intro: "Use a fixed price range to classify the levels on your chart.",
    steps: [
      ["Draw the boundaries", "Mark yesterday’s regular-session low of 95 and high of 105. In this exercise, liquidity beyond those boundaries is called external. Actual resting order quantities remain unknown."],
      ["Label the interior", "A local swing high at 102 and a gap from 98 to 99 sit inside this range. Record which internal level price encounters first after a sweep below 95."],
      ["Track the path", "A recovery through 99 followed by a reversal at 102 never reached the far boundary at 105. Record each event separately so a partial recovery cannot count as a full-range move."]
    ],
    homework: ["Mark two internal references and both external sides on yesterday’s range.", "Replay ten sessions and count how often price reaches your chosen internal level before the opposite boundary or session end."],
    quiz: [
      ["Which price is outside the 95–105 range?", ["106", "100", "101"], 0, "106 exceeds the marked upper boundary."],
      ["A wick crosses 105. What can you verify from the chart?", ["Exact stop volume", "Price traded above the high", "A reversal is certain"], 1, "A candle records prices. It cannot identify all orders or future direction."]
    ]
  },
  {
    title: "Market structure shifts",
    intro: "Separate a wick through a swing from a confirmed change under your rules.",
    steps: [
      ["Pick the swing first", "Before a downside sweep, mark the most recent confirmed lower high. In this bullish exercise it sits at 101.20. Keep that reference frozen through the test."],
      ["Wait for the close", "One five-minute candle reaches 101.35 but closes at 101.10. The next closes at 101.32. Only the second close exceeds the reference and confirms the exercise’s shift."],
      ["Respect the sequence", "Log the sweep time, confirmation time and first later eligible retest. A pullback that happened before the confirmation cannot fill a trade that required confirmation."]
    ],
    homework: ["Find three wick-only breaks and three closing breaks on replay.", "Write a bearish mirror rule and mark when its reference swing became available."],
    quiz: [
      ["The marked high is 80. Which close strictly clears it?", ["79.99", "80.00", "80.01"], 2, "The rule needs a price greater than 80."],
      ["When should the reference for this exercise be fixed?", ["Before the sweep", "After the target", "After viewing the full day"], 0, "Freezing the level removes the temptation to select it after seeing the move."]
    ]
  },
  {
    title: "Premium and discount",
    intro: "Place a gap relative to the midpoint of a range you chose in advance.",
    steps: [
      ["Calculate equilibrium", "Add the fixed high and low and divide by two. A range from 120 to 140 has an equilibrium at 130. Prices below 130 are in the discount half and those above are in premium."],
      ["Classify the entry", "A bullish gap runs from 128 to 131. It crosses equilibrium, so classify the proposed midpoint entry at 129.50. That price falls in the lower half."],
      ["Test range dependence", "Another range from 110 to 140 has a midpoint of 125. The same entry now sits in premium. Write down your range-selection rule before reviewing outcomes."]
    ],
    homework: ["Calculate equilibrium for three completed session ranges.", "Tag each proposed entry as above, below or exactly at the midpoint. Keep all outcomes in the comparison."],
    quiz: [
      ["What is equilibrium for 42 to 58?", ["8", "50", "52"], 1, "The midpoint is (42 + 58) ÷ 2."],
      ["An entry equals equilibrium. Which label fits?", ["Premium", "Discount", "At the midpoint"], 2, "The boundary belongs to neither open half."]
    ]
  },
  {
    title: "Inverse fair value gaps",
    intro: "Test a precise version of the idea that a failed gap may change roles.",
    steps: [
      ["Locate the original gap", "A three-candle bullish gap exists in this exercise when the first high is below the third low. With a first high of 50 and a third low of 50.40, mark the interval between them."],
      ["Define the failure", "Require a later five-minute close below the lower edge at 50. A wick to 49.90 closing at 50.10 fails this condition. A close at 49.95 qualifies."],
      ["Observe a later retest", "Track whether price revisits the interval from below within five bars and closes back below 50. Log retests, no returns and breaks above 50.40. This is a hypothesis about price behavior."]
    ],
    homework: ["Label the original gap, failure close and first later return on five examples.", "Write a mirrored definition for a failed bearish gap and give one counterexample."],
    quiz: [
      ["Which close breaks below a bullish gap spanning 30 to 31?", ["29.99", "30.00", "30.20"], 0, "29.99 closes strictly below the lower edge."],
      ["No return occurs within five bars. What is the label?", ["Successful retest", "No retest", "Automatic loss"], 1, "The return condition never occurred in the chosen window."]
    ]
  },
  {
    title: "SMT divergence",
    intro: "Compare the behavior of two related markets at their own prior extremes.",
    steps: [
      ["Align the observations", "Use two fictional index funds A and B on the same five-minute clock and session. Mark each fund’s previous regular-session low separately. Check for missing bars."],
      ["Compare the breaks", "A trades at 99.80 below its prior low of 100. B trades no lower than 200.40 against its prior low of 200. Only A undercuts its reference. This is the divergence label for this exercise."],
      ["Control the comparison", "Freeze the label at the close of that interval. Compare A’s usual setup with and without the divergence tag. Different index exposures can explain disagreement, so a divergence alone gives no guaranteed direction."]
    ],
    homework: ["Choose a pair and write down why their behavior might be related.", "Collect five matched observations, including one where both instruments break their previous lows."],
    quiz: [
      ["Both funds undercut their own prior lows. How does this exercise classify the pair?", ["Divergence", "Missing data", "Agreement"], 2, "The comparison asks whether exactly one fund breaks its level."],
      ["One fund has no recorded candle. What is the best label?", ["Unknown", "Held the low", "Confirmed reversal"], 0, "Missing prices cannot establish whether the level held."]
    ]
  },
  {
    title: "Compare confirmations",
    intro: "Measure what an extra condition adds and what opportunities it removes.",
    steps: [
      ["Build a baseline", "Keep all 40 practice entries that meet the original sweep, shift and retest rules. Suppose they earn +4R net. That is +0.10R per attempt."],
      ["Apply one tag", "A displacement filter retains 12 trades earning +3R, or +0.25R each. The omitted 28 earned +1R combined. Average payoff rose while total payoff fell."],
      ["Decide what matters", "Compare frequency, drawdown, total net R and mean R on the same dates. Record each filter you try. Keep a later period untouched for one final comparison."]
    ],
    homework: ["Compare one confirmation with the original rules in a table using identical dates and costs.", "Explain whether the retained sample is large enough to justify any strong conclusion."],
    quiz: [
      ["12 of 40 entries pass. What percentage remains?", ["40%", "30%", "12%"], 1, "12 ÷ 40 equals 0.30."],
      ["Why change one condition per comparison?", ["To guarantee profit", "To eliminate losses", "To isolate its effect"], 2, "Several simultaneous changes make attribution difficult."]
    ]
  },
  {
    title: "Entry checklist",
    intro: "Make each replay decision reproducible before revealing the next candle.",
    steps: [
      ["Separate required conditions", "List your market, session, marked level, valid sweep, confirmed shift and gap. Write each as a yes-or-no question. Put optional research tags in a separate column."],
      ["Check the order", "At 10:10 the low is swept. At 10:15 a wick crosses the swing but the candle closes below it. The close requirement remains false, so the checklist says wait."],
      ["Record skipped trades", "If the shift arrives after your cutoff, mark the opportunity expired. Keep the screenshot and reason even if a large rally follows. A correct skip demonstrates that you followed the rule."]
    ],
    homework: ["Write six required checks and one optional observation for your setup.", "Apply them to five hidden-future charts. Record take, wait or skip with a reason."],
    quiz: [
      ["One mandatory condition is missing at expiry. What follows?", ["Skip", "Enter half size", "Remove the condition"], 0, "The opportunity expired before all required conditions were true."],
      ["Which item can be checked consistently?", ["Looks clean", "Closed above the marked high", "Feels ready"], 1, "Two readers can compare the close with the same reference."]
    ]
  },
  {
    title: "Exit rules",
    intro: "Define what ends a trade before the market tests your decision.",
    steps: [
      ["Write three exits", "Specify the invalidation stop, profit target and time exit. For a simulated long at 70, use a stop at 69, a target at 72 and a 15:45 New York time exit if still open."],
      ["Replay the first event", "The high reaches 71.80 and the low stays above 69. At 15:45 the modeled exit is 70.40. The realized result is +0.4R before fees, despite a larger earlier paper gain."],
      ["Model adverse fills", "If price gaps from 69.20 to 68.70 through a sell stop and fills at 68.70, the loss is 1.3R before costs. Keep the actual simulated fill in the record."]
    ],
    homework: ["Write a complete short exit plan including a timed close.", "Replay three trades and compare the planned exit with the first event that actually occurred."],
    quiz: [
      ["A stop triggers at 69 but fills at 68.70. Which value determines the sale proceeds?", ["69", "69.20", "68.70"], 2, "The execution price determines the realized result."],
      ["Neither price exit occurs by the time limit. Which rule applies?", ["Time exit", "Extend the target", "Delete the trade"], 0, "The plan includes a deadline for open positions."]
    ]
  },
  {
    title: "Compare profit targets",
    intro: "Replay identical entries with two different ways of taking profit.",
    steps: [
      ["Freeze both plans", "Plan A exits everything at +2R. Plan B takes half at +1R and half at +2R, keeping the original −1R stop for the remainder. Both use the same time exit."],
      ["Follow two paths", "A direct move to +2R gives A +2R and B +1.5R. A move to +1R followed by the original stop gives A −1R and B 0R before fees."],
      ["Compare pairs", "For each entry subtract A’s net result from B’s. Record additional execution costs and ambiguous bars. Summarize the mean difference and worst drawdown for both methods."]
    ],
    homework: ["Run both exit rules on the same ten development trades.", "Identify which paths favored each plan and calculate the average paired difference after costs."],
    quiz: [
      ["Half earns +1R and half loses −1R. What is the gross position result?", ["+1R", "0R", "−0.5R"], 1, "Equal halves contribute +0.5R and −0.5R."],
      ["What stays fixed when testing only exits?", ["Final results", "Number of winners", "Entry dates and prices"], 2, "Matching entries isolates the effect of the exit rule."]
    ]
  },
  {
    title: "Analyze losing trades",
    intro: "Distinguish a planned loss from a mistake in execution.",
    steps: [
      ["Hide the outcome", "Review the entry screenshot against the checklist. Score each required condition before opening the exit image. This prevents a red result from influencing your process grade."],
      ["Classify the cause", "Trade A met every condition and lost 1R. Trade B entered before the shift and lost 0.6R. A is a compliant loss. B is an early-entry error even though it cost less."],
      ["Choose a correction", "If four of ten reviewed losses were early entries, record that frequency among losses. Check all entries too. Add a timestamp for the confirming close and review adherence next week."]
    ],
    homework: ["Review five losing trades with results hidden first. Separate rule violations from compliant losses.", "Choose one repeated mistake and specify a change you can observe during the next replay."],
    quiz: [
      ["A valid setup hits its planned stop. What does that establish?", ["A compliant loss occurred", "The setup always fails", "The stop must be widened"], 0, "A single outcome cannot settle the quality of the strategy."],
      ["Which measure tracks early-entry behavior across all fills?", ["Average winner", "Early entries divided by fills", "Longest winning streak"], 1, "Use the count of the behavior and the full relevant population."]
    ]
  },
  {
    title: "Analyze winning trades",
    intro: "Look for lucky deviations and unusually influential winners.",
    steps: [
      ["Grade the decision", "A trade earns 3R despite entering before the shift. Tag the early entry even though it paid. Preserve it in the actual paper record and exclude it from a separate rule-compliant subset."],
      ["Measure concentration", "A set of 20 trades earns +6R net, including one +5R winner. Without that observation, the remaining 19 total +1R. This shows how much the headline depends on one result."],
      ["Compare with losses", "If eight of ten winners had displacement, check the losers too. If 16 of 20 losers had it, both groups show 80%. That tag did little to distinguish them in this sample."]
    ],
    homework: ["Grade five winners using the same checklist as yesterday.", "Compare one feature across winners and losers, recording counts and percentages for each group."],
    quiz: [
      ["A profitable entry violates a required rule. How should it be tagged?", ["Compliant", "Deleted", "Profitable violation"], 2, "The result and adherence are two separate fields."],
      ["A +7R total includes one +8R trade. What did the rest earn?", ["−1R", "+1R", "+15R"], 0, "Subtract 8R from the full 7R."]
    ]
  },
  {
    title: "Market conditions",
    intro: "See whether your setup behaves differently in quieter and faster markets.",
    steps: [
      ["Define a known condition", "Compare yesterday’s high-to-low range with the median of the 20 completed sessions before yesterday. Label it wide if above the median and ordinary otherwise."],
      ["Classify before entry", "Yesterday ranged from 100 to 104, a four-point spread. The prior median was three points. Today begins with a wide prior-session label even if today later trades quietly."],
      ["Compare the groups", "On practice data, count eligible signals, fills, net average and drawdown in each group. Flag missing history. A difference could reflect costs or a small sample, so preserve both groups in your record."]
    ],
    homework: ["Assign the prior-range label to ten sessions using completed data.", "Compare the groups and name a second factor that could explain any observed difference."],
    quiz: [
      ["Yesterday’s range equals the median. What is today’s label?", ["Wide", "Ordinary", "Unknowable"], 1, "The wide label requires a strictly greater range."],
      ["Which input leaks information into a morning decision?", ["Yesterday’s high", "Last week’s close", "Today’s final range"], 2, "The full day has yet to unfold."]
    ]
  },
  {
    title: "Unseen data",
    intro: "Give the frozen setup one honest test on a later period.",
    steps: [
      ["Lock the specification", "Write down the setup version, costs, time window, risk model and criteria for rejecting the idea. Use dates that never influenced your earlier decisions."],
      ["Run the test once", "Suppose the first 70 of 100 sessions were used for development. Apply the frozen rules unchanged to sessions 71 through 100. Record every qualifying trade and every execution issue."],
      ["Interpret the difference", "A development mean of +0.25R and a later mean of −0.05R show a 0.30R decline. Report both counts and uncertainty. Any revision now requires fresh dates for another independent check."]
    ],
    homework: ["Save a dated version of your rules and rejection criteria before opening your reserved period.", "Report net mean, costs, trade count and worst drawdown side by side. Explain what the evidence supports."],
    quiz: [
      ["Which data qualifies for an independent test?", ["Previously unused later dates", "Your favorite winners", "The dates used to select the target"], 0, "Decisions made during development must be independent of the test observations."],
      ["You revised a stop after viewing the results. What is needed for a fresh test?", ["The same dates", "Another untouched period", "Fewer losses in the log"], 1, "The first test has influenced the new specification."]
    ]
  },
  {
    title: "Paper trading",
    intro: "Practice the decisions in real time and measure the gap between plan and execution.",
    steps: [
      ["Prepare the simulator", "Confirm simulated mode, symbol, clock and quantity. Mark prior levels before the session. Write down the valid window and your reasons to stop practicing for the day."],
      ["Record decision times", "A shift closes at 10:05 and a retest occurs at 10:07. You submit at 10:08 after price has left. Record a missed opportunity. Backdating the fill would hide the delay."],
      ["Measure adherence", "Nine of 12 decisions follow your rules. That is 75% adherence. Log execution errors alongside simulated results. Paper fills may omit queueing, slippage and the pressure of actual losses."]
    ],
    homework: ["Complete a paper session with timestamps for signals, orders, fills and skips. A no-trade session is valid.", "Calculate adherence and select one behavior to practice over the next five sessions."],
    quiz: [
      ["A valid retest passed before you submitted. What belongs in the execution log?", ["A modeled winner", "A modeled loser", "A missed opportunity"], 2, "The simulator never filled an order at the earlier price."],
      ["Eight of ten decisions followed the plan. What is adherence?", ["80%", "20%", "8%"], 0, "Eight divided by ten is 0.8."]
    ]
  },
  {
    title: "Your trading plan",
    intro: "Combine the course into a one-page plan you can follow and review in simulation.",
    steps: [
      ["Write the setup", "Specify the symbol, time zone, window and chart interval. Describe the marked level, sweep, confirmed shift, gap, entry and expiry. Include a screenshot of a valid example and one near miss."],
      ["Define limits and exits", "Write how you calculate quantity, where the idea fails and when to exit. For example, a simulator rule might pause after two planned losses or a data outage. Define the review required to resume."],
      ["Schedule the audit", "After each practice block, review counts, mean net R, drawdown, missed signals and adherence. Keep a version history. If evidence is weak, continue simulation and identify the next unanswered question."]
    ],
    homework: ["Write your one-page plan with one worked sizing example, an exit policy and explicit pause criteria.", "Apply it to a fresh replay, record any ambiguous decisions and set a date to review the next practice block."],
    quiz: [
      ["Which instruction is actionable during a simulated data outage?", ["Trust the pattern", "Pause new entries until timestamps are verified", "Increase size"], 1, "A clear trigger and a clear resumption condition make the rule usable."],
      ["What does completing this course establish?", ["Guaranteed future gains", "Automatic readiness for leverage", "A process for testing and reviewing decisions"], 2, "The course teaches a research process. Its completion cannot establish future profitability."]
    ]
  }
]
