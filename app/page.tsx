import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import MainDashboard from '@/components/MainDashboard'

export default async function Home() {
  const supabase = createClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    redirect('/login')
  }

  // Verificar si el perfil necesita completarse
  const { data: profile } = await supabase
    .from('profiles')
    .select('name, location_name')
    .eq('id', user.id)
    .single()
    
  if (profile && (profile.name === 'Usuario Nuevo' || !profile.location_name)) {
    redirect('/setup')
  }

  return (
    <MainDashboard userId={user.id} />
  );
}

