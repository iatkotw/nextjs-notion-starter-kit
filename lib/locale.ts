import { useRouter } from 'next/router'

import { trackTitle } from './topics'
import type { Entry } from './writing'
import { topic } from './writing'

export function useChinese() {
  return useRouter().locale === 'zh'
}
const labels: Record<string, string> = {
  Blog: '博客',
  Pages: '页面',
  Research: '研究笔记',
  Courses: '课程',
  Commands: '命令',
  Guide: '指南',
  'Industry watch': '业界前沿',
  Reading: '论文导读',
  'Federated learning': '联邦学习',
  'LLM inference': '大模型推理',
  'KV cache': 'KV 缓存',
  Optimization: '优化',
  Probability: '概率',
  LLMs: '大语言模型',
  All: '全部'
}
export const label = (key: string, zh: boolean) =>
  zh && Object.hasOwn(labels, key) ? labels[key] : key
export function topicName(item: Entry, zh: boolean) {
  return item.track ? trackTitle(item.track, zh) : label(topic(item), zh)
}

export const siteDescriptionZh =
  'Yonghai Gong 的个人网站，聚焦大模型 KV 缓存管理、AI 基础设施、Agent 系统和业界前沿。'
export function localPath(path: string, zh: boolean) {
  return zh ? (path === '/' ? '/zh' : '/zh' + path) : path
}
