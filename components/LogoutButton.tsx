'use client'

import { createClient } from '@/lib/supabase/client'
import { LogOut } from 'lucide-react'
import { useRouter } from 'next/navigation'

export default function LogoutButton() {
  const router = useRouter()
  const supabase = createClient()

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.refresh()
  }

  return (
    <button 
      onClick={handleLogout} 
      className="p-2 bg-white/10 text-white rounded-full hover:bg-white/20 transition-colors" 
      aria-label="Cerrar sesión"
      title="Cerrar sesión"
    >
      <LogOut className="w-4 h-4" />
    </button>
  )
}
