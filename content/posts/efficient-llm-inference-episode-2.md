*Efficient LLM inference · Episode 2*

An 8,192-token prefix is already in the cache. The server finds every block and still decides to run prefill again. Why pay for the same computation twice?

[Episode 1](/efficient-llm-inference-episode-1) looked at how to process long sequences. Here I want to follow the keys and values after prefill. A prefix can be present on an SSD, yet still be hundreds of milliseconds away from the GPU that needs it. Whether the hit helps depends on what else the GPU could do in that time.

## 1. Count the bytes

Consider a decoder with $L$ layers, $H_{kv}$ key/value heads per layer and a head dimension of $d$. Suppose each cached element takes $b$ bytes. A prefix of $S$ tokens occupies

$$
M = 2LSH_{kv}db \quad \text{bytes}.
$$

The factor of two counts keys and values. With [grouped-query attention](https://aclanthology.org/2023.emnlp-main.298/), several query heads share a key/value head. Counting query heads here can overestimate the traffic by the size of the group.

Take 32 layers, 8 KV heads, a head dimension of 128 and 2 bytes per element. Each token contributes $2\times32\times8\times128\times2=131{,}072$ bytes, or 128 KiB. Multiplying by 8,192 tokens gives exactly **1 GiB**. This is the logical payload for one sequence across all layers. It excludes allocator padding, metadata and any replication across devices.

## 2. Compare two timelines

Suppose fetching has a fixed cost $t_0$ and an effective end-to-end bandwidth $B$. Let $T_p$ be the measured prefill time for the same prefix under the same load. For a serial transfer that starts now, the crossover follows from

$$
T_{\rm fetch}=t_0+\frac{M}{B},\qquad
B_{\rm break}=\frac{M}{T_p-t_0}.
$$

Use seconds for both times and GiB for $M$ to obtain GiB/s. The threshold only exists when $T_p>t_0$. If setup alone costs as much as prefill, no finite bandwidth wins this comparison.

For illustration, set $t_0=10$ ms and $T_p=180$ ms. Reading 1 GiB at 4 GiB/s takes 250 ms plus setup. Recomputing saves 80 ms. At 8 GiB/s the same read takes 135 ms including setup, so the decision flips.

<!-- interactive -->

These are hypothetical timings. Changing the number of KV heads above isolates the change in payload. On an actual model, measure prefill again after changing the architecture.

## 3. Where does the wait go?

If the GPU is busy for the next 120 ms and the read can start immediately, part of the transfer disappears behind the queue. With the 4 GiB/s example, the fetch path is ready at $\max(120,260)=260$ ms. The recompute path finishes at $120+180=300$ ms. The slower operation now produces the earlier result.

That calculation assumes the read and the queued GPU work can overlap, the fetched blocks fit in memory, and the GPU becomes available as predicted. A shared PCIe link, a queue of earlier reads or an eviction can change the result.

A related issue appears across machines. On an ideal 1 Gbit/s link, 1 GiB takes about 8.59 seconds to cross the wire, even before protocol overhead. [DistServe](https://www.usenix.org/conference/osdi24/presentation/zhong-yinmin) considers bandwidth when placing prefill and decoding on separate resources. In an edge–cloud deployment, it is worth doing the byte calculation before deciding which side owns the prefix.

## 4. Measure useful reads

A high prefix hit rate leaves two questions open. Did the read finish in time? Did the request actually use the blocks that arrived?

The [SluiceKV preprint](https://arxiv.org/abs/2612.39579) distinguishes pages discarded during transfer from pages that arrive and then get evicted before use. The distinction matters for scheduling. Stopping a late read can save I/O in the first case. In the second, admitting a ready request sooner may prevent another trip to storage.

For a trace, record the lookup, read start, read completion, GPU admission and first output token for each request. Count bytes read, discarded and evicted before use separately. Then compare the fraction of requests meeting their first-token target with the longest gap between successive output tokens. An apparent win at the beginning of a response can come at the cost of a pause halfway through it.

For the derivation of the cached tensors themselves, see [Understanding transformer—KV cache](/understanding-transformerkv-cache).
