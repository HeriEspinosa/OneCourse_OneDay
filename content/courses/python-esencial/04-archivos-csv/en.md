---
title: Reading CSV data
slug: reading-csv-data
objective: Convert CSV rows into totals per category with the csv module, skipping invalid rows without stopping the program.
minutes: 45
---

## The format everyone exports

Excel, Google Sheets, your CRM or your bank export **CSV** (comma-separated values): plain text where each line is a row and each comma separates columns.

```text
product,quantity,price
Ground coffee,2,149.50
"Mug, ceramic",1,89
```

The temptation is to use `line.split(',')`. It fails on the third line: the name `"Mug, ceramic"` has a comma **inside** the quotes and `split` would cut it in two. The standard library's **`csv`** module understands those rules.

## Reading a file

```python
import csv

with open('sales.csv', encoding='utf-8-sig', newline='') as file:
    for row in csv.DictReader(file):
        print(row['product'], row['quantity'])
```

- `with` closes the file even if an error happens.
- `encoding='utf-8-sig'` reads accented characters correctly and drops the invisible marker (BOM) Excel adds when exporting.
- `newline=''` is required by the `csv` documentation to handle line breaks inside quotes correctly.
- `csv.DictReader` uses the first line as the header and gives you each row as a dictionary. `csv.reader`, instead, gives you lists.

`csv.reader` accepts **any sequence of lines**, not just files: `csv.reader(['Coffee,2,149.5'])` works too. That lets you test your function without creating files.

## Everything arrives as text

CSV has no types: `'2'` and `'149.50'` are strings. Convert them yourself, and guard the conversion, because real data brings surprises (`'two'`, empty cells, incomplete rows):

```python
totals = {}
for row in csv.reader(lines):
    if len(row) != 3:
        continue                      # incomplete row: skip it
    product, quantity, price = row
    try:
        revenue = int(quantity) * float(price)
    except ValueError:
        continue                      # invalid number: skip it
    name = product.strip()
    totals[name] = totals.get(name, 0) + revenue
```

:::callout[Skip, but count]{type="tip"}
In a real report, keep track of how many rows you skipped and why. A total that silently ignored 30 % of the data is worse than a visible error.
:::

## Writing the result

```python
with open('summary.csv', 'w', encoding='utf-8', newline='') as output:
    writer = csv.writer(output)
    writer.writerow(['product', 'revenue'])
    for name, total in totals.items():
        writer.writerow([name, round(total, 2)])
```

`csv.writer` adds quotes when a value contains commas, so the file opens correctly in Excel again.

:::callout[Typical mistakes]{type="warning"}
- Splitting with `split(',')`: it breaks quoted fields.
- Forgetting `strip()`: `'Coffee '` and `'Coffee'` end up as different products.
- Adding strings: `'2' + '3'` gives `'23'`, not `5`.
:::

In the practice you will compute revenue per product from a real export, dirty rows included.
