A good way to read a model configuration is to draw one forward pass. Use a toy decoder with one sequence of four tokens, hidden width 16, four attention heads of width four, and a vocabulary of 100. Omit the batch dimension. The example follows the broad design of [LLaMA](https://arxiv.org/abs/2302.13971) at a much smaller scale.

## 1. Give every position a row

The token IDs select four rows of a $100\times16$ embedding table. The resulting $X$ has shape $4\times16$. In a pre-normalized block, RMSNorm rescales each row before the attention projections. A residual path carries the original $X$ around the attention operation.

## 2. Mix information across positions

For each head, queries, keys and values have shape $4\times4$. [Rotary position embeddings](https://arxiv.org/abs/2104.09864) rotate pairs of query and key coordinates according to position. With an additive causal mask $M$, the head output is

$$
A=\operatorname{softmax}\left(QK^\top/\sqrt{4}+M\right)V.
$$

The second row can use only the first two positions. Its remaining scores are masked before the row-wise softmax. Concatenating four outputs recovers width 16. A learned output projection mixes the heads before the residual addition. The [original attention paper](https://arxiv.org/abs/1706.03762) is worth reading alongside this variant.

## 3. Mix features within each row

After another normalization, let $Z$ be the input to a [SwiGLU](https://arxiv.org/abs/2002.05202) feed-forward layer. Choose an intermediate width of 48.

$$
Y=\left(\operatorname{SiLU}(ZW_g)\odot (ZW_u)\right) W_d.
$$

Two projections each produce a $4\times48$ matrix. Elementwise multiplication gates the features, and the down projection returns $4\times16$. All four positions use the same weights independently. The second residual addition therefore preserves the shape for the next block.

## 4. Read the last row

After the final block and normalization, a vocabulary projection yields $4\times100$ logits. For generation only the last row is needed to choose the next token. Training can use all rows that have a target. Try doubling the sequence length. Each projection now processes twice as many rows, while the dense attention score grid grows from 16 cells to 64 per head.

<!-- zh -->

读模型配置时，可以先画一次完整前向传播。设一个小解码器只处理一条含四个 token 的序列，隐藏维度为 16，有四个注意力头，每头宽度为 4，词表大小为 100。下面省略批次维，沿用 [LLaMA](https://arxiv.org/abs/2302.13971) 的主要设计，把规模缩小到可以手算。

## 1. 每个位置占一行

四个 token ID 从一张 $100\times16$ 的嵌入表中取出四行，得到形状为 $4\times16$ 的 $X$。预归一化结构先用 RMSNorm 对每一行进行缩放，再计算注意力投影。残差路径把原始的 $X$ 直接传到注意力模块的另一端。

## 2. 在不同位置之间传递信息

每个头的 query、key 和 value 都是 $4\times4$ 的矩阵。[旋转位置编码](https://arxiv.org/abs/2104.09864)根据位置旋转 query 和 key 的成对坐标。记加性因果掩码为 $M$，单头输出为

$$
A=\operatorname{softmax}\left(QK^\top/\sqrt{4}+M\right)V.
$$

第二行只能看到前两个位置，其余分数需要在逐行计算 softmax 之前屏蔽掉。拼接四个头的输出，宽度恢复为 16。输出投影在残差相加前混合各头的信息。可以对照阅读 [Transformer 原论文](https://arxiv.org/abs/1706.03762)，了解哪些设计延续到了今天。

## 3. 在单个位置内混合特征

再次归一化后，记 [SwiGLU](https://arxiv.org/abs/2002.05202) 前馈层的输入为 $Z$，中间宽度取 48。

$$
Y=\left(\operatorname{SiLU}(ZW_g)\odot (ZW_u)\right) W_d.
$$

两次投影各产生一个 $4\times48$ 的矩阵。逐元素相乘实现门控，下投影再把形状恢复为 $4\times16$。四个位置独立使用同一组参数，第二次残差相加后，形状仍能直接送入下一层。

## 4. 读出最后一行

最后一层和归一化完成后，词表投影产生 $4\times100$ 的 logits。生成时只需最后一行来选择下一个 token，训练时则可以用所有具备目标标签的行。试着把序列长度翻倍。每次投影处理的行数增加到两倍，而每个头的稠密注意力分数网格从 16 格变成了 64 格。
