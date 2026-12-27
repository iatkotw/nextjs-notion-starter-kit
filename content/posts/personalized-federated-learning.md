Two clients can disagree even when optimization goes perfectly. Suppose one device mostly sees short requests and another sees long prompts. The best setting for a shared predictor may suit neither device particularly well. How much should a device be allowed to depart from the shared model?

## 1. Give each client an anchor

Take the same two losses as in the [FedAvg example](/fedavg-client-drift). Their equally weighted global minimizer is $w^\star=3$. Now hold that value fixed. Following the regularized local objective in [Ditto](https://proceedings.mlr.press/v139/li21h.html), let client $i$ choose a personal value $v_i$ by solving

$$
\min_v \ \frac{a_i}{2}(v-b_i)^2+
\frac{\lambda}{2}(v-w^\star)^2.
$$

Here $b_i$ is the local minimizer and $a_i>0$ measures the local curvature. The derivative is $a_i(v-b_i)+\lambda(v-w^\star)$. Setting it to zero gives

$$
v_i=\frac{a_i}{a_i+\lambda}b_i+
\frac{\lambda}{a_i+\lambda}w^\star.
$$

With a common penalty, the two clients can move very different distances. The curvature determines how costly a move away from the local solution will be.

## 2. Work through the numbers

Choose $(a_1,b_1)=(1,0)$ and $(a_2,b_2)=(3,4)$. As the penalty grows, both clients move toward 3.

| Penalty | Client 1 | Client 2 |
| ---: | ---: | ---: |
| 0 | 0 | 4 |
| 1 | 1.5 | 3.75 |
| 3 | 2.25 | 3.5 |

In [consensus ADMM](/consensus-admm), disagreement is a constraint violation. Here, the two values at the end of training can legitimately differ. This distinction changes the evaluation. For every client, compare the shared and personalized models on the same held-out examples. Report both the average improvement and how often personalization hurts.

A final check is to repeat the comparison with less local data. The table above assumes the local minimizers are known. In a small dataset those estimates can be noisy, making the shared anchor more useful.
