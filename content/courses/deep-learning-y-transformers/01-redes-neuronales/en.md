---
title: Neural networks from the inside
slug: neural-networks-from-the-inside
objective: Calculate a dense layer's output with weights, biases and ReLU activation, and explain how gradient descent adjusts those weights.
minutes: 50
---

## A neuron is a weighted sum

An artificial neuron receives numbers, multiplies each one by a **weight**, adds a **bias** and applies an **activation function**:

```text
z = w₁·x₁ + w₂·x₂ + w₃·x₃ + b
output = activation(z)
```

With inputs `[1, 2, 0]`, weights `[0.5, -1, 2]` and bias `1`: z = 0.5 − 2 + 0 + 1 = **−0.5**.

## Activation adds non-linearity

| Activation | Formula | Use |
|---|---|---|
| **ReLU** | `max(0, z)` | Hidden layers: simple and effective. In the example, ReLU(−0.5) = **0** |
| **Sigmoid** | `1 / (1 + e^−z)` | Outputting a probability (0 to 1) |
| **Softmax** | Normalized exponentials | Multi-class output summing to 1 |
| **Linear** | `z` | Regression output |

Without non-linear activations, stacking layers is equivalent to a single linear operation: the network could not learn complex patterns.

## Layers and depth

A **dense layer** is several neurons receiving the same inputs, each with its own weights. Its output is the next layer's input. *Deep learning* means using **many** layers: the first ones detect simple patterns (edges in an image, word fragments) and the following ones combine them into more abstract concepts.

## How it learns: loss and gradient descent

1. The network predicts with the current weights.
2. A **loss function** measures the error (for example, squared error or cross-entropy).
3. **Backpropagation** computes how much each weight contributed to the error (the **gradient**).
4. Each weight moves slightly in the direction that reduces the error: `w ← w − learning_rate · gradient`.

This repeats over millions of examples in batches for several **epochs**. A learning rate that is too high makes training diverge; too low, and it does not progress.

:::callout[No weight is written by hand]{type="tip"}
Modern models have from millions to hundreds of billions of weights. All of them are adjusted with this same cycle: predict, measure the error and correct.
:::
