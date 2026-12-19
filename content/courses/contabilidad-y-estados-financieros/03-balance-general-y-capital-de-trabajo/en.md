---
title: Balance sheet, working capital and cash cycle
slug: balance-sheet-and-working-capital
objective: Calculate the current ratio, net working capital and cash conversion cycle from balance sheet data.
minutes: 50
---

## A financial snapshot on a specific date

While the Income Statement films a full period, the **Balance Sheet** (Statement of Financial Position) captures a still photograph of what the business owns and owes on one exact date (such as December 31).

Assets and liabilities are classified around a **12-month** (or normal operating cycle) boundary:

| Section | Definition | Typical line items |
|---|---|---|
| **Current assets** | Converted to cash or consumed within 12 months | Cash, accounts receivable (AR), inventory, prepaid expenses |
| **Non-current assets** | Deliver value beyond 12 months | Net property, plant & equipment (PP&E), software/intangibles, goodwill |
| **Current liabilities** | Obligations due within 12 months | Accounts payable (AP), short-term deferred revenue, current portion of debt, taxes payable |
| **Non-current liabilities** | Obligations due beyond 12 months | Long-term bank loans, bonds, lease liabilities (IFRS 16 / ASC 842) |

## Current ratio and net working capital

Two foundational metrics measure short-term financial cushion:

> Current ratio = Current assets ÷ Current liabilities

> Net working capital (NWC) = Current assets − Current liabilities

Suppose a company holds 300,000 USD in current assets (40,000 USD cash, 110,000 USD AR, 150,000 USD inventory) and 200,000 USD in current liabilities. Its **current ratio is 1.50x** and **NWC is 100,000 USD**.

Stopping at the current ratio can mislead. When slow-moving or obsolete inventory dominates current assets, check the **quick ratio** (acid test): **(Cash + Marketable securities + AR) ÷ Current liabilities**. In the example above, the quick ratio drops to **0.75x** (150,000 ÷ 200,000), warning that short-term solvency depends heavily on liquidating inventory quickly.

To isolate core operations, analysts also track **operating working capital** (AR + Inventory − AP), stripping out cash and financing debt.

## Cash conversion cycle (CCC)

The **cash conversion cycle** measures how many days cash stays locked inside operations between paying suppliers and collecting from customers:

> CCC = DIO + DSO − DPO

- **DIO** (days inventory outstanding) = (Inventory ÷ COGS) × 365
- **DSO** (days sales outstanding) = (Accounts receivable ÷ Credit sales) × 365
- **DPO** (days payable outstanding) = (Accounts payable ÷ COGS) × 365

With DIO = 50 days, DSO = 60 days and DPO = 35 days, the CCC is **75 days**: the business must fund two and a half months of operations before recovering cash. Certain models (grocers, annual-prepay SaaS) achieve a **negative CCC**: they collect cash before paying suppliers, allowing growth to generate cash rather than consume it.

### Common antipatterns

- ✗ **Assuming a 3.5x current ratio is always healthy:** it can mask stagnant inventory, overdue receivables or idle cash earning nothing. ✓ Always pair the current ratio with the quick ratio, receivables aging and inventory turnover.
- ✗ **Equating a negative CCC with automatic distress:** in cash-upfront models with 60-day supplier terms, a sub-1.0x current ratio can be structural and healthy when margins and operating cash flows are steady.

:::callout[Practical diagnostic rule]{type="tip"}
Whenever **DSO** or **DIO** rises faster than revenue, the Balance Sheet is giving you an early cash-flow warning well before trouble shows up on the Income Statement.
:::

In the practice you will calculate the current ratio, net working capital, DSO and the cash conversion cycle using dynamic balance sheet figures.
