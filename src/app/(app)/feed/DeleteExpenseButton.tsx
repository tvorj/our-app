'use client'

import { createClient } from '@/lib/supabase/client'
import { Trash2 } from 'lucide-react'
import { useRouter } from 'next/navigation'

export default function DeleteExpenseButton({ id }: { id: string }) {
  const router = useRouter()

  async function handleDelete() {
    if (!confirm('Удалить этот расход?')) return
    const supabase = createClient()
    await supabase.from('expenses').delete().eq('id', id)
    router.refresh()
  }

  return (
    <button
      onClick={handleDelete}
      className="p-1.5 text-gray-300 hover:text-red-400 active:text-red-500 transition-colors"
      aria-label="Удалить"
    >
      <Trash2 size={15} />
    </button>
  )
}
