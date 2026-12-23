# Maestro Mix Check

[Open the tool](https://timkeeeeeen.github.io/maestro-mix-check/) · [Ask a question](https://github.com/timkeeeeeen/maestro-mix-check/discussions)

How sensitive is a benchmark to the mix of industries, regions or channels in the sample? Mix Check calculates the overall percentage, the mean of the group percentages and the result when you remove each group in turn.

## A worked example

In [Maestro’s LinkedIn ad format study](https://maestrogtm.com/linkedin-ad-format-study/), 1,286 of 24,135 ads used documents. That gives a document share of 5.33% when every ad gets one vote. Give each of the ten industries one vote and the average is 4.81%.

IT and security accounts for 454 document ads out of 5,926 ads. Removing that industry leaves 832 document ads out of 18,209, or 4.57%. That shift of −0.76 percentage points tells you how much the industry affects the pooled result. Keep it in the sample if it belongs in the population you want to describe.

The four examples use the December 20, 2026 study’s published industry counts. Its sample uses database storage blocks and counts ad records. One advertiser can have many ads. The data do not measure ad spend, effectiveness or changes over time.

## Use your own counts

Choose **Use my data**. Paste 2–500 tab-separated rows from a spreadsheet. The three columns are group, matching count and total count. Omit the header. Here is an example with qualified leads and total leads by channel.

```text
Search	30	150
Events	12	30
Social	44	400
```

Use the same definition of a match in every row and assign each record to one group. The tool checks row labels and counts. Only you can check whether the groups overlap.

**Calculate** ranks groups by the absolute size of the shift. Each calculation starts from the full sample. The CSV includes each group’s own percentage, the percentage without it and the signed difference in percentage points. The rankings are descriptive and do not establish statistical significance.

The browser does the math locally. The app has no analytics, storage or data upload. Use aggregate counts and keep downloaded files private.

## Run locally

With Python 3, run `python3 -m http.server 8000 --bind 127.0.0.1 --directory docs` and open http://127.0.0.1:8000/. Run `node --test` with Node.js 20 or later to check the calculations, examples, input limits and CSV export. No package installation is required.

MIT license.
