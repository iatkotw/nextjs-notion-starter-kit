A model can have far more parameters than it uses for one token. In a sparse mixture of experts (MoE), several feed-forward networks occupy the same layer. A small router scores them for each token. An expert receives a subset of the rows, runs its network and sends its outputs back to their original positions.

## 1. Separate total and active parameters

Imagine four equal experts with 10 million parameters each and 20 million shared parameters elsewhere. This toy model contains 60 million parameters. With top-1 routing, one token uses 30 million. With top-2 it uses 40 million, ignoring the router. A batch can still touch all four experts, so memory planning must account for where all the weights live.

[Switch Transformers](https://arxiv.org/abs/2101.03961) is a useful starting point for top-1 routing. [DeepSeek-V3](https://arxiv.org/abs/2412.19437) illustrates a different design with shared and routed experts. Always check which parts are counted in a published active-parameter figure.

## 2. Inspect the busiest expert

Take 16 tokens with one assignment each. A balanced router sends four to each expert. A skewed one sends 10, 2, 2 and 2. The total work is unchanged, yet the busiest expert processes 2.5 times the average. With a hard capacity of six assignments per expert, four assignments would overflow.

<!-- interactive -->

The calculator counts assignments above an illustrative limit. Different runtimes may drop, reroute or process the excess. With top-2 routing, each token contributes two assignments, so recalculate the average before comparing capacity.

## 3. Follow a token between devices

Under expert parallelism, the router and the chosen expert can live on different devices. A dispatch phase groups and exchanges token rows. After computation, a combine phase returns outputs and applies routing weights. Synchronization can make a small tail of busy devices visible in every step.

For a useful trace, record assignments per expert and per device, bytes exchanged, time spent waiting and the sizes of the resulting matrix multiplications. Equal counts per expert can still hide a slow link. An improvement in routing balance only helps end-to-end latency if it shortens the critical path.

<!-- zh -->

模型拥有的总参数量可能远大于单个 token 实际调用的参数量。在稀疏混合专家模型（Mixture of Experts，MoE）里，同一层放着多个前馈网络。路由器给每个 token 的候选专家打分。专家接收分配给自己的若干行，完成计算，再把结果送回原来的位置。

## 1. 分开计算总参数和激活参数

假设有四个等大的专家，每个含一千万参数，模型其他部分共享两千万参数。总参数为六千万。忽略路由器，top-1 时每个 token 使用三千万参数，top-2 时使用四千万。一整个批次仍可能访问所有专家，规划显存时需要考虑全部权重的存放位置。

可以从 [Switch Transformers](https://arxiv.org/abs/2101.03961) 了解 top-1 路由，再看 [DeepSeek-V3](https://arxiv.org/abs/2412.19437) 如何组合共享专家和路由专家。对比模型之前，要先核对激活参数的统计口径。

## 2. 找到最忙的专家

16 个 token 各选择一个专家。完全均衡时每个专家收到四次分配，偏斜时可能分别收到 10、2、2、2 次。总工作量不变，最忙的专家却承担了均值的 2.5 倍。若给每个专家设置六次分配的硬上限，就有四次分配超出容量。

<!-- interactive -->

算例只统计超过假设上限的分配量。实际系统可能丢弃、改派或继续处理这些任务。改用 top-2 时，每个 token 会产生两次分配，判断是否超限前要重新计算平均值。

## 3. 跟着一个 token 跨设备移动

采用专家并行时，路由器和目标专家可能位于不同设备。分发阶段将 token 对应的行分组并交换。专家计算结束后，合并阶段把结果送回原位，按路由权重组合输出。由于存在同步，少数设备的拖尾就可能影响每一步。

分析执行轨迹时，分别记录每个专家、每台设备的分配量，以及交换字节数、等待时间和矩阵乘法的规模。即使各专家的计数相同，慢链路仍可能被掩盖。只有缩短了关键路径，路由均衡才会改善端到端延迟。
