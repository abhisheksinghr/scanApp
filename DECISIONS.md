# Dashboard — Decision Note

## What I prioritised

The brief said a manager needs to open this in the morning and immediately know if something went wrong. That one sentence shaped everything. I didn't want them scrolling or doing mental math — so the first thing on screen is an alert strip. If failure rate spiked overnight, or if there are suspicious scans, it's right there. Below that is a summary grid with the key numbers at a glance. Everything else — partner breakdowns, operator table, failure reasons — lives further down for when they want to dig in.

## Tradeoffs I made

I kept the UI simple on purpose. No charts, no maps. At 100 events, a table communicates more clearly than a bar chart, and I didn't want to add visual complexity that doesn't earn its place. If the data volume scaled up significantly, I'd revisit that.

I also made a deliberate call on what counts as an alert vs. what's just informational. Things like operator-partner mismatches and dispatches without ownership transfer are hard flags — in a real custody chain, those aren't noise, they're either a pipeline bug or a process violation. Whereas something like outdated app version is surfaced in the summary but doesn't trigger an alert unless it's widespread.

## What the data told me

When I was building the mock data, I tried to think about what a real overnight run actually looks like — and it's rarely uniformly bad. Usually there's one operator causing most of the problems, one device or location with connectivity issues, and one partner who hasn't updated their app. So I built that in: O7 has a disproportionately high failure and suspicious rate, O3 has degraded GPS accuracy, and P3 is mostly on an outdated app version. I also added a small percentage of scans where the operator's partner ID doesn't match their assigned partner — that kind of inconsistency shows up in real systems when operators get reassigned or data gets misrouted.

## What I'd build next

A few things feel like natural next steps. First, a time-series view — knowing there were 30 failures is less useful than knowing they all happened in a 20-minute window at 3am. Second, drill-down: tapping an operator row should show their actual scans, not just the count. Third, a session timeline to visualise the action sequence within a session — you can spot missing steps like a dispatch with no prior verify. And longer term, push notifications so the manager doesn't have to open the app to find out something went wrong overnight.
