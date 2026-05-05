import { createClient } from '@/lib/supabase/server'
import { Trophy } from 'lucide-react'
import LogoutButton from './LogoutButton'
import Link from 'next/link'

export default async function Header() {
  const supabase = createClient()
  
  const {
    data: { user },
  } = await supabase.auth.getUser()

  let profileName = null

  if (user) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('name')
      .eq('id', user.id)
      .single()
    
    if (profile && profile.name !== 'Usuario Nuevo') {
      profileName = profile.name
    }
  }

  return (
    <header className="w-full bg-wc-blue text-white p-4 shadow-xl sticky top-0 z-50">
      <div className="max-w-md mx-auto flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 hover:opacity-90 transition-opacity">
          <Trophy className="w-6 h-6 text-wc-lime" />
          <h1 className="font-black text-xl tracking-tight uppercase italic">WeAre26</h1>
        </Link>
        
        {user && (
          <div className="flex items-center gap-3">
            {profileName && <span className="font-bold text-sm truncate max-w-[120px]">{profileName}</span>}
            <LogoutButton />
          </div>
        )}
      </div>
    </header>
  )
}
