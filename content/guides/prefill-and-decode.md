A chat request waits 40 ms in a queue. Its prompt takes 100 ms to process, including the first sampling step. The remaining 100 tokens arrive 15 ms apart. Ignoring the network, the user sees the first token at 140 ms and the last at 1.64 seconds. Both numbers matter.

## 1. Draw the boundary at the first token

During **prefill**, the model processes prompt positions together and builds the KV cache. During ordinary autoregressive **decode**, each new token depends on its predecessor. For $n>1$ generated tokens, the mean time per output token after the first is

$$
\mathrm{TPOT}=\frac{T_{\mathrm{last}}-T_{\mathrm{first}}}{n-1}.
$$

The example has 101 outputs but only 100 intervals. An average also hides pauses, so inspect the distribution of individual inter-token latencies (ITL). Measure from request arrival if time to first token (TTFT) is meant to include queueing.

## 2. Locate the bottleneck

A large prefill can fill a GPU with matrix multiplications. [FlashAttention](https://arxiv.org/abs/2205.14135) tiles attention to reduce movement between memory levels while preserving the exact attention computation up to numerical effects. In small-batch decode, reading weights and a long history may dominate. Batching more sequences can amortize weight reads but increases the active KV footprint.

## 3. Ask what a scheduling change buys

A long prompt arriving beside many active chats can delay the next decode step. [Sarathi-Serve](https://arxiv.org/abs/2403.02310) breaks prefill into chunks to mix work more evenly. [DistServe](https://arxiv.org/abs/2401.09670) places prefill and decode on separate resources, trading interference for KV transfer and placement decisions.

[Speculative decoding](https://arxiv.org/abs/2211.17192) takes another route. A cheaper model proposes several tokens that the target checks together. The benefit depends on acceptance, draft cost, verification cost and batch size.

## 4. Check the user-facing result

Compare configurations on the same arrival trace. If 90 out of 100 requests completed in ten seconds satisfy both TTFT and TPOT targets, the goodput is nine qualifying requests per second. A larger batch can raise aggregate throughput while reducing this number. Report prompt lengths and output lengths alongside it.

<!-- zh -->

假设一次对话请求先排队 40 ms，处理提示词和首次采样共用 100 ms，之后一百个 token 每隔 15 ms 到达一个。忽略网络，用户在 140 ms 时看到第一个 token，在 1.64 秒时看到最后一个。两个时间都值得记录。

## 1. 以第一个 token 为界

**预填充（prefill）**阶段并行处理提示词的各个位置，建立 KV Cache。常规自回归**解码（decode）**中，每个新 token 都依赖前一个结果。当总输出数 $n>1$ 时，首个 token 之后的平均输出间隔为

$$
\mathrm{TPOT}=\frac{T_{\mathrm{last}}-T_{\mathrm{first}}}{n-1}.
$$

例子里一共输出 101 个 token，却只有 100 个间隔。平均值可能掩盖停顿，因此还要查看逐 token 间隔（ITL）的分布。如果首 token 延迟（TTFT）需要包含排队时间，就从请求到达时开始计时。

## 2. 先找瓶颈

较大的预填充任务可以用大量矩阵乘法填满 GPU。[FlashAttention](https://arxiv.org/abs/2205.14135) 对注意力做分块计算，减少存储层之间的数据移动，除数值误差外保留精确注意力的计算结果。小批量解码则可能受读取权重和长历史的带宽限制。增大批次可摊薄读权重的开销，同时也会扩大活跃 KV 的占用。

## 3. 观察调度改变了什么

很多对话正在解码时，新来的长提示词可能拖慢下一步输出。[Sarathi-Serve](https://arxiv.org/abs/2403.02310) 把预填充分块，让不同任务更均匀地混排。[DistServe](https://arxiv.org/abs/2401.09670) 将两个阶段分配给不同的计算资源，减少干扰，同时引入 KV 传输和放置问题。

[推测解码](https://arxiv.org/abs/2211.17192)尝试用较便宜的模型提出多个候选 token，再由目标模型一起验证。收益取决于接受率、起草成本、验证成本和批次大小。

## 4. 回到用户体验

在相同的到达轨迹上比较配置。若十秒内完成的一百个请求中有九十个同时达到 TTFT 和 TPOT 目标，有效吞吐量（goodput）就是每秒九个达标请求。更大的批次可能提高总体吞吐量，同时降低这个数字。报告时要附上输入和输出长度分布。
