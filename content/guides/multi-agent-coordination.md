The checker now needs to verify two papers and compare their publication dates. Reading the records is independent. Comparing them is not. Draw these dependencies before deciding how many agents to use. A program that simply runs two lookups concurrently is a useful baseline.

## 1. Choose who owns the conversation

With **agents as tools**, a coordinator calls specialists and receives structured results. It retains responsibility for the final answer. With a **handoff**, control moves to a specialist who continues the interaction. The [OpenAI Agents SDK overview](https://openai.github.io/openai-agents-python/agents/) and [handoff documentation](https://openai.github.io/openai-agents-python/handoffs/) illustrate both approaches.

For this comparison, the coordinator should collect both records. A handoff makes more sense when a specialist can finish the entire remaining task, such as clarifying several venue-specific dates with the reader.

## 2. Make the boundary explicit

Assign worker A the [GQA paper](https://arxiv.org/abs/2305.13245) and worker B the [PagedAttention paper](https://arxiv.org/abs/2309.06180). Require each to return the assigned ID, canonical URL, first submission date, evidence and an unresolved flag. The coordinator rejects a result for the wrong paper and checks that both dates refer to the same event. A conference date and a preprint date do not form a fair comparison.

## 3. Account for coordination

Suppose initial planning costs 1 s, the independent checks cost 4 s and 6 s, and synthesis costs 2 s. A sequential run takes 13 s. Perfect overlap would give 9 s before additional coordination overhead. If dispatch and reconciliation add 2 s, only 2 s of savings remain.

<!-- interactive -->

Try the timeout case. A fast response with missing evidence cannot support a full comparison. Return the verified subset and name the missing record.

## 4. Compare against a simpler baseline

Measure the same tasks with one agent, concurrent tools and a coordinator with specialist agents. Include total calls, wall time, duplicated searches and verified claims. [Anthropic’s research system](https://www.anthropic.com/engineering/multi-agent-research-system) shows how decomposition can help broad searches. Closely coupled edits or repeated exchanges of long context can consume the gain.

<!-- zh -->

现在要核对两篇论文，并比较它们的发布日期。两次查阅彼此独立，比较则依赖两份结果。决定使用几个 Agent 之前，先画出依赖关系。普通程序并发发起两次查询，是一个值得保留的基线。

## 1. 明确谁负责对话

采用 **Agents as Tools** 时，协调者调用专家并接收结构化结果，最终回答仍由协调者负责。采用**交接（handoff）**时，控制权转给专家，由它继续对话。[OpenAI Agents SDK 概览](https://openai.github.io/openai-agents-python/agents/)和[交接文档](https://openai.github.io/openai-agents-python/handoffs/)分别展示了这些模式。

这个比较任务需要协调者汇总两份记录。如果一名专家就能完成所有剩余工作，例如连续向读者澄清某个会议的多种日期，则更适合移交控制权。

## 2. 明确任务边界

把 [GQA 论文](https://arxiv.org/abs/2305.13245)交给工作者 A，把 [PagedAttention 论文](https://arxiv.org/abs/2309.06180)交给工作者 B。要求各自返回指定的编号、规范链接、首次提交日期、证据和未解决标记。协调者应拒绝对应错误论文的结果，检查两个日期是否指向同类事件。会议日期与预印本日期直接比较会造成误导。

## 3. 算上协调开销

假设初始规划耗时 1 秒，两次独立核对分别耗时 4 秒和 6 秒，汇总耗时 2 秒。串行执行共 13 秒。理想重叠时为 9 秒，还没计入额外的协调代价。若分发和结果核对另需 2 秒，实际就只省下 2 秒。

<!-- interactive -->

试试超时情形。即使很快收到响应，证据不全时也无法支持完整比较。应该返回已核实的部分，并明确缺失哪一条记录。

## 4. 和更简单的基线比较

在同一批任务上比较单 Agent、并发工具以及协调者加专家 Agent 三种配置。统计总调用次数、实际耗时、重复检索和已核实的陈述数量。[Anthropic 的研究系统](https://www.anthropic.com/engineering/multi-agent-research-system)展示了如何拆分广泛的检索任务。高度耦合的编辑任务，或者反复交换大段上下文的任务，都可能消耗掉并行收益。
