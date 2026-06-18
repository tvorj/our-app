import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import LogoutButton from './LogoutButton'

const SPACE_ID = process.env.NEXT_PUBLIC_SPACE_ID!

export default async function ProfilePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  return (
    <div className="px-4 pt-6 space-y-4">
      <h1 className="text-xl font-bold text-gray-900">Профиль</h1>

      <div className="bg-white rounded-2xl shadow-sm p-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center text-2xl font-bold text-emerald-600">
            {(user.email ?? '?')[0].toUpperCase()}
          </div>
          <div>
            <p className="font-semibold text-gray-900">{user.email}</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm p-4">
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">ID пространства</p>
        <p className="font-mono text-xs text-gray-500 break-all">{SPACE_ID}</p>
        <p className="text-xs text-gray-400 mt-2">Оба устройства используют один и тот же NEXT_PUBLIC_SPACE_ID в .env.local</p>
      </div>

      <LogoutButton />
    </div>
  )
}
