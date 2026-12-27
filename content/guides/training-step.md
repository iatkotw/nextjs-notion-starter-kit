Take the token sequence “rain / fills / the / lake”. The training input can be the first three tokens and the labels the last three. The row for “fills” should predict “the”. A causal mask keeps that label out of sight. Checking this single row is a quick way to catch an off-by-one error in a data pipeline.

## 1. Connect the objective to the data

In causal pretraining, positions with a valid target contribute to the average negative log likelihood. Let $I$ be that set of positions.

$$
\mathcal{L}=-\frac{1}{|I|}\sum_{t\in I}\log p_\theta(x_{t+1}\mid x_{\leq t}).
$$

The correct preceding tokens are supplied together, so the forward pass can train many positions in parallel. In supervised instruction tuning a common choice is to include the prompt as context and count only response tokens in the loss. Preference-based post-training adds another source of feedback. [InstructGPT](https://arxiv.org/abs/2203.02155) describes one pipeline. [Chinchilla](https://arxiv.org/abs/2203.15556) asks how to divide a pretraining compute budget between model size and data.

## 2. Budget memory before activations

Consider seven billion parameters with a particular mixed-precision Adam setup. Count two bytes for each model weight, two for its gradient, four for its master weight and eight for the two FP32 moments.

$$
7\times10^9(2+2+4+8)=112\times10^9\ \text{bytes}.
$$

That is 112 decimal GB, or about 104.3 GiB. The weights alone take 14 GB. This estimate excludes saved activations, communication buffers and temporary workspace. The answer changes if the optimizer or gradient dtype changes.

## 3. Pick the split that addresses the bottleneck

- **Data parallelism** assigns different samples to replicas. Plain replication leaves the same model states on every device. [ZeRO](https://arxiv.org/abs/1910.02054) progressively partitions optimizer states, gradients and parameters.
- **Tensor parallelism** divides operations inside a layer, introducing communication between partial results.
- **Pipeline parallelism** assigns layers to stages. Microbatches help keep stages occupied, though startup and drain introduce idle time.

The [Megatron-LM scaling study](https://arxiv.org/abs/2104.04473) combines these dimensions. For a first experiment, hold the global batch and sequence length fixed, then compare peak memory, tokens per second and time waiting for collectives. If longer sequences cause the failure, inspect saved activations before adding more model shards.

<!-- zh -->

假设分词结果是“雨水 / 注入 / 了 / 湖泊”。可以用前三个 token 作为输入，后三个作为标签。“注入”这一行的目标是预测“了”，因果掩码需要保证它看不见目标。单独核对这一行，就能发现数据管道中常见的标签偏移错误。

## 1. 把目标函数和数据对应起来

因果预训练对所有具备有效目标的位置求平均负对数似然。记这些位置的集合为 $I$。

$$
\mathcal{L}=-\frac{1}{|I|}\sum_{t\in I}\log p_\theta(x_{t+1}\mid x_{\leq t}).
$$

训练时一起提供正确的历史 token，一次前向传播就能并行学习多个位置。监督指令微调常把提示词用作上下文，只在回答部分计算损失。基于偏好的后训练又引入了另一种反馈。[InstructGPT](https://arxiv.org/abs/2203.02155) 展示了一种流程。[Chinchilla](https://arxiv.org/abs/2203.15556) 则讨论如何在模型规模和数据量之间分配预训练算力。

## 2. 先估算激活值之外的显存

考虑一个七十亿参数模型和一种具体的混合精度 Adam 配置。每个参数的模型权重用 2 字节，梯度用 2 字节，主权重用 4 字节，两个 FP32 动量状态合计 8 字节。

$$
7\times10^9(2+2+4+8)=112\times10^9\ \text{bytes}.
$$

合计 112 GB，约为 104.3 GiB。单算模型权重只有 14 GB。这里还没包含保存的激活值、通信缓冲区和临时工作空间。调整优化器或梯度精度，结果就会变化。

## 3. 根据瓶颈选择切分方式

- **数据并行**让不同副本处理不同样本。普通复制会在每台设备上保留同样的模型状态。[ZeRO](https://arxiv.org/abs/1910.02054) 逐步切分优化器状态、梯度和参数。
- **张量并行**把层内运算分开，需要在部分结果之间通信。
- **流水线并行**把模型的层分给不同阶段。微批次有助于提高利用率，但启动和排空阶段仍有空闲时间。

[Megatron-LM 的扩展研究](https://arxiv.org/abs/2104.04473) 组合了这些维度。第一次做对比实验时，可以固定全局批大小和序列长度，记录峰值显存、每秒 token 数和集合通信等待时间。若增加序列长度后才出现显存不足，应先检查保存的激活值。
