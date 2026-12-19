---
title: Cash flow statement and liquidity diagnostics
slug: cash-flow-and-liquidity
objective: Diagnose liquidity crises in profitable companies by reconciling net income with operating cash flow.
minutes: 45
---

## How the three financial statements connect

Net income from the Income Statement flows into retained earnings on the Balance Sheet, yet it never explains why your bank balance rose or fell. The missing link is the **Statement of Cash Flows** (IAS 7 and ASC 230), which sorts actual cash inflows and outflows into three sections:

- **Operating activities (CFO):** cash generated or consumed by core operations (customer collections, supplier payments, payroll, taxes).
- **Investing activities (CFI):** purchases or sales of long-term assets (equipment, capitalized software, acquisitions).
- **Financing activities (CFF):** debt issuance or repayment, equity raises and dividend payments.

## The indirect method and working-capital sign rules

Most companies report **CFO** using the **indirect method**, starting from accounting profit, adding back non-cash charges (such as depreciation) and adjusting for changes in operating working capital:

| Balance Sheet change | Cash impact | Plain-English logic |
|---|---|---|
| Operating asset rises (AR or Inventory ↑) | **Outflow (−)** | You billed without collecting yet or bought goods sitting in the warehouse |
| Operating asset falls (AR or Inventory ↓) | **Inflow (+)** | You collected old invoices or sold previously paid inventory |
| Operating liability rises (AP or Deferred revenue ↑) | **Inflow (+)** | Suppliers or prepaid customers funded your operations |
| Operating liability falls (AP ↓) | **Outflow (−)** | You settled unpaid bills with bank cash |

Under the **IFRS 18** consequential amendments to IAS 7 (mandatory from January 1, 2027), IFRS filers standardize the indirect-method starting point at **operating profit (EBIT)** and remove classification optionality for interest and dividends.

## The profitable growth cash-crunch paradox

A company can double revenue and report record earnings while sliding toward insolvency. Consider a fast-growing distributor collecting at 90 days while paying cash upfront for inventory:

| Reconciliation line | Amount (USD) |
|---|---|
| Net income | +420,000 |
| (+) Depreciation & amortization | +180,000 |
| (−) Increase in Accounts Receivable (ΔAR) | −680,000 |
| (−) Increase in Inventory (ΔInventory) | −260,000 |
| (+) Increase in Accounts Payable (ΔAP) | +40,000 |
| **= Operating cash flow (CFO)** | **−300,000** |
| (−) Capital expenditures (CapEx) | −95,000 |
| **= Free cash flow (FCF)** | **−395,000** |

Despite **+420,000 USD** in bottom-line profit, operations burned **300,000 USD** in cash because receivables and inventory absorbed 940,000 USD.

### Common antipatterns

- ✗ **Plugging recurring working-capital gaps with expensive debt while leaving DSO/DPO untouched:** every extra dollar of sales widens the liquidity hole. ✓ Fix customer and supplier terms first, pairing them with a matched receivables revolving line.
- ✗ **Rewarding sales teams strictly on booked revenue:** encourages lax credit terms and slow-paying accounts. ✓ Tie part of commissions to cash collected and monitor a rolling 13-week cash forecast.

:::callout[Golden rule of liquidity]{type="warning"}
Companies rarely fail because of one weak profit quarter; they fail on the morning the bank balance cannot cover payroll or taxes. Inspect **CFO** and **FCF** before celebrating a revenue surge.
:::

In the simulation you step in as financial controller to diagnose and rescue a profitable distributor running out of cash.
