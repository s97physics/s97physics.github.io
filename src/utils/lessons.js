import { findGrade } from '../config/site.js'

export const kinds = [
  { kind: 'theory', label: 'Lý thuyết' },
  { kind: 'exercise', label: 'Bài tập' },
  { kind: 'answer', label: 'Đáp án' },
]

const byPosition = (a, b) => a.position - b.position || a.created_at.localeCompare(b.created_at)

// Nhóm bài theo chủ đề, chủ đề xếp như trong config/site.js. Chủ đề lạ (đã đổi tên) nằm cuối.
export function groupByTopic(lessons, grade) {
  const sorted = [...lessons].sort(byPosition)
  const topics = new Set([...findGrade(String(grade)).topics, ...sorted.map(({ topic }) => topic)])
  return [...topics]
    .map((topic) => ({ topic, lessons: sorted.filter((lesson) => lesson.topic === topic) }))
    .filter((group) => group.lessons.length)
}

export const sortByPosition = (rows) => [...rows].sort(byPosition)

// Đổi chỗ phần tử ở vị trí at với phần tử trước (step = -1) hoặc sau (step = 1).
export function move(list, at, step) {
  const next = [...list]
  ;[next[at], next[at + step]] = [next[at + step], next[at]]
  return next
}
