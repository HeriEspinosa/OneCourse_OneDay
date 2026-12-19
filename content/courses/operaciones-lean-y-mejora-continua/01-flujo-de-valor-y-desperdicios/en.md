---
title: Value stream mapping, the 8 wastes, and takt time
slug: value-stream-and-wastes
objective: Map a value stream (VSM), classify TIMWOODS wastes, and calculate flow efficiency and takt time for a real operation.
minutes: 45
---

## See the whole flow before speeding up isolated tasks

Most operational improvement programs underperform because they accelerate local tasks while orders sit idle in queues for 90% of their elapsed time. **Value Stream Mapping (VSM)**—rooted in Toyota's Material and Information Flow Diagrams and popularized by Mike Rother and John Shook in *Learning to See*—traces every step turning a customer request into a delivered outcome, capturing both physical or digital execution and the information signals triggering each stage.

A reliable VSM is never drawn from memory in a conference room. You build it by walking the actual workplace (*gemba*), recording live process times, counting queued work between stations, and logging observed rework rates. Every activity falls into one of three buckets: **value-added (VA)**—work the customer values and done right the first time—**necessary non-value-added (NNVA)**—mandatory regulatory or audit checks—and **pure waste (NVA)**.

## The 8 Lean wastes (TIMWOODS)

Toyota originally categorized seven wastes (*muda*), and modern Lean practice adds an eighth: unused human talent. Classifying waste precisely prevents teams from mistaking symptoms for causes:

| Letter | Waste | Typical signal in logistics, manufacturing, or healthcare |
|---|---|---|
| **T** | Transport | Moving materials, lab samples, or files across facilities or tools without adding value |
| **I** | Inventory | Excess stock, unreviewed batches, or bloated ticket queues hiding latent defects |
| **M** | Motion | Unnecessary staff walking across a floor or manual copy-pasting across six ERP screens |
| **W** | Waiting | Orders stalled for approvals, diagnostic results, parts, or batch release windows |
| **O** | Overproduction | Producing earlier or in larger batches than demand; triggers the other seven wastes |
| **O** | Overprocessing | Redundant signatures, duplicate data entry, or precision exceeding customer need |
| **D** | Defects | Picking mistakes, rejected invoices, medication errors, or shipping rework |
| **S** | Skills unused | Designing workflows top-down while ignoring frontline operators' daily observations |

Taiichi Ohno identified **overproduction** as the worst waste because it inflates inventory, consumes extra transport and floor space, and conceals quality defects until an entire batch fails downstream.

## Flow efficiency and takt time

**Flow efficiency** measures the fraction of total delivery elapsed time (*lead time*) spent doing actual value-added work:

```text
Flow Efficiency (%) = (Value-Added Time / Total Lead Time) × 100
Takt Time = Net Available Operating Time / Customer Demand in the Same Period
```

Across unoptimized logistics, clinical, and back-office operations, flow efficiency typically sits between 5% and 15%. Meanwhile, **takt time** defines the drumbeat of customer demand—how often one unit must be completed to keep pace. It is never an internal speed target; instead, you compare each station's **cycle time** against takt time. When cycle time exceeds takt time, backlogs grow; when cycle time runs far below takt time without pull discipline, teams overproduce.

Contrast common operational antipatterns with Lean flow discipline:

- ✗ **Optimizing a fast local task:** spending capital to cut packing time by 30% (10 to 7 minutes) while orders wait 3 days for document sign-off.
- ✓ **Eliminating queues first:** removing redundant handoffs and approval waits that consume 85% of total lead time.
- ✗ **Confusing takt time with machine speed:** telling supervisors to "lower takt time" by adding headcount.
- ✓ **Balancing cycle time to takt:** leveling station workload so cycle time stays just below actual customer demand pace.

:::callout[Where VSM leverage actually lives]{type="key"}
In a workflow operating at 10% flow efficiency, cutting active touch time in half shrinks total lead time by only 5%. Cutting inter-stage wait time in half shrinks total lead time by 45%—typically without buying new equipment.
:::
