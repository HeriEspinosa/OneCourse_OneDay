---
title: Structured output and validation
slug: structured-output-and-validation
objective: Validate an LLM's structured output against a schema and business rules before it reaches your systems.
minutes: 55
---

## The real-world situation

You are a backend developer at a logistics company. The accounts payable team receives 12,000 supplier invoices a month, and an LLM extracts the invoice number, amount, currency, and due date from each PDF to load them into the ERP. In the first month, 2.1% of records failed to import: amounts like `"1,250.50"` as text, lowercase currencies, `01/15/2027` dates, and the occasional `"N/A"`. Worse, two invoices were paid in the wrong currency because the model returned `"USD"` for a euro invoice and nobody checked. You are asked to make sure no extracted data reaches the ERP without passing validation.

## The concept

**Structured output** means the model returns data in a shape your code can process without interpreting free text: usually a JSON object that conforms to a **JSON Schema**. There are three levels of guarantee:

| Level | How you ask for it | What it guarantees |
|---|---|---|
| Prompt instruction | "Reply with JSON only" | Nothing: sometimes you get surrounding text, trailing commas, or invented fields |
| JSON mode | An API parameter | Syntactically valid JSON, but not that it matches your schema |
| **Strict structured output** | A JSON Schema in the request (or a tool with a schema) | The provider constrains generation so the response fits the schema |

The key mental model: **the schema guarantees the shape, not the truth**. A strict output can be perfect JSON with the wrong currency, a date that does not exist, or a total that does not match the line items. That is why there are two validation layers in your code:

1. **Schema validation**: types, required fields, enums, date format. Use Pydantic in Python or Zod in TypeScript, which also generate the JSON Schema you send to the model.
2. **Business validation**: rules the schema cannot express, such as the due date being after the issue date, the currency matching the supplier's, or line items adding up to the total.

And a clear policy for failures: retry **once**, passing the specific errors back to the model, and if it fails again, send the document to a **human review queue**. Never "fix" the data by hand in code.

## Worked example

**Step 1. Define the contract as code:**

```python
from datetime import date
from decimal import Decimal
from typing import Literal
from pydantic import BaseModel, ConfigDict, Field

class Invoice(BaseModel):
    model_config = ConfigDict(extra="forbid")
    invoice_number: str = Field(min_length=1, description="Number exactly as printed")
    total: Decimal = Field(ge=0, decimal_places=2)
    currency: Literal["EUR", "USD", "MXN", "GBP"]
    due_date: date
```

`Invoice.model_json_schema()` produces the JSON Schema you send as the response format. In strict mode, many providers require every field to be required and forbid additional properties; if a value may be missing, declare it nullable so the model returns `null` instead of inventing it.

**Step 2. Validate what comes back**, even with strict output: `Invoice.model_validate_json(raw)` rejects a negative total, a currency outside the list, or February 30.

**Step 3. Apply business rules:** the currency must match the supplier's currency in the supplier master; if the total exceeds 50,000 EUR, the invoice goes to review even if everything is valid.

**Step 4. Handle failure:** one retry with the message "`currency`: must be one of EUR, USD, MXN, GBP; received `eur`". If it fails again, the invoice enters the review queue with the PDF and the errors.

In the practice you will implement the validation layer as a pure function that receives the text returned by the model, including the common case of JSON wrapped in a Markdown code block, and returns either the clean data or the exact list of errors.

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Trusting "reply with JSON only" | Intermittent parse errors in production | Strict structured output or a tool with a schema |
| Believing the strict schema is enough | Well-formed but false data reaches the ERP | Business validation after the schema |
| Accepting `NaN`, `Infinity`, or booleans as numbers | Impossible totals, or `true` treated as 1 | Check the exact type and that the number is finite |
| Repairing data in code | "Corrected" amounts nobody can audit | A retry with errors and, if it persists, human review |
| Required fields with no empty option | The model invents a date when the PDF has none | Nullable fields and a business rule for `null` |
| Validating with regular expressions on text | Brittle rules that break with every variation | Parse JSON and validate with a data model |

## Professional judgment

- **Small, flat schemas.** Every nesting level and optional field increases errors. If you need 40 fields, split the extraction into steps.
- **Descriptions in the schema.** The model reads each field's description: "number exactly as printed, without prefixes" improves extraction more than another paragraph in the prompt.
- **Measure the validation rate.** The share of responses that pass on the first try is a quality metric for the system; if it drops after a model or prompt change, you will know before the ERP does.
- **Cost of retries.** A retry doubles the cost of that request. If more than 5% need a retry, the problem is the schema, the prompt, or the model, not chance.

## Checklist

- [ ] The contract is defined as code (Pydantic or Zod), and the JSON Schema comes from it.
- [ ] I use strict structured output or tools with schemas, not just prompt instructions.
- [ ] I validate the schema and then the business rules, even with strict output.
- [ ] Values that may be missing are nullable and never invented.
- [ ] Failures are retried once with the specific errors and then go to human review.
- [ ] I log the first-pass validation rate as a quality metric.

:::callout[Key idea]{type="key"}
The schema guarantees the shape, not the truth: every piece of data an LLM produces is validated twice, against the schema and against the business rules, before it touches a real system.
:::
