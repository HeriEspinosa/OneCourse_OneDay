---
title: Reading CSV data
slug: reading-csv-data
objective: Convert CSV rows into totals per category with the csv module, skipping invalid rows without stopping the program.
minutes: 50
---

## The real-world situation

A coffee roaster sells to cafés and exports the month's sales from its invoicing system as CSV. The manager wants revenue per product to decide which origins to buy next quarter. The previous analyst used `split(',')`, and the report came out with products split in two ("Huila" and " 1kg") and a row with the quantity written as "two" that stopped the script halfway. It is your job to do it right.

## The concept

**CSV** (comma-separated values) is plain text: each line is a row and each comma separates columns. Excel, Google Sheets, CRMs, and banks all export it.

```text
product,quantity,price
Ground coffee,2,149.50
"Mug, ceramic",1,89
```

**Do not use `split(',')`.** On the third line, the name has a comma **inside** the quotes, and `split` would cut it in two. The standard library's **`csv`** module knows those rules.

**Reading a file:**

```python
import csv

with open("sales.csv", encoding="utf-8-sig", newline="") as file:
    for row in csv.DictReader(file):
        print(row["product"], row["quantity"])
```

- `with` closes the file even if an error occurs.
- `encoding="utf-8-sig"` reads accents correctly and strips the invisible marker (BOM) that Excel adds.
- `newline=""` is required by the `csv` documentation to handle line breaks inside quotes.
- `csv.DictReader` uses the first line as the header and returns each row as a dictionary; `csv.reader` returns lists.
- `csv.reader` accepts **any sequence of lines**, not just files. That way you can test your function without creating files.

**Everything arrives as text.** `'2'` and `'149.50'` are strings: convert them yourself and protect the conversion, because real data brings empty cells, words, and incomplete rows.

```python
totals = {}
for row in csv.reader(lines):
    if len(row) != 3:
        continue                      # incomplete row
    product, quantity, price = row
    try:
        revenue = int(quantity) * float(price)
    except ValueError:
        continue                      # invalid number
    name = product.strip()
    totals[name] = totals.get(name, 0) + revenue
```

**Writing the result:** `csv.writer` adds quotes when a value contains commas, so the file opens correctly in Excel again. For files of hundreds of megabytes, process row by row instead of loading everything into memory; for more complex analysis, the next step is pandas.

**Each country's CSV.** In Spain and much of Latin America, Excel exports with a **semicolon** separator and a **decimal comma**, because the comma is already used in numbers. Read it with `csv.reader(lines, delimiter=";")` and convert amounts with `float(text.replace(".", "").replace(",", "."))`, after checking that this is the format. If you do not know which separator a file uses, `csv.Sniffer().sniff(sample)` tries to detect it, but in an automated process it is better to agree on the format with whoever exports it. To write rows from dictionaries, `csv.DictWriter` takes the list of columns and guarantees the header order. And when a file is not UTF-8, such as old exports in `latin-1`, opening it with the wrong encoding does not always fail: sometimes it produces corrupted letters that nobody notices until the final report.

## Worked example

**Step 1. The lines.** `'Huila,2,149.50'`, `'"Huila, 1kg",1,320'`, `' Antigua ,3,110.25'`, `'Cusco,two,99'`, `'Huila,2'`, and `''`.

**Step 2. Split correctly.** `csv.reader` respects the quotes: `"Huila, 1kg"` stays a single product, distinct from `Huila`.

**Step 3. Discard.** `'Cusco,two,99'` fails when converting the quantity; `'Huila,2'` has 2 columns; the empty line has none. All three are discarded, and the program continues.

**Step 4. Clean and accumulate.** `' Antigua '` becomes `'Antigua'`. Result: Huila 299, "Huila, 1kg" 320, and Antigua 330.75.

**Step 5. Report.** 3 out of 6 rows discarded is as important as the totals: you tell the manager so she can check the export.

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Splitting with `split(',')` | Products cut in two | Use the `csv` module |
| Forgetting `strip()` | `'Coffee '` and `'Coffee'` as different products | Clean names before grouping |
| Adding strings | `'2' + '3'` gives `'23'` | Convert with `int` and `float` |
| One bad row stops everything | The report is left half done | `try/except` per row |
| Wrong encoding | Broken accents or a column with `\ufeff` | `encoding="utf-8-sig"` |
| Discarding without counting | Totals with silently lost data | Count discarded rows and the reason |

## Professional judgment

- **Standard library before inventions.** The CSV format has odd cases that `csv` already handles.
- **One bad row must not bring the process down.** It is discarded, counted, and reported.
- **Validate the schema.** Number of columns, types, and allowed values are checked at the entry point.
- **Make the function testable.** Receiving lines instead of a path lets you test without files.

## Checklist

- [ ] I read CSV with the `csv` module, never with `split`.
- [ ] I open files with `with`, the right encoding, and `newline=""`.
- [ ] I convert strings to numbers inside `try/except`.
- [ ] I clean names before grouping.
- [ ] I discard invalid rows without stopping the program.
- [ ] I report how many rows I discarded.

:::callout[Key idea]{type="key"}
Read CSV with the `csv` module, which understands quotes and embedded commas, convert each field inside `try/except`, and discard invalid rows while counting them. A report that silently ignores 30% of the data is worse than a visible error.
:::
