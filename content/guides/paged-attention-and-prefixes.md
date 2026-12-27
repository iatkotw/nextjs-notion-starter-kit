Two prompts begin with the same ten tokens. One ends with “explain the proof” and the other with “give an example”. To estimate memory savings, separate two decisions. How does the runtime allocate growing sequences? How does it recognize state that can safely be reused?

## 1. Draw a block table

In [PagedAttention](https://arxiv.org/abs/2309.06180), logical blocks of a sequence can live in physically scattered locations. With four token slots per block, a ten-token prompt could have this mapping.

- Positions 0 to 3 occupy physical block 17.
- Positions 4 to 7 occupy block 3.
- Positions 8 and 9 occupy the first half of block 29.

The attention kernel consults the table when it reads keys and values. The next two tokens fit in block 29. Token thirteen needs another block. In this small example, two of twelve allocated slots start out unused. Larger blocks can reduce bookkeeping while making the last incomplete block more expensive.

## 2. Count the shared blocks

The [vLLM prefix cache](https://docs.vllm.ai/en/latest/design/prefix_caching/) indexes complete blocks. If the second request arrives with that same ten-token prefix, it can reuse blocks 17 and 3. Under this rule, eight tokens qualify for a hit. Its remaining two prompt tokens go into another block.

Two shared blocks plus one tail per request equals **four** physical blocks, compared with six independent blocks. The two shared blocks save eight token slots.

## 3. Follow a write

A fork during generation is a different case. Suppose two branches initially reference a partially filled block. If either branch needs to append different content, the runtime can give the writer a private copy. This is copy-on-write. After the other branch finishes, its reference disappears. A zero reference count makes a block eligible for reuse or eviction under the cache policy.

## 4. Test cache identity

Identical tokens halfway through two different conversations generally have different states. Earlier context affects the hidden vectors that produced their keys and values. Check the preceding prefix, token IDs, model and adapter, positions and relevant multimodal inputs. Keep isolation boundaries intact. A useful test changes one earlier token and checks that all later dependent blocks miss, even where the text matches again.

<!-- zh -->

两个请求的开头十个 token 完全相同，后面一个要求“解释证明”，另一个要求“举个例子”。要估算节省的显存，可以把问题拆成两步。序列增长时如何分配空间？哪些历史状态可以安全复用？

## 1. 先画一张块表

[PagedAttention](https://arxiv.org/abs/2309.06180) 允许一个序列的逻辑块分散在不同的物理位置。假设每块能装四个 token，长度为十的提示词可以这样存放。

- 位置 0 到 3 使用物理块 17。
- 位置 4 到 7 使用物理块 3。
- 位置 8 和 9 使用物理块 29 的前一半。

注意力内核读取 KV 时查块表。接下来的两个 token 还能放进块 29，第十三个 token 才需要申请新块。此时十二个已分配的位置中有两个空位。增大块尺寸能减少管理开销，也可能增加尾块的浪费。

## 2. 计算共享数量

[vLLM 的前缀缓存](https://docs.vllm.ai/en/latest/design/prefix_caching/)只索引完整块。第二个请求即使有十个相同的 token，也只能从索引里命中块 17 和块 3，共八个 token。剩下两个 token 需要另一个尾块。

两个共享块加上每个请求各一个尾块，一共占用**四个**物理块。各自独立分配需要六块，所以实际省下两块。

## 3. 看一次分支写入

生成过程中出现分支时，两个分支可能暂时指向同一个未写满的块。假如接下来要追加的内容不同，运行时可以先给写入方单独复制一份，这就是写时复制（copy-on-write）。另一个分支结束后，它持有的引用被释放。引用计数归零的块可以按缓存策略保留或回收。

## 4. 测试复用条件

两段对话中间出现相同文字，通常会产生不同的 KV，因为更早的上下文影响了隐藏状态。除了 token ID，还要核对前缀、模型与适配器、位置和相关多模态输入，同时遵守隔离边界。一项实用的测试是修改前面的一个 token，检查依赖它的后续块是否全部未命中，即使后面的文本再次相同。
