import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { CATEGORIES } from '@/types/database'
import type { Expense } from '@/types/database'
import Link from 'next/link'
import { Plus } from 'lucide-react'
import DeleteExpenseButton from './DeleteExpenseButton'

const SPACE_ID = process.env.NEXT_PUBLIC_SPACE_ID!

function formatAmount(amount: number) {
  return new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB', maximumFractionDigits: 0 }).format(amount)
}

function formatDate(dateStr: string) {
  const date = new Date(dateStr)
  const today = new Date()
  const yesterday = new Date(today)
  yesterday.setDate(today.getDate() - 1)
  if (date.toDateString() === today.toDateString()) return 'Сегодня'
  if (date.toDateString() === yesterday.toDateString()) return 'Вчера'
  return date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' })
}

function getCategoryInfo(category: string) {
  return CATEGORIES.find(c => c.value === category) ?? { emoji: '📦', label: 'Другое' }
}

function groupByDate(expenses: Expense[]) {
  const groups: Record<string, Expense[]> = {}
  for (const exp of expenses) {
    if (!groups[exp.date]) groups[exp.date] = []
    groups[exp.date].push(exp)
  }
  return Object.entries(groups).sort(([a], [b]) => b.localeCompare(a))
}

export default async function FeedPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: expenses } = await supabase
    .from('expenses')
    .select('*')
    .eq('space_id', SPACE_ID)
    .order('date', { ascending: false })
    .order('created_at', { ascending: false })
    .limit(100)

  const allExpenses = (expenses ?? []) as unknown as Expense[]

  const thisMonth = new Date()
  const monthTotal = allExpenses
    .filter(e => {
      const d = new Date(e.date)
      return d.getMonth() === thisMonth.getMonth() && d.getFullYear() === thisMonth.getFullYear()
    })
    .reduce((sum, e) => sum + e.amount, 0)

  const grouped = groupByDate(allExpenses)

  return (
    <div className="px-4 pt-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Лента</h1>
          <p className="text-sm text-gray-500">
            В этом месяце: <span className="font-semibold text-emerald-600">{formatAmount(monthTotal)}</span>
          </p>
        </div>
        <Link
          href="/add"
          className="flex items-center gap-1.5 bg-emerald-500 text-white px-4 py-2 rounded-full text-sm font-medium shadow-sm active:bg-emerald-600"
        >
          <Plus size={16} />
          Добавить
        </Link>
      </div>

      {grouped.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <div className="text-4xl mb-3">🧾</div>
          <p className="font-medium">Пока пусто</p>
          <p className="text-sm mt-1">Добавьте первый расход</p>
        </div>
      ) : (
        <div className="space-y-4 pb-4">
          {grouped.map(([date, items]) => (
            <div key={date}>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2 px-1">
                {formatDate(date)}
              </p>
              <div className="bg-white rounded-2xl shadow-sm overflow-hidden divide-y divide-gray-50">
                {items.map(expense => {
                  const cat = getCategoryInfo(expense.category)
                  const isMe = expense.user_id === user.id
                  const who = isMe ? 'Я' : (expense.user_email?.split('@')[0] ?? 'Партнёр')
                  return (
                    <div key={expense.id} className="flex items-center gap-3 px-4 py-3">
                      {expense.receipt_url ? (
                        <a href={expense.receipt_url} target="_blank" rel="noreferrer" className="w-10 h-10 rounded-xl overflow-hidden flex-shrink-0">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={expense.receipt_url} alt="чек" className="w-full h-full object-cover" />
                        </a>
                      ) : (
                        <div className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center text-xl flex-shrink-0">
                          {cat.emoji}
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-gray-900 text-sm truncate">
                          {expense.description || cat.label}
                        </p>
                        <p className="text-xs text-gray-400">{cat.label} · {who}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-gray-900 text-sm">{formatAmount(expense.amount)}</span>
                        {isMe && <DeleteExpenseButton id={expense.id} />}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
