A router needs to pick one of three experts. Sampling an index is easy. The difficulty comes one step later, when backpropagation reaches that discrete choice.

## 1. Sample with a maximum

Let $\ell_i$ be the logit of choice $i$. Draw independent $U_i$ uniformly from $(0,1)$ and set $g_i=-\log(-\log U_i)$. The Gumbel-max trick selects

$$
k=\arg\max_i(\ell_i+g_i).
$$

Why does this sample from the softmax probabilities? Rewrite the maximum as a minimum of $-\log U_i/\exp(\ell_i)$. These random variables are independent exponentials with rates $\lambda_i=\exp(\ell_i)$. The probability that the $i$th one finishes first is

$$
\int_0^\infty \lambda_i e^{-t\sum_j\lambda_j}\,dt
=\frac{\lambda_i}{\sum_j\lambda_j}.
$$

The randomness is now independent of the logits. The remaining problem is the maximum, whose selected index stays constant under almost every sufficiently small perturbation.

## 2. Relax the choice

[Jang, Gu and Poole](https://arxiv.org/abs/1611.01144) and [Maddison, Mnih and Teh](https://arxiv.org/abs/1611.00712) replace the one-hot outcome with a continuous vector. For $\tau>0$,

$$
y_i=\frac{\exp((\ell_i+g_i)/\tau)}
{\sum_j\exp((\ell_j+g_j)/\tau)}.
$$

Hold the perturbed scores fixed at $(1.2,0.8,-0.2)$. Changing the temperature changes the softness of the vector. The order of its components stays the same.

<!-- interactive -->

As $\tau$ approaches zero, the vector approaches a one-hot sample whenever the largest score is unique. With very large $\tau$, its entries approach $1/3$. In code, subtract the maximum perturbed score before exponentiating, as in [online softmax](/online-softmax).

## 3. Follow the gradient

For fixed noise, the derivative is

$$
\frac{\partial y_i}{\partial \ell_j}
=\frac{1}{\tau}y_i(\mathbf{1}_{i=j}-y_j).
$$

A small temperature amplifies the $1/\tau$ factor. It also pushes most samples toward a corner of the simplex, where the product in the numerator becomes tiny. Near ties, the derivative can remain large. This explains why lowering the temperature does not give uniformly better gradients.

A straight-through variant takes the largest component in the forward pass and differentiates through the soft vector in the backward pass. That gives a hard routing decision with a biased gradient estimate. When comparing temperatures, keep the random draws fixed for a first check, then resample to see how variable the gradients become.
