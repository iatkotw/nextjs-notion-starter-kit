Two independent clients send a request at the same time. Both can use either of two inference servers. Which server should each choose if its only goal is to minimize its own delay?

## 1. A small routing game

Suppose server A responds in 2 ms when it serves one client and 4 ms when it serves both. Server B takes 3 ms in either case. These are invented delays for a two-player game. Each cell gives the delays of the row and column players, in that order.

| Row choice | Column A | Column B |
| --- | ---: | ---: |
| A | (4, 4) | (2, 3) |
| B | (3, 2) | (3, 3) |

If the other client uses A, choose B. If it uses B, choose A. The two outcomes that split the clients are **pure Nash equilibria**. At either one, neither client can reduce its own delay by switching alone. This best-response argument follows the framework in [Easley and Kleinberg, chapter 6](https://www.cs.cornell.edu/home/kleinber/networks-book/networks-book-ch06.pdf).

## 2. What if both clients randomize?

Suppose the other client chooses A with probability $p$. The expected delay from choosing A is $4p+2(1-p)=2+2p$ ms. Choosing B always costs 3 ms. The choices are equally attractive at $p=1/2$.

If both clients independently flip fair coins, neither can improve its expected delay by changing its own strategy. Each expects 3 ms. Yet half of the time they land on the same server.

Now give the clients one shared coin. On heads, send the first client to A and the second to B. On tails, reverse the assignment. Each client still uses A half of the time, but its expected delay falls to $(2+3)/2=2.5$ ms. The marginal probabilities stayed fixed. Coordination changed the joint outcome.

For a broader treatment of how individual routing choices affect delays, see [Traffic Networks](https://www.cs.cornell.edu/home/kleinber/networks-book/networks-book-ch08.pdf). In a real serving system, the delay table would also depend on batch size, prompt length and [where the KV cache lives](/efficient-llm-inference-episode-2).
