Two workers hold different objectives. If both solve their local problems exactly and average the answers, they get 2. The minimizer of the sum is 3. What information would let them close that gap without exchanging their loss functions?

I’ll reuse the two quadratic losses from the [FedAvg example](/fedavg-client-drift) and work through consensus ADMM, the alternating direction method of multipliers.

## 1. Introduce a shared variable

Give each worker its own scalar $x_i$ and introduce a shared value $z$. The problem becomes

$$
\begin{aligned}
\min_{x_1,x_2,z}\quad &\tfrac12 x_1^2+\tfrac32(x_2-4)^2\\
\text{subject to}\quad & x_1=z,\quad x_2=z.
\end{aligned}
$$

At a feasible point both workers use the same parameter, so this objective has the same minimizer as the original sum. What changes is the way we can compute an update. With $z$ fixed, the local problems separate.

## 2. One communication round

Write $u_i$ for the scaled dual variable and $\rho>0$ for a common penalty. Following the [global consensus formulation in §7.1 of Boyd et al.](https://web.stanford.edu/~boyd/papers/pdf/admm_distr_stats.pdf), worker $i$ solves

$$
x_i^+=\arg\min_x\left(f_i(x)+\tfrac{\rho}{2}(x-z+u_i)^2\right).
$$

For these quadratics, setting the derivatives to zero gives

$$
x_1^+=\frac{\rho(z-u_1)}{1+\rho},\quad
x_2^+=\frac{12+\rho(z-u_2)}{3+\rho}.
$$

The server averages $x_i^++u_i$ to produce $z^+$. Each worker then updates $u_i^+=u_i+x_i^+-z^+$. The sum of the new dual variables is zero by construction. Starting from zero duals lets the server average just the local $x_i^+$ at every round in this full-participation example.

Take $z=0$, $u_1=u_2=0$ and $\rho=1$. The first local solutions are 0 and 3. The server returns 1.5. Worker 1 stores $-1.5$ and worker 2 stores $+1.5$. In the next round the first worker’s quadratic penalty is centered at $1.5-(-1.5)=3$, while the second worker’s is centered at zero. These different centers counter their previous disagreements.

## 3. Watch both residuals

The primal residual measures disagreement. Its norm is the Euclidean length of $(x_1-z,x_2-z)$. The dual residual norm in this two-copy formulation is $\sqrt{2}\rho\,|z^+-z|$. The factor $\sqrt{2}$ appears because changing $z$ changes both constraints.

<!-- interactive -->

With $\rho=1$, the shared value is $1.5$ after one round, $2.25$ after two and $2.8125$ after four. A large penalty can keep the workers close together while the shared value is still moving slowly toward 3. A small penalty can leave a persistent gap between the workers. This is why stopping on just one residual can be misleading.

## 4. What do the duals remember?

At convergence the local solutions agree with $z=3$. Their unpenalized gradients are still $3$ and $-3$. The local optimality conditions require $\rho u_1=-3$ and $\rho u_2=3$. The duals balance these opposing gradients, even when the current disagreement has vanished.

This derivation assumes exact local solutions, a common penalty and participation by both workers every round. A federated system with partial participation must decide what to do with the state of absent clients. [FedADMM](https://arxiv.org/abs/2204.03529) treats that setting explicitly. For the operator view of the same local minimization step, see the [notes on proximal operators](/operator).
