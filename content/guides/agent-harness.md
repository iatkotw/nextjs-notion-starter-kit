The citation checker works for one paper. Halfway through a reading list of 50, the process stops. On restart, it repeats the first 25 searches and loses which years were ambiguous. The missing component is the harness, the surrounding software that prepares context, executes tools, records state and decides whether work is complete.

## 1. Give tools narrow contracts

A read-only `read_record` tool takes a source and a record ID. It returns a canonical URL, title, version, date and status. Validate the ID and allowed source before execution. Separate “no match”, “temporary error” and “invalid input”. Each implies a different next action.

The [Model Context Protocol architecture](https://modelcontextprotocol.io/docs/learn/architecture) describes how hosts, clients and servers exchange capabilities. A protocol makes tools discoverable. The host still decides which tools a task may use and validates arguments. The checker needs no publishing capability.

## 2. Build the next context deliberately

Keep the original task, output schema, unresolved claim and a few relevant records in the active context. Persist the full evidence separately with stable references. A new turn can reload one record without replaying a long tool transcript. Preserve exact dates and URLs rather than paraphrasing them through repeated summaries. See [Anthropic’s context engineering notes](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents).

## 3. Make progress durable

Give each item a stable key combining the claim and source version. A checkpoint might contain the following fields.

- `item` identifies the claim, such as `paper-17`.
- `state` is pending, verified or unresolved.
- `evidence` points to the precise record checked.
- `attempts` and `remaining_ms` bound the next attempt.

Write the verified result and its state together. After a restart, skip completed keys and retry only temporary failures within the remaining budget. Replaying a completed item should leave one identical result. That property is idempotency.

## 4. Test an interruption

Stop a test run just after fetching a record and again just after saving the result. Compare the final list with an uninterrupted run. [Long-running harnesses](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents) and [OpenAI’s harness engineering account](https://openai.com/index/harness-engineering/) offer larger examples of making progress observable and verifiable.

<!-- zh -->

核对一篇论文时一切正常。清单扩展到五十篇后，程序在中途退出。重启时，它重新检索了前二十五篇，也忘了哪些论文的年份存在歧义。这里缺少的是 Harness，即负责准备上下文、执行工具、记录状态和判断完成条件的外围软件。

## 1. 把工具接口设计得具体

只读工具 `read_record` 接受来源和记录编号，返回规范链接、标题、版本、日期和状态。执行前先验证编号和允许访问的来源。把“没有匹配”“临时错误”和“输入无效”分开，三者对应不同的下一步。

[Model Context Protocol 架构文档](https://modelcontextprotocol.io/docs/learn/architecture)解释了宿主、客户端和服务器如何交换能力信息。协议让工具可被发现。宿主依然需要决定当前任务能使用哪些工具，并校验参数。引用核对任务不需要发布权限。

## 2. 主动组织下一轮上下文

在活跃上下文里保留原始任务、输出结构、待核实陈述和少量相关记录。完整证据单独持久化，并提供稳定引用。下一轮就能按需载入一条记录，无需回放冗长的工具日志。日期和链接要精确保留，避免经过多次摘要逐渐失真。可参考 [Anthropic 的上下文工程文章](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)。

## 3. 让进度能够恢复

结合待核实陈述和来源版本，为每项工作生成稳定的键。一个检查点可以包含下面这些字段。

- `item` 标识待核实的条目，例如 `paper-17`。
- `state` 记录待处理、已核实或尚未核实。
- `evidence` 指向实际核对过的记录。
- `attempts` 和 `remaining_ms` 约束下一次尝试。

将核实结果和状态一起写入。重启时跳过已完成的键，只在剩余预算内重试临时错误。重复处理已经完成的条目，最终仍只留下同一份结果，这个性质称为幂等性。

## 4. 测试中断

分别在刚取回记录和刚保存结果时停止一次测试，再将恢复后的最终清单与不中断的版本比较。[长时间运行的 Harness](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents) 和 [OpenAI 的 Harness 工程实践](https://openai.com/index/harness-engineering/)提供了规模更大的案例，展示如何让进度可观察、可验证。
