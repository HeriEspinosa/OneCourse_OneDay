---
title: Efficient fine-tuning with LoRA and QLoRA
slug: parameter-efficient-fine-tuning-with-lora
objective: Calculate the trainable parameters and memory of a LoRA or QLoRA fine-tune and decide when it pays off compared with full fine-tuning.
minutes: 55
---

## The real-world situation

The insurer from the previous concept has decided: RAG for policies, and fine-tuning only to classify claims into its 40 in-house categories, where prompting stalls at 81% accuracy. You have 6,000 reviewed examples, an 8-billion-parameter open model, and a 24 GB GPU. A colleague calculates that full fine-tuning needs more than 128 GB and proposes renting a cluster. Before spending, it is your job to check whether there is a more efficient way.

## The concept

**Why full fine-tuning is so expensive.** With mixed-precision training and the AdamW optimizer, each parameter needs about **16 bytes**: 2 for the bf16 weight, 2 for its gradient, 8 for Adam's two fp32 moments, and 4 for an fp32 master copy. An 8-billion-parameter model is about **128 GB** before counting activations.

**LoRA: learn only a small correction.** LoRA (Low-Rank Adaptation) freezes the original weights and learns, for each chosen matrix, a correction `ΔW = B · A` of small **rank** `r`. A `d_in × d_out` matrix then needs only `r × (d_in + d_out)` new parameters:

| Matrix | Full fine-tuning | LoRA with r = 16 |
|---|---|---|
| 4096 × 4096 | 16,777,216 | 16 × 8,192 = **131,072** |

The result is an **adapter** of a few megabytes that loads on top of the base model. You can serve many adapters, one per customer or task, on a single copy of the model, or merge the adapter into the weights for inference.

**LoRA decisions:**

- **Rank** `r`: 8 to 64 is typical. A higher rank gives more capacity and uses more memory.
- **Target modules:** the attention projections (`q`, `k`, `v`, `o`) and, for more complex tasks, the dense network projections too (`gate`, `up`, `down`).
- **Scale** `α`: controls how much the correction weighs. A common starting value is `α = 2r`.
- **Learning rate:** usually higher than in full fine-tuning, around 10⁻⁴.

**QLoRA: the base model in 4 bits.** QLoRA loads the frozen weights **quantized to 4 bits** and trains the adapters in bf16. The 8-billion-parameter model goes from 16 GB to about **4 GB**, and fine-tuning fits on a single GPU with a usually small loss of quality.

**What it does not do.** Fine-tuning, efficient or not, changes **behavior**: format, style, classification criteria. It is not the way to teach data that changes.

## Worked example

**Step 1. Full fine-tuning.** 8 billion × 16 bytes = **128 GB**, not counting activations. It does not fit on the 24 GB GPU.

**Step 2. QLoRA on attention with r = 16.** The model has 32 layers with these attention projections: `q` and `o` at 4096 × 4096, and `k` and `v` at 4096 × 1024. Per layer:

`16 × (8192 + 5120 + 5120 + 8192) = 425,984` parameters

Across 32 layers they add up to **13,631,488**, **0.17%** of the model. The adapter takes about **27 MB** in bf16.

**Step 3. Memory.** 4-bit base: 4 GB. Adapters with gradients and optimizer state: 13.6 million × 16 bytes ≈ 0.22 GB. Total ≈ **4.2 GB** plus activations, which depend on batch size and sequence length. It fits comfortably in 24 GB.

**Step 4. If quality is not enough,** add the dense network projections. With the model in 16 bits, the adapter grows to 41.9 million parameters (0.52%) and memory to about 16.7 GB plus activations.

**Step 5. Evaluate.** On the held-out evaluation set, the attention adapter reaches 93% versus 81% for prompting, and it does not get worse on a control set of general tasks. It is versioned together with the exact base model version.

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Fine-tuning without comparing to a good prompt | You do not know whether tuning adds anything | A baseline with the well-prompted model |
| A different chat template in training and serving | Odd answers or broken format in production | Use the model's same template on both sides |
| Several epochs on little data | Excellent in training, worse in evaluation | Fewer epochs, early stopping, and more varied examples |
| A huge rank "just in case" | More memory with no measurable gain | Start with r = 8 or 16 and go up only if evaluation calls for it |
| Evaluating only the target task | Regressions in other capabilities | A control set of general tasks |
| Loading an adapter on another model version | Degraded results with no visible error | Version the adapter and base model together |

## Professional judgment

- **Efficient fine-tuning by default.** LoRA or QLoRA cover most business cases at a fraction of the cost of full fine-tuning.
- **Data matters more than rank.** A few thousand reviewed, representative examples that do not overlap with evaluation are worth more than any hyperparameter.
- **Check the license.** Open-weight models come with different licenses: confirm they allow commercial use and fine-tuning.
- **An adapter is a production artifact.** It is versioned, evaluated, and deployed through the same gate as any model.

## Checklist

- [ ] I compared fine-tuning with a well-built prompting baseline.
- [ ] I calculated trainable parameters and memory before booking hardware.
- [ ] I chose rank and target modules starting small.
- [ ] I use the same chat template in training and serving.
- [ ] I evaluate the target task and a general control set.
- [ ] I version the adapter with the exact base model version and checked its license.

:::callout[Key idea]{type="key"}
LoRA freezes the model and trains a low-rank correction with less than 1% of the parameters, and QLoRA also loads the base in 4 bits. With that, a fine-tune that required a cluster fits on a single GPU, as long as the data is good and evaluation justifies it.
:::
