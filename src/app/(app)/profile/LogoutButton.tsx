'use client'

import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { LogOut } from 'lucide-react'

export default function LogoutButton() {
  const router = useRouter()

  async function handleLogout() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/login')
  }

  return (
    <button
      onClick={handleLogout}
      className="w-full flex items-center justify-center gap-2 py-3 bg-white rounded-2xl shadow-sm text-red-500 font-medium hover:bg-red-50 transition-colors"
    >
      <LogOut size={18} />
      Выйти
    </button>
  )
}
