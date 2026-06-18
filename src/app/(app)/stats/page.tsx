import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { CATEGORIES } from '@/types/database'

const SPACE_ID = process.env.NEXT_PUBLIC_SPACE_ID!

function formatAmount(amount: number) {
  return new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB', maximumFractionDigits: 0 }).format(amount)
}

export default async function StatsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const now = new Date()
  const firstDay = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0]
  const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString().split('T')[0]

  const { data: expenses } = await supabase
    .from('expenses')
    .select('*')
    .eq('space_id', SPACE_ID)
    .gte('date', firstDay)
    .lte('date', lastDay)

  const list = (expenses ?? []) as { amount: number; category: string; user_id: string; user_email: string | null }[]
  const total = list.reduce((s, e) => s + e.amount, 0)

  const byCategory = CATEGORIES.map(cat => ({
    ...cat,
    sum: list.filter(e => e.category === cat.value).reduce((s, e) => s + e.amount, 0),
  })).filter(c => c.sum > 0).sort((a, b) => b.sum - a.sum)

  const mySum = list.filter(e => e.user_id === user.id).reduce((s, e) => s + e.amount, 0)
  const partnerSum = total - mySum

  const monthName = now.toLocaleDateString('ru-RU', { month: 'long', year: 'numeric' })

  return (
    <div className="px-4 pt-6 space-y-4">
      <h1 className="text-xl font-bold text-gray-900">Статистика</h1>

      <div className="bg-emerald-500 text-white rounded-2xl p-5 shadow-sm">
        <p className="text-emerald-100 text-sm capitalize">{monthName}</p>
        <p className="text-4xl font-bold mt-1">{formatAmount(total)}</p>
        <p className="text-emerald-100 text-sm mt-1">{list.length} расходов</p>
      </div>

      {total > 0 && (
        <div className="bg-white rounded-2xl shadow-sm p-4">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">По участникам</p>
          {[
            { label: 'Я', sum: mySum },
            { label: 'Партнёр', sum: partnerSum },
          ].filter(p => p.sum > 0).map(p => (
            <div key={p.label} className="mb-3">
              <div className="flex justify-between text-sm mb-1">
                <span className="font-medium text-gray-900">{p.label}</span>
                <span className="font-semibold text-gray-700">{formatAmount(p.sum)}</span>
              </div>
              <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                <div className="h-full bg-emerald-400 rounded-full" style={{ width: `${(p.sum / total) * 100}%` }} />
              </div>
              <p className="text-xs text-gray-400 mt-0.5 text-right">{Math.round((p.sum / total) * 100)}%</p>
            </div>
          ))}
        </div>
      )}

      {byCategory.length > 0 ? (
        <div className="bg-white rounded-2xl shadow-sm p-4">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">По категориям</p>
          <div className="space-y-3">
            {byCategory.map(cat => (
              <div key={cat.value}>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-lg">{cat.emoji}</span>
                  <span className="flex-1 text-sm font-medium text-gray-900">{cat.label}</span>
                  <span className="text-sm font-semibold text-gray-700">{formatAmount(cat.sum)}</span>
                </div>
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-400 rounded-full" style={{ width: `${(cat.sum / total) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="text-center py-10 text-gray-400">
          <div className="text-4xl mb-2">📊</div>
          <p>Нет расходов в этом месяце</p>
        </div>
      )}
    </div>
  )
}
