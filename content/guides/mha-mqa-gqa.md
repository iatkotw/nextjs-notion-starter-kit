During decoding, the attention layer receives one new token. To compute its output, the model needs a query for the new position and keys and values for every visible position. The old queries have already done their job. This asymmetry explains the name *KV cache*.

## 1. Draw the tensors

Consider a causal decoder with batch size one. Let $S$ be the number of cached tokens, $H_q$ the number of query heads and $d$ the head width. With multi-head attention (MHA), each layer stores a key tensor of shape $[S,H_q,d]$ and a value tensor of the same shape. A new query has shape $[1,H_q,d]$.

[Multi-query attention](https://arxiv.org/abs/1911.02150) (MQA) gives all the queries one shared set of keys and values. Each cache tensor now has shape $[S,1,d]$. Each query still computes its own attention weights. Two heads can read the same values and return different vectors.

[Grouped-query attention](https://arxiv.org/abs/2305.13245) (GQA) lets a group of query heads share a KV head. With 32 query heads and 8 KV heads, each group has 4 queries. MHA and MQA sit at the two ends of this design.

## 2. A memory budget you can check

Write $H_{kv}$ for the number of stored KV heads, $L$ for layers and $b$ for bytes per scalar. When keys and values have equal width, one sequence needs

$$
M=2LSH_{kv}db.
$$

For 32 layers, 32 query heads, a head width of 128 and two-byte scalars, an 8,192-token sequence occupies 4 GiB with MHA, 1 GiB with eight KV heads and 128 MiB with MQA. Try doubling the sequence length. Then halve the number of KV heads and watch which quantity stays constant.

<!-- interactive -->

## 3. Why a GPU reading may disagree

A runtime can reserve a pool of fixed-size blocks before any request arrives. The GPU allocator then reports the pool even when only a fraction holds live positions. A tensor-parallel implementation may split KV heads or replicate them across ranks, especially when there are fewer KV heads than ranks.

For a useful comparison, record three numbers separately. Calculate logical bytes from the model shape. Count occupied physical blocks, counting shared blocks once. Finally, read reserved GPU memory. The gaps tell you whether to inspect model dimensions, allocator policy or replication.

One more distinction matters. Reducing KV heads changes what the model learns. Switching this setting on a trained checkpoint requires a compatible architecture and weights. The calculator isolates the storage effect.

<!-- zh -->

解码时，注意力层每次拿到一个新 token。计算当前位置的输出，需要新位置的 query，以及所有可见位置的 key 和 value。历史 query 已经完成了自己的计算，所以常规解码只需要缓存 K 和 V。

## 1. 先画出张量形状

以批大小为 1 的因果解码器为例。设缓存长度为 $S$，query 头数为 $H_q$，每个头的维度为 $d$。多头注意力（MHA）在每一层都保存形状为 $[S,H_q,d]$ 的 K 和 V 两个张量。当前 query 的形状为 $[1,H_q,d]$。

[多查询注意力（MQA）](https://arxiv.org/abs/1911.02150)让所有 query 共享一组 K 和 V，两个缓存张量都变为 $[S,1,d]$。每个 query 仍独立计算注意力权重，所以即便读取同一组 value，不同头也可以给出不同的结果。

[分组查询注意力（GQA）](https://arxiv.org/abs/2305.13245)把 query 头分组，每组共用一个 KV 头。32 个 query 头配 8 个 KV 头时，每 4 个 query 头共用一组 K 和 V。MHA 和 MQA 分别对应这种设计的两个端点。

## 2. 算一遍显存账

设实际保存的 KV 头数为 $H_{kv}$，层数为 $L$，每个标量占 $b$ 字节。K 和 V 宽度相同时，一条序列的逻辑缓存占用为

$$
M=2LSH_{kv}db.
$$

取 32 层、32 个 query 头、头维度 128、每个标量 2 字节。长度为 8,192 时，MHA 需要 4 GiB，8 个 KV 头的 GQA 需要 1 GiB，MQA 需要 128 MiB。试着把长度翻倍，再把 KV 头数减半，看看哪一项保持不变。

<!-- interactive -->

## 3. 为什么和 GPU 读数对不上

运行时可能在请求到达前就预留一个固定大小的块池。只有一部分块存着活跃 token 时，显存监控仍会计入整块预留空间。张量并行还可能把 KV 头分片，或者在 KV 头少于并行设备时复制部分数据。

排查时分三次记账。先按模型结构计算逻辑字节数，再统计实际占用的物理块，共享块只算一次，最后查看 GPU 预留显存。三者的差距可以帮助定位模型形状、分配策略和副本开销。

KV 头数会影响模型学到的表示。训练好的检查点需要与网络结构和权重兼容，不能只改一个数字就获得相同效果。上面的计算器只比较存储量。
