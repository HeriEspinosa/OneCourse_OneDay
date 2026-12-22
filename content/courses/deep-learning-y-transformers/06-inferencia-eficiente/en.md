---
title: Efficient LLM inference
slug: efficient-llm-inference
objective: Calculate a model's weight and KV cache memory and choose between quantization, continuous batching, and speculative decoding to serve it.
minutes: 55
---

## The real-world situation

A hospital cannot send medical records to an external API, so it decides to serve an 8-billion-parameter open model on its own server, with one 80 GB GPU. In testing with 5 users, everything works. On pilot day, with 50 doctors at once, the server runs out of memory, requests queue up, and each answer crawls along at 15 tokens per second. The hardware vendor proposes buying three more GPUs. Before signing, it is your job to understand where the memory and the time are going.

## The concept

**Two phases with different bottlenecks.** **Prefill** processes the whole prompt at once and is limited by **compute**. **Decoding** generates token by token, and each step must read all the weights from memory. That is why it is limited by **memory bandwidth**. With a single user, an upper bound on speed is:

`tokens/s ≈ bandwidth ÷ weight bytes`

**Memory has two big consumers:**

1. **Weights:** `parameters × bytes per parameter`. That is 2 bytes in bf16, 1 in FP8 or INT8, and 0.5 in INT4.
2. **KV cache:** to avoid recomputation, the model stores the keys and values of every previous token in each conversation:

`KV per token = 2 × layers × KV heads × head dimension × bytes`

The cache grows with context length **and** with the number of concurrent users. With long contexts and high concurrency, it often takes more memory than the weights themselves.

**The main techniques:**

| Technique | What it improves | Watch out for |
|---|---|---|
| Weight **quantization** (FP8, INT4) | Memory and decoding speed | Validate quality on your tasks; the format depends on the hardware |
| **KV cache quantization** (FP8) | Memory per user | Small losses on very long contexts |
| **Grouped-query attention** (GQA) | Several query heads share keys and values, so the KV cache shrinks | It is a model architecture decision |
| **Paged attention** (vLLM) | Manages the KV cache in blocks, without fragmentation | Requires a specialized inference server |
| **Continuous batching** | Adds and removes requests from the batch at every step: more total throughput | Tune the maximum batch size |
| **Prefix caching** | Reuses the KV cache of a shared system prompt | Only with identical prefixes |
| **Speculative decoding** | A small model proposes tokens and the large one verifies them in one pass | The gain depends on how many are accepted; the result is the same |
| **Mixture of experts** (MoE) | Each token activates only some experts: less compute per token | **All** experts must be loaded in memory |

## Worked example

**Step 1. Weights.** 8 billion × 2 bytes (bf16) = **16 GB**.

**Step 2. KV cache per token.** The model has 32 layers, 8 KV heads thanks to GQA, and 128 dimensions per head: `2 × 32 × 8 × 128 × 2 bytes = 131,072 bytes`, about **128 KiB per token**. Without GQA, with 32 heads, it would be 512 KiB.

**Step 3. The pilot's KV cache.** 50 doctors × 8,000 tokens of context = 400,000 tokens × 131,072 bytes ≈ **52.4 GB**. With the weights, that is 68.4 GB, plus working memory: the 80 GB server runs out of headroom and starts rejecting or queuing requests.

**Step 4. Optimize without buying hardware.** With FP8 weights (8 GB) and an FP8 KV cache (26.2 GB), the total drops to about **34 GB**. An inference server with paged attention and continuous batching serves all 50 users in the same batch. Prefix caching reuses the shared system prompt.

**Step 5. Speed.** With 3.35 TB/s of bandwidth, reading 16 GB per step caps a sequence at about 210 tokens/s. With 8 GB in FP8, the bound rises to about 420. The pilot's 15 tokens/s came from queuing, not from the model. Before opening it to the whole hospital, the quantized model's quality is validated against the clinical evaluation set, and a load test measures TTFT and tokens/s.

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Sizing only by weight size | Out of memory when users or context grow | Compute the KV cache for the target concurrency and context |
| Serving with a homemade loop instead of an inference server | Low throughput and wasted memory | Use vLLM or another server with paged attention and continuous batching |
| Quantizing without evaluating | Subtle degradation on critical tasks | Compare against your own evaluation set |
| Testing with a single user | Everything works until launch day | A load test with real concurrency |
| Believing an MoE takes only its active parameters | The model does not fit on the planned GPU | Size memory by total parameters |
| Maximum context windows for everyone | The KV cache eats the memory | Limit context to what the use case needs |

## Professional judgment

- **Calculate before buying.** Weights plus KV cache for your concurrency and context tell you how much memory you really need.
- **Distinguish latency from throughput.** A user wants low TTFT and fast tokens; the business wants many users per GPU. Batch size balances both.
- **Every optimization goes through evaluation.** Quantization and server changes can affect quality.
- **Use specialized software.** Modern inference servers already implement these techniques: configuring them well is worth more than reinventing them.

## Checklist

- [ ] I calculated weight memory for the chosen precision.
- [ ] I calculated the KV cache for the target concurrency and context.
- [ ] I use an inference server with paged attention and continuous batching.
- [ ] I validated the quantized model's quality on my tasks.
- [ ] I ran a load test measuring TTFT, tokens/s, and errors.
- [ ] I limited the maximum context to what the use case needs.

:::callout[Key idea]{type="key"}
In inference, memory goes to weights and the KV cache, and decoding speed is set by memory bandwidth. Calculate both before buying hardware, and combine quantization, an efficient KV cache, continuous batching, and speculative decoding, always validating quality.
:::
