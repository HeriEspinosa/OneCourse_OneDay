---
title: Neural networks from the inside
slug: neural-networks-from-the-inside
objective: Calculate a dense layer's output with weights, biases, and an activation, and explain how gradient descent adjusts those weights.
minutes: 50
---

## The real-world situation

You join a factory's vision team, which is training a network to detect defective parts. The first training run ended with the loss at `NaN` after ten minutes. The second, with a different configuration, reaches 99% accuracy in training and 71% on the following week's photos. Someone suggests "adding more layers". Before touching anything, you need to understand what a network computes inside and how it learns, because without that every change is a blind guess.

## The concept

**A neuron is a weighted sum.** It receives numbers, multiplies each by a **weight**, adds a **bias**, and applies an **activation function**:

```text
z = w₁·x₁ + w₂·x₂ + … + b
output = activation(z)
```

**The activation adds non-linearity.** Without it, stacking layers is equivalent to a single linear operation, and the network could not learn complex patterns.

| Activation | Formula | Typical use |
|---|---|---|
| **ReLU** and variants such as **GELU** | `max(0, z)` | Hidden layers; GELU is the standard in transformers |
| **Sigmoid** | `1 / (1 + e^−z)` | Output of a probability between 0 and 1 |
| **Softmax** | Normalized exponentials | Output with several classes that add up to 1 |
| **Linear** | `z` | Output of a regression |

**Layers and depth.** A **dense layer** is a set of neurons that receive the same inputs, each with its own weights. Deep learning means stacking many layers: the first ones detect simple patterns, such as edges, and later ones combine them into more abstract concepts. Modern deep networks add **residual connections** and **normalization** so the signal and the gradient can cross dozens of layers without degrading.

**How it learns.** Training repeats a cycle:

1. The network predicts with the current weights (the **forward pass**).
2. A **loss function** measures the error: squared error in regression, cross-entropy in classification.
3. **Backpropagation** computes the **gradient**: how much the loss changes when each weight moves.
4. The optimizer moves each weight in the direction that reduces the loss: `w ← w − learning_rate · gradient`. In practice, **AdamW** is used, which adapts the step for each weight.

This repeats over **batches** of examples for several **epochs**. The **learning rate** is the most delicate hyperparameter: too high and training diverges; too low and it does not progress.

## Worked example

**Step 1. Forward pass.** A linear neuron has inputs `[1, 2]`, weights `[0.5, −0.25]`, and bias `0.1`:

`z = 0.5 × 1 + (−0.25) × 2 + 0.1 = 0.1`

**Step 2. Loss.** The true value is 1. With squared error, `L = (0.1 − 1)² = 0.81`.

**Step 3. Gradient.** `dL/dz = 2 × (z − y) = −1.8`. By the chain rule, each weight's gradient is `−1.8` times its input: `−1.8` for w₁, `−3.6` for w₂, and `−1.8` for the bias.

**Step 4. Update with learning rate 0.1.** w₁ = 0.5 + 0.18 = **0.68**; w₂ = −0.25 + 0.36 = **0.11**; b = 0.1 + 0.18 = **0.28**. The new prediction is 0.68 + 0.22 + 0.28 = **1.18**, and the loss drops from 0.81 to **0.0324**.

**Step 5. With learning rate 1, instead,** the weights jump to 2.3, 3.35, and 1.9, the prediction to 10.9, and the loss rises to 98. That is the divergence that, repeated, ends in `NaN`: what happened to the factory's first training run.

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Learning rate too high | The loss rises or reaches `NaN` | Lower it, use warmup and gradient clipping |
| Overfitting | Training loss falls while validation loss rises | More data, data augmentation, dropout, weight decay, early stopping |
| Unnormalized inputs | Slow or unstable training | Scale inputs to comparable ranges |
| Sigmoid in every hidden layer | Near-zero gradients in the first layers | ReLU or GELU in hidden layers |
| Evaluating on training data | Excellent metrics that do not hold in production | Separate validation and test sets |
| "More layers" as a universal fix | More cost with no validation gain | Diagnose first with the loss curves |

## Professional judgment

- **Always look at both curves.** Training and validation loss together tell you whether the problem is learning or generalization.
- **Start with a simple baseline.** On tabular data, a gradient boosting model often beats a neural network with less effort; networks shine with images, audio, and text.
- **Reproducibility.** Fix seeds, version the data, and record the hyperparameters of every training run.
- **Nobody writes weights by hand.** Today's models have from millions to hundreds of billions of weights, and all of them are tuned with this same cycle.

## Checklist

- [ ] I can compute by hand the output of a neuron and of a dense layer.
- [ ] I use non-linear activations in hidden layers.
- [ ] I monitor training and validation loss together.
- [ ] I tune the learning rate before the architecture.
- [ ] I keep training, validation, and test data separate.
- [ ] I record seeds, data, and hyperparameters for every training run.

:::callout[Key idea]{type="key"}
A neural network is a chain of weighted sums with non-linear activations, and it learns by repeating a cycle: predict, measure the error with the loss, and move each weight against its gradient.
:::
