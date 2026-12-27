Suppose a model description gives you 128 attention heads and a head width of 128. Can you calculate cache capacity from those numbers? For Multi-head Latent Attention (MLA), there is another question to ask first. Which representation does the runtime keep between decoding steps?

## 1. Store a shared latent

In [DeepSeek-V2, section 2.1](https://arxiv.org/abs/2405.04434), a down-projection maps the hidden state $h_t$ at position $t$ to a smaller vector $c_t$. For the content component of head $i$, write

$$
c_t=D h_t,\quad k_{t,i}^{C}=U_i^K c_t,\quad v_{t,i}=U_i^V c_t.
$$

Each head has its own projections. The latent is shared. This differs from GQA, where several queries use identical stored key and value heads. In MLA the reconstructed content keys can differ across heads even when they come from the same stored vector.

## 2. Move the projection

A literal implementation could expand all historical latents into full keys on every step. Look instead at the score for a new query $q_i$ and an old position $t$.

$$
q_i^\top U_i^K c_t = ((U_i^K)^\top q_i)^\top c_t.
$$

The right-hand form transforms the new query once for this head and then reads each latent. The value projection also distributes over a sum. For fixed attention weights $\alpha_t$, we have $\sum_t \alpha_t U_i^V c_t=U_i^V\sum_t\alpha_t c_t$. These identities explain why the implementation can postpone key or value expansion.

## 3. Account for position

[RoPE](https://arxiv.org/abs/2104.09864) rotates vectors using their positions. A key-side rotation that depends on $t$ would put a different matrix inside every score. A single query transformation would no longer cover the whole history. DeepSeek-V2 handles position through a separate, shared rotary key. The cache holds both the content latent and this key.

The paper specifies 60 layers, a KV latent width of 512 and a positional key width of 64. With two bytes per element, this representation uses

$$
60(512+64)\times2=69{,}120\ \text{bytes per token}.
$$

At 8,192 tokens the total is 540 MiB. There is no extra factor of two for K and V because both content projections consume the same latent.

## 4. Check the execution path

When reading an implementation, inspect the persistent tensor shape, its dtype and the layout each kernel expects. A prefill kernel can materialize large intermediate tensors even if the decode path keeps only compressed history. Profile peak workspace and steady-state cache separately. The 540 MiB calculation is a logical payload under the stated assumptions.

<!-- zh -->

已知某个模型有 128 个注意力头，每头维度为 128，能直接算出缓存大小吗？遇到多头潜在注意力（Multi-head Latent Attention，MLA）时，首先要弄清两次解码之间引擎到底保留了哪一种表示。

## 1. 保存共享的潜向量

在 [DeepSeek-V2 第 2.1 节](https://arxiv.org/abs/2405.04434)中，位置 $t$ 的隐藏状态 $h_t$ 经过一次降维得到 $c_t$。对第 $i$ 个头的内容分支，可以写成

$$
c_t=D h_t,\quad k_{t,i}^{C}=U_i^K c_t,\quad v_{t,i}=U_i^V c_t.
$$

所有头共享潜向量，但各自使用不同的投影矩阵。GQA 让同组 query 直接共享一组 KV 头，而 MLA 即使用同一个潜向量，也能还原出各个头不同的内容键。

## 2. 把投影移到另一边

直接实现时，可以在每一步把所有历史潜向量展开成完整的 key。仔细看新 query $q_i$ 和历史位置 $t$ 的打分式，会发现另一种计算顺序。

$$
q_i^\top U_i^K c_t = ((U_i^K)^\top q_i)^\top c_t.
$$

右侧对当前头的新 query 做一次变换，之后直接读取各位置的潜向量。对 value 来说，线性投影与加权求和也能交换次序。给定注意力权重 $\alpha_t$，有 $\sum_t \alpha_t U_i^V c_t=U_i^V\sum_t\alpha_t c_t$。这些恒等式解释了为什么可以推迟展开历史 KV。

## 3. 把位置信息算进去

[RoPE](https://arxiv.org/abs/2104.09864) 根据位置旋转向量。如果每个历史 key 都带有依赖 $t$ 的旋转矩阵，同一个 query 变换就无法覆盖整段历史。DeepSeek-V2 为此单独保留共享的旋转位置键，缓存需要同时保存内容潜向量和这个键。

论文给出 60 层、512 维 KV 潜向量和 64 维位置键。若每个元素用 2 字节存储，则每个 token 占用

$$
60(512+64)\times2=69{,}120\ \text{bytes}.
$$

长度达到 8,192 时合计 540 MiB。由于内容 K 和 V 共享同一个潜向量，这里无需再乘以 2。

## 4. 对照实际执行路径

阅读实现时，先查跨解码步骤保存的张量形状、数据类型和内核布局。即使解码阶段只保存压缩表示，预填充内核仍可能临时展开大张量。测量时应分开记录峰值工作空间与稳定运行时的缓存，前面的 540 MiB 只代表给定假设下的逻辑数据量。
