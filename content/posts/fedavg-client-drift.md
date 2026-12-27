Suppose the server already has the model that minimizes the global loss. It sends that model to two clients. Both clients take two exact gradient steps, both reduce their own losses, and the server averages the results. The global loss goes up.

This example isolates one source of client drift in [federated averaging](https://proceedings.mlr.press/v54/mcmahan17a.html) (FedAvg). Every client participates, the datasets have equal weight, and there is no sampling noise.

## 1. Two clients

Let the local objectives be

$$
f_1(w)=\tfrac12 w^2,\qquad f_2(w)=\tfrac32(w-4)^2.
$$

The average objective is $F(w)=(f_1(w)+f_2(w))/2=(w-3)^2+3$. The optimum is $w^\star=3$. At this point the two local gradients are $3$ and $-3$. They cancel exactly.

Set the learning rate to $\eta=1/4$. The first client moves from 3 to 2.25, and the second moves from 3 to 3.75. If the clients report now, their average is 3. This agreement holds for any common starting point in the sense that averaging one full-gradient step gives exactly one gradient step on $F$.

## 2. Take one more step

On the second step the clients evaluate their gradients at different points. The first gradient is now $2.25$, while the second is $3(3.75-4)=-0.75$. The steeper local objective has already lost most of its pull.

| Local step | Client 1 | Client 2 | Mean |
| --- | ---: | ---: | ---: |
| 0 | 3 | 3 | 3 |
| 1 | 2.25 | 3.75 | 3 |
| 2 | 1.6875 | 3.9375 | 2.8125 |

The mean after two steps is $3-0.1875$. The global loss has increased by $0.1875^2=0.03515625$. The two local optimization problems are behaving exactly as expected.

## 3. Where will the average settle?

Start a round at $w$ and run $E$ local steps. Each step contracts the distance to the corresponding local minimizer by a fixed factor. Writing $a=(1-\eta)^E$ and $b=(1-3\eta)^E$, the returned models are $aw$ and $4+b(w-4)$. The server update is

$$
w^+=\frac{a+b}{2}w+2(1-b).
$$

Set $w^+=w$ to obtain the fixed point

$$
w_\infty=\frac{4(1-b)}{2-a-b}.
$$

With two local steps and the same learning rate, repeated rounds converge to $30/11\approx2.7273$. Try increasing the local step count while keeping the learning rate fixed.

<!-- interactive -->

As $E$ grows, both $a$ and $b$ go to zero for the learning rates in this example. Each client approaches its own minimizer, and the average approaches 2. If both losses had the same curvature, their contraction factors would agree and the midpoint would also minimize the global objective.

## 4. What should an experiment report?

Increasing $E$ buys more local computation per communication round. In this example it also changes the limiting model. A plot against communication rounds alone can hide both effects. I would report the total local steps, elapsed time, bytes exchanged and the loss at a common stopping budget. For a target that a method never reaches, reporting that fact is more informative than extrapolating a time to target.

[SCAFFOLD](https://proceedings.mlr.press/v119/karimireddy20a.html) uses control variates to correct local drift. [FedADMM](https://arxiv.org/abs/2204.03529) uses dual variables to account for disagreement and allows clients to perform different amounts of local work. The two-client calculation above is a deterministic example of the issue these methods address. It does not rank their performance.

The [next note](/consensus-admm) uses the same pair of losses to show what the dual variables remember.
