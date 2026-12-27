Two checkers both return plausible citations. One links to the wrong version. The other finds the right record but silently fills in a missing conference year. A fluent answer hides both failures. Design the evaluation around the reader’s ability to verify a claim.

## 1. Specify outcomes before running

Start with four fixtures based on public records. Save the source version and expected result, so changes to a live page do not quietly change the test.

- A known paper ID should produce the correct title, date type and link.
- Two similar titles should produce a clarification or an unambiguous match.
- A missing record should remain unresolved without a fabricated citation.
- A temporary read failure should trigger a bounded retry and leave one result.

Check IDs and URLs with deterministic code. Ask a reviewer to assess whether the cited passage really supports the claim. Evaluate the final state as well as the response text, especially after retries. [Demystifying evals for AI agents](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents) discusses complementary grading methods.

## 2. Repeat the same task

Let the probability of a correct run on one fixed task be $p$. Under independent trials with unchanged conditions, the probability of at least one success in $k$ trials is

$$
\mathrm{pass@}k=1-(1-p)^k.
$$

The probability of succeeding every time is

$$
\mathrm{pass}^{k}=p^k.
$$

At $p=0.8$ and $k=3$, these are 99.2% and 51.2%. The first is relevant when a person can select a correct candidate. The second is closer to a recurring unattended job. Shared caches, correlated outages and varying task difficulty break the simple model. Report observed per-task results alongside these illustrations.

## 3. Read a failed trace

Log the run version, tool name, outcome category, elapsed time, cost and stop reason. Keep the evidence reference. Redact sensitive arguments. Classify the earliest decisive failure as retrieval, planning, tool execution or synthesis. A correct tool result followed by a wrong year points to a different fix than an empty search.

## 4. Put cost in the denominator

Compare verified tasks per unit of spend at the same latency target. When changing a prompt or harness, rerun the same fixtures and a held-out set. Keep a regression case for every confirmed defect.

<!-- zh -->

两个核对程序都给出了看似可信的引用。一个链接到了错误的版本，另一个找对了记录，却自行填上了缺失的会议年份。只看流畅的文字，很容易漏掉这两种失败。设计评测时，可以围绕读者能否核实陈述来定义成功。

## 1. 先写清预期结果

从公开记录构造四组小样本，固定来源版本和预期结果，避免网页变化悄悄改变测试。

- 已知论文编号应返回正确的标题、日期类型和链接。
- 两个相近的标题应触发澄清，或者给出无歧义的匹配。
- 找不到记录时应保留“尚未核实”，不能编造引用。
- 暂时读取失败时应有限次地重试，最终只保留一条结果。

用确定性的代码检查编号和链接，让复核者判断引用段落能否支持陈述。除了回答文本，也要检查任务结束后的实际状态，尤其是发生过重试时。[Anthropic 的 Agent 评测文章](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents)讨论了多种互补的评分方法。

## 2. 重复执行同一个任务

设一个固定任务单次成功的概率为 $p$。假设各次尝试相互独立，运行条件不变，$k$ 次里至少成功一次的概率为

$$
\mathrm{pass@}k=1-(1-p)^k.
$$

每次都成功的概率为

$$
\mathrm{pass}^{k}=p^k.
$$

当 $p=0.8$、$k=3$ 时，两者分别为 99.2% 和 51.2%。如果有人能从多个候选中挑出正确答案，第一项更有意义。如果任务需要定期无人值守地运行，第二项更接近需求。共享缓存、相关故障和任务难度差异都会破坏简化假设，还需报告每个任务的实测结果。

## 3. 读一次失败轨迹

记录运行版本、工具名称、结果类别、耗时、成本和停止原因。保留证据引用，隐去敏感参数。把最早起决定作用的错误归为检索、规划、工具执行或汇总。工具已经返回正确结果却写错年份，与检索结果为空，需要不同的修复方法。

## 4. 把成本放进分母

在相同延迟目标下，比较单位费用能够核实多少项任务。修改提示词或 Harness 后，重跑同一组固定样本和一组保留样本。为每个已经确认的问题保留一条回归用例。
