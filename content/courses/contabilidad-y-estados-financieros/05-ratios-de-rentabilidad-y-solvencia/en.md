---
title: Profitability and leverage ratios and DuPont analysis
slug: profitability-and-solvency-ratios
objective: Calculate ROE, ROA, leverage and interest coverage, and break down ROE with DuPont analysis to explain where returns come from.
minutes: 50
---

## The real-world situation

Valeria is a credit risk analyst at a bank. Two companies in the same sector apply for a €2 million loan, and both report an 18% return on equity (ROE). The committee wants to approve both: "Same return, same risk." Valeria disagrees. One earns 18% by selling at good margins with little debt; the other gets there with razor-thin margins and leverage that, if interest rates rose, would leave it unable to pay. The figure is the same; the risk is not.

## The concept

**Profitability.**

| Ratio | Formula | What it answers |
|---|---|---|
| Net margin | Net income ÷ Revenue | How much is left from each euro sold? |
| ROA (return on assets) | Net income ÷ Total assets | How much do the company's resources earn? |
| ROE (return on equity) | Net income ÷ Equity | How much do owners earn per euro invested? |

To compare periods, use **average** assets and equity for the period (the mean of opening and closing balances).

**Leverage and solvency.**

| Ratio | Formula | Reading |
|---|---|---|
| Debt to equity | Financial debt ÷ Equity | How much is funded by lenders versus owners |
| Net debt to EBITDA | (Financial debt − Cash) ÷ EBITDA | Years of EBITDA to repay debt; common in loans |
| Interest coverage | EBIT ÷ Interest expense | How many times operating profit covers interest |
| Equity multiplier | Total assets ÷ Equity | Overall leverage |

**DuPont analysis.** It breaks ROE into three levers:

> ROE = Net margin × Asset turnover × Equity multiplier
>
> ROE = (Net income ÷ Revenue) × (Revenue ÷ Assets) × (Assets ÷ Equity)

- **Margin:** efficiency and pricing power.
- **Turnover:** how many euros of sales each euro of assets generates.
- **Leverage:** how much of the assets is funded with debt.

A high ROE driven by margin or turnover signals a strong business; a high ROE driven only by leverage signals more risk: if results fall, the debt is still there.

**Benchmarks with caution.** There are no universal "good" values: a distributor lives on turnover and a software company on margin. Ratios are compared with the company's own history and with peers in the same sector. Loans often include **financial covenants**, such as a maximum net debt to EBITDA or a minimum interest coverage.

## Worked example

Valeria breaks down the ROE of both companies (in € thousands):

| | Company A | Company B |
|---|---|---|
| Revenue | 10,000 | 20,000 |
| Net income | 900 | 360 |
| Total assets | 7,500 | 8,000 |
| Equity | 5,000 | 2,000 |
| EBIT | 1,300 | 900 |
| Interest expense | 100 | 420 |

- **Company A:** margin 9% × turnover 1.33 × multiplier 1.5 = **ROE 18%**. Interest coverage: 1,300 ÷ 100 = **13 times**.
- **Company B:** margin 1.8% × turnover 2.5 × multiplier 4.0 = **ROE 18%**. Interest coverage: 900 ÷ 420 ≈ **2.1 times**.

Valeria simulates a rate rise that increases B's interest expense by 50%, to 630: coverage drops to 1.4 times and profit before tax falls to 270, with very little room for a drop in sales. The recommendation: approve the loan to A and offer B a smaller amount, with a minimum coverage covenant of 2.5 times and a debt reduction plan.

## Common mistakes and anti-patterns

| Mistake | Why it fails | What to do instead |
|---|---|---|
| Comparing ROE without breaking it down | Hides whether it comes from the business or from debt | Apply DuPont |
| Comparing ratios across different sectors | Each model has its own margins and turnover | Compare with peers and with the company's history |
| Using closing balances in fast-growth periods | Distorts ROA and ROE | Use period averages |
| Ignoring interest coverage | A profitable company may be unable to pay its debt | Check coverage and net debt to EBITDA |
| Looking at a single year | One good or bad year misleads | Analyze at least three years |
| Treating ratios as absolute truths | They depend on accounting policies | Read the notes and adjust if needed |

## Professional judgment

Someone who analyzes ratios with good judgment uses them to ask questions, not to produce automatic answers. Faced with a high ROE, they break it down and ask whether it comes from margin, turnover or debt. They combine profitability with solvency: interest coverage and net debt to EBITDA show whether the company would survive a bad year. They compare with same-sector peers and with the company's own history, and they test stress scenarios such as a rate rise or a sales drop. And they never forget that ratios come from the financial statements: if the data has accrual or classification problems, the ratios inherit them.

## Checklist

- [ ] I calculate net margin, ROA and ROE using averages when there is growth.
- [ ] I break ROE down into margin, turnover and leverage.
- [ ] I calculate debt to equity and net debt to EBITDA.
- [ ] I calculate interest coverage using EBIT.
- [ ] I compare with same-sector peers and previous years.
- [ ] I test at least one stress scenario.
- [ ] I review the accounting notes before concluding.

:::callout[Key idea]{type="key"}
Two companies with the same ROE can carry very different risks. Break ROE down with DuPont into margin, turnover and leverage, and always combine it with interest coverage and debt levels before deciding.
:::
