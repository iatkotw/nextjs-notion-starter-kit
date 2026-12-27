A reading list contains the claim “PagedAttention was introduced in a 2023 paper.” The job is to find a primary source, verify the title and year, and return one supporting link. This small task makes a useful first agent because success can be checked independently.

## 1. Start with a workflow

If the input already contains an arXiv ID, a deterministic program can fetch a record, compare the year and return the link. A model becomes useful when the input is ambiguous. It may have to recognize a system name, try a different query or ask whether a year refers to the preprint or conference.

[Building effective agents](https://www.anthropic.com/engineering/building-effective-agents) draws a useful distinction between paths selected by code and paths selected by a model. Keep predictable work in code. Let the model choose among a small set of well-described actions where the path varies.

## 2. Write down the state

Give the controller a claim, accepted evidence, unresolved questions, a remaining call budget and a deadline. Offer two read-only tools, `search_titles` and `read_record`. The model proposes a tool and arguments or a final result. The controller validates the proposal, runs an allowed tool, then appends the observation. [ReAct](https://arxiv.org/abs/2210.03629) is an early example of interleaving model decisions with observations.

## 3. Walk one attempt

1. Search for “PagedAttention”. Keep the returned candidate ID alongside its source.
2. Read [the original record](https://arxiv.org/abs/2309.06180) and verify the title, first submission year and authors.
3. Return the supported claim and source URL. Label the year as the preprint year if that is the evidence used.

Now remove the matching record. A sensible run might reformulate the query once, then return “unresolved” after three calls. Repeating an identical empty search is an observable failure.

## 4. Give the loop an exit

Stop when the result passes a simple evidence check, when the budget expires or when clarification is necessary. Keep these checks outside the model. Save the actions, tool outcomes and stop reason so that the same example can later become an evaluation. A short, verifiable answer is the deliverable.

<!-- zh -->

一份阅读清单写着“PagedAttention 由 2023 年的一篇论文提出”。任务是找到一手来源、核对标题和年份，再返回一个支持结论的链接。这个任务适合用来学习第一个 Agent，因为结果可以独立核验。

## 1. 从固定工作流开始

如果输入已经提供 arXiv 编号，普通程序就能读取记录、比较年份、返回链接。输入有歧义时，模型才开始发挥作用。它可能要识别系统名称、调整检索词，或者确认这里指预印本年份还是会议年份。

[Building effective agents](https://www.anthropic.com/engineering/building-effective-agents) 区分了由代码安排的路径和由模型选择的路径。把可预测的工作留给程序，在路径可能变化的环节，让模型从一小组说明清楚的动作中选择。

## 2. 列出状态

控制器保存待核实的陈述、已接受的证据、尚未解决的问题、剩余调用次数和截止时间。提供两个只读工具 `search_titles` 和 `read_record`。模型提出工具和参数，或者提交最终结果。控制器校验提议，执行获准的工具，再添加观察结果。[ReAct](https://arxiv.org/abs/2210.03629) 是交替进行模型决策与环境观察的早期例子。

## 3. 跟踪一次尝试

1. 检索“PagedAttention”，将候选编号与来源一起保存。
2. 阅读[原始记录](https://arxiv.org/abs/2309.06180)，核对标题、首次提交年份和作者。
3. 返回有证据支持的陈述和来源链接。如果证据来自首次提交记录，就把年份标为预印本年份。

现在去掉匹配记录。合理的做法是换一个检索词再试一次，三次调用用完后返回“尚未核实”。用完全相同的查询反复得到空结果，是可以观察到的失败。

## 4. 设计退出条件

结果通过证据检查、调用预算耗尽或需要澄清时，都应该终止循环。把这些检查放在模型之外。保存动作、工具结果和停止原因，以后就能把这个例子变成评测用例。最终给读者的是一段简短且能核实的回答。
