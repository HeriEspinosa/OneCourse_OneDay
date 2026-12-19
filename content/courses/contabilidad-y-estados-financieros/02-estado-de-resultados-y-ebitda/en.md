---
title: Income statement, EBIT and limits of EBITDA
slug: income-statement-and-ebitda
objective: Calculate gross margin, EBITDA, EBIT and net income, and evaluate EBITDA limitations against actual cash flow.
minutes: 50
---

## The Income Statement waterfall

The **Income Statement** (or P&L) measures economic performance over a period (month, quarter or year) under accrual accounting. Each subtotal answers a distinct operational question on the path to **net income**:

| Line item | Formula / Definition | Example (USD) | % of revenue |
|---|---|---|---|
| Net revenue | Gross sales − returns and discounts | 1,000,000 | 100.0% |
| (−) COGS | Direct cost of producing or buying goods sold | (550,000) | 55.0% |
| **= Gross profit** | Net revenue − COGS | **450,000** | **45.0%** |
| (−) Operating expenses ex-D&A | Sales, G&A, marketing, R&D | (250,000) | 25.0% |
| **= EBITDA** | Earnings before interest, taxes, D&A | **200,000** | **20.0%** |
| (−) Depreciation & amortization (D&A) | Non-cash allocation of fixed & intangible assets | (50,000) | 5.0% |
| **= EBIT (Operating profit)** | EBITDA − D&A | **150,000** | **15.0%** |
| (−) Net interest expense | Financing cost of debt | (30,000) | 3.0% |
| **= EBT (Pre-tax income)** | EBIT − Interest | **120,000** | **12.0%** |
| (−) Income tax expense (25%) | Accrued tax burden for the period | (30,000) | 3.0% |
| **= Net income** | Bottom-line profit attributable to equity | **90,000** | **9.0%** |

## Why analysts use EBIT and EBITDA

**EBIT** isolates core operating earning power before capital structure and taxes. **EBITDA** adds back depreciation and amortization (non-cash expenses in that period) to compare peers quickly across differing depreciation schedules or asset ages.

EBITDA is **not a required GAAP or IFRS subtotal**. Under **IFRS 18**—mandatory for annual periods starting January 1, 2027, with active preparation and early adoption in 2026—**operating profit (EBIT)** becomes a standardized income statement subtotal, and management-defined performance measures such as *Adjusted EBITDA* must be reconciled to the nearest IFRS subtotal in audited notes.

## Real limits of EBITDA as a cash proxy

Treating EBITDA as spendable cash is one of the costliest mistakes in financial analysis. EBITDA omits four real cash drains:

1. **Capital expenditures (CapEx):** depreciation is non-cash today, yet replacing machinery, servers or fleets consumes real cash. In capital-intensive industries (manufacturing, telecoms, airlines), **EBITDA − CapEx** (or EBIT) reflects economic earning power far better.
2. **Working capital swings:** credit sales boost EBITDA immediately even when customers pay in 90 days or inventory ties up cash.
3. **Actual interest payments:** a leveraged company can post strong EBITDA while debt service drains its bank account.
4. **Cash income taxes:** tax authorities collect on taxable profits, not on EBITDA.

### Common antipatterns

- ✗ **Relying on Adjusted EBITDA that strips out recurring costs** (annual restructurings or stock-based compensation) as "one-time". ✓ Always inspect the reconciliation from operating profit to EBITDA and operating cash flow.
- ✗ **Comparing gross margins across peers without checking COGS classification** (cloud hosting or support in SaaS versus OpEx). ✓ Verify accounting policy notes before benchmarking ratios.

:::callout[Decision rule: when to prefer EBIT or Free Cash Flow]{type="warning"}
Use EBITDA only for preliminary comparisons among peers with similar capital intensity. To judge debt capacity, solvency or distributable cash, require **EBIT**, **operating cash flow** and **free cash flow (FCF = CFO − CapEx)**.
:::

In the practice you will compute every line of the income statement waterfall and identify where EBITDA diverges from true liquidity.
