A serving system reports a higher prefix hit rate. Users still wait longer for the first token. One possible explanation is that the system has started counting hits in a slower storage tier. The interesting quantity is the time a hit actually saves on the request path.

## 1. Price a fetch

[SGLang HiCache](https://www.lmsys.org/blog/2025-09-10-sglang-hicache/) illustrates a hierarchy spanning GPU memory, host memory and external storage. Consider a hypothetical reusable prefix occupying 512 MiB. At an effective 16 GiB/s, moving it once takes 31.25 ms. Add 3 ms for lookup and setup, assuming no overlap.

$$
T_{\mathrm{fetch}}=T_{\mathrm{setup}}+\frac{S}{B}=34.25\ \mathrm{ms}.
$$

If recomputing this prefix would take 24 ms, fetching it adds 10.25 ms. If recomputation takes 65 ms, the same fetch saves 30.75 ms. The crossover depends on effective bandwidth under load. Compression can reduce bytes transferred but also adds work to encode and reconstruct state.

## 2. Measure the critical path

Suppose 20 ms of transfer can overlap other independent work. Only 14.25 ms would then be exposed in this simplified timeline. Validate the overlap in a trace. A copy that competes with decoding for memory bandwidth may also slow down other requests.

For eviction, start with a simple estimate. Multiply the probability of reuse within a time window by the positive time saved per hit, then divide by retained bytes. This gives a ranking to compare with least recently used (LRU). It ignores prefix dependencies and interactions between requests, so test it on a replay.

## 3. Replay the same workload

- Hold the arrival process, model, output lengths and memory budget fixed. Compare cold starts, warm traffic and bursts separately.
- Count requests with hits, **tokens** reused and bytes read from each tier. Record queue time, time to first token (TTFT) and the gaps between output tokens at p50 and p99.
- Check quality when a method changes state. [CacheBlend](https://arxiv.org/abs/2405.16444) selectively recomputes parts of retrieved chunks that may appear in new contexts. Evaluate that case separately from exact prefix reuse.

A useful plot puts arrival rate on the horizontal axis and requests meeting both latency goals per second on the vertical axis. Look for the load at which extra cache traffic stops helping.

<!-- zh -->

某个服务把前缀命中率提高了，用户却等了更久才看到第一个 token。一种可能是统计时把较慢存储层的命中也算了进去。判断命中有没有价值，需要看它在请求的关键路径上实际节省了多少时间。

## 1. 先算取回成本

[SGLang HiCache](https://www.lmsys.org/blog/2025-09-10-sglang-hicache/) 展示了由 GPU 显存、主机内存和外部存储组成的层次。假设可复用的前缀占 512 MiB，有效带宽为 16 GiB/s，传输一次需要 31.25 ms。再加上 3 ms 的查找和启动开销，暂时假设没有重叠。

$$
T_{\mathrm{fetch}}=T_{\mathrm{setup}}+\frac{S}{B}=34.25\ \mathrm{ms}.
$$

若重算只需 24 ms，取回反而多耗时 10.25 ms。若重算需要 65 ms，同一次取回就能节省 30.75 ms。分界点取决于负载下的有效带宽。压缩能减少传输量，也会引入编码和恢复的额外开销。

## 2. 测量关键路径

如果传输中有 20 ms 可以和独立计算重叠，简化时间线上就只暴露 14.25 ms。实际是否重叠需要对照执行轨迹。拷贝还可能与解码争抢显存带宽，让其他请求变慢。

可以先用一个简单指标研究淘汰策略。用给定窗口内再次访问的概率乘以每次命中可节省的正向时间，再除以占用字节数。将这一排序与最近最少使用（LRU）比较。它忽略了前缀依赖和请求之间的影响，因此需要用回放实验验证。

## 3. 回放相同负载

- 固定到达过程、模型、输出长度和内存预算。分别比较冷启动、预热后的常规流量和突发流量。
- 同时统计命中请求数、复用的 **token 数**及各层读取字节数。记录排队时间、首 token 延迟（TTFT）和逐 token 的输出间隔，观察 p50 和 p99。
- 若方法改变了状态，还要检查质量。[CacheBlend](https://arxiv.org/abs/2405.16444) 在不同上下文中复用检索片段时，会对部分位置选择性重算。这种情形应该和精确前缀复用分开评估。

可以把到达率放在横轴，把每秒同时满足两项延迟目标的请求数放在纵轴，观察负载升到何处后，额外的缓存流量不再带来收益。
