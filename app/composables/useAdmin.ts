/** Admin helpers: English labels for types and a toast for failed requests. */
export const TYPE_LABELS: Record<QuestionType, string> = {
  single: 'Single choice',
  multi: 'Several choices',
  blanks: 'Fill the blanks',
  number: 'Number',
  expression: 'Expression',
  two_part: 'Two-part',
  matching: 'Matching'
}

export const SUBJECT_LABELS: Record<Subject, string> = { maths: 'maths', thinking: 'critical-thinking', english: 'English' }

export interface AdminTopic { id: number, parentId: number | null, slug: string, name: Localized, gradeFrom: number, gradeTo: number, position: number, questions: number, published: number }

export function useAdminToast() {
  const toast = useToast()
  return {
    ok: (title: string) => toast.add({ title, color: 'success', icon: 'i-lucide-check' }),
    fail: (e: unknown) => {
      const err = e as { data?: { statusMessage?: string, message?: string } }
      toast.add({ title: 'Could not save', description: err?.data?.statusMessage || err?.data?.message || 'Something went wrong.', color: 'error', icon: 'i-lucide-circle-alert' })
    }
  }
}

/** Topics as select items: strands as group labels, topics under them. */
export function useTopicItems() {
  const { data, refresh } = useFetch<AdminTopic[]>('/api/admin/topics', { key: 'admin-topics', default: () => [] })
  const items = computed(() => {
    const strands = data.value.filter(t => t.parentId === null)
    return strands.flatMap(s => [
      { label: s.name.uz, value: -s.id, type: 'label' as const },
      ...data.value.filter(t => t.parentId === s.id).map(t => ({ label: t.name.uz, value: t.id }))
    ])
  })
  return { topics: data, items, refresh }
}
