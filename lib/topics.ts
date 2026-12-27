import type { Entry } from './writing'

export const focus = 'kv-cache-management'

export const topics: Entry[] = [
  {
    slug: focus,
    group: 'Pages',
    date: null,
    title: 'KV Cache Management',
    zhTitle: 'KV 缓存管理',
    description: 'From attention heads to paging, prefix reuse and eviction.',
    zhDescription: '从注意力头与显存占用，到分页、前缀复用和淘汰策略。',
    tags: ['KV cache', 'MQA', 'MLA', 'GQA', '缓存管理']
  },
  {
    slug: 'ai-infra',
    group: 'Pages',
    date: null,
    title: 'AI Infra Fundamentals',
    zhTitle: 'AI Infra 基础',
    description:
      'How models are built, trained and served, from a decoder to MoE.',
    zhDescription: '从解码器与 MoE 结构出发，理解分布式训练和推理服务。',
    tags: [
      'AI infrastructure',
      'training',
      'inference',
      'MoE',
      '模型结构',
      '训练',
      '推理'
    ]
  },
  {
    slug: 'agent-infra',
    group: 'Pages',
    date: null,
    title: 'Agent Infra',
    zhTitle: 'Agent 基础设施',
    description:
      'Design a tool loop, a harness and a team of agents you can evaluate.',
    zhDescription: '从单 Agent 工具循环到 Harness、多 Agent 协作与评测。',
    tags: [
      'Agent infrastructure',
      'multi-agent',
      'harness',
      '智能体',
      '多智能体'
    ]
  },
  {
    slug: 'industry-watch',
    group: 'Pages',
    date: null,
    title: 'Industry Watch',
    zhTitle: '业界前沿',
    description:
      'New model releases and engineering changes, with primary sources.',
    zhDescription: '跟踪大厂与开源社区的模型发布和工程进展，附一手资料。',
    tags: ['Industry', 'news', '前沿', '业界动态']
  }
]
export const topicsEntry: Entry = {
  slug: 'topics',
  group: 'Pages',
  date: null,
  title: 'Topics',
  zhTitle: '知识专题',
  description:
    'Three learning paths and a timeline of AI engineering releases.',
  zhDescription: '三条进阶学习路线与一条 AI 工程动态时间线。',
  tags: ['Guide', 'learning', '专题', '学习路线']
}
export function trackTitle(slug: string, zh = false) {
  const t = topics.find((p) => p.slug === slug)
  return (zh ? t?.zhTitle : t?.title) || ''
}
export function guides(entries: Entry[], track: string) {
  return entries
    .filter((e) => e.group === 'Guide' && e.track === track)
    .sort((a, b) => a.order - b.order)
}
