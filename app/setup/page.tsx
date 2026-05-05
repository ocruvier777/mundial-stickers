'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { Trophy, MapPin, Loader2 } from 'lucide-react'

export default function Setup() {
  const [name, setName] = useState('')
  const [whatsapp, setWhatsapp] = useState('')
  const [locationName, setLocationName] = useState('')
  const [lat, setLat] = useState<number | null>(null)
  const [lng, setLng] = useState<number | null>(null)
  const [loadingLoc, setLoadingLoc] = useState(false)
  const [loadingSubmit, setLoadingSubmit] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    // Pre-fill whatsapp from user metadata if available
    const fetchUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (user?.phone) {
        setWhatsapp(user.phone)
      }
    }
    fetchUser()
  }, [])

  const handleGetLocation = () => {
    setLoadingLoc(true)
    setErrorMsg('')
    
    if (!navigator.geolocation) {
      setErrorMsg('Tu navegador no soporta geolocalización.')
      setLoadingLoc(false)
      return
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords
        setLat(latitude)
        setLng(longitude)
        
        try {
          const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`)
          const data = await res.json()
          
          const city = data.address.city || data.address.town || data.address.village || ''
          const state = data.address.state || ''
          
          if (city && state) {
            setLocationName(`${city}, ${state}`)
          } else {
            setLocationName(data.display_name.split(',').slice(0, 2).join(','))
          }
        } catch (err) {
          setLocationName('Ubicación obtenida (sin nombre)')
        } finally {
          setLoadingLoc(false)
        }
      },
      (error) => {
        setErrorMsg('No pudimos obtener tu ubicación. Por favor permite el acceso.')
        setLoadingLoc(false)
      }
    )
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg('')
    setLoadingSubmit(true)

    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('No hay sesión activa')

      const { error } = await supabase
        .from('profiles')
        .update({
          name,
          whatsapp,
          lat,
          lng,
          location_name: locationName
        })
        .eq('id', user.id)

      if (error) throw error

      router.push('/')
      router.refresh()
    } catch (err: any) {
      setErrorMsg(err.message || 'Ocurrió un error al guardar tu perfil')
      setLoadingSubmit(false)
    }
  }

  return (
    <div className="flex flex-col items-center justify-center flex-1 w-full max-w-md mx-auto px-4 py-8">
      <div className="w-full bg-[#242442] rounded-3xl p-8 shadow-2xl border border-white/5">
        <div className="flex justify-center mb-6">
          <div className="w-16 h-16 bg-wc-lime rounded-full flex items-center justify-center shadow-[0_0_20px_rgba(210,255,40,0.4)]">
            <Trophy className="w-8 h-8 text-wc-dark" />
          </div>
        </div>
        
        <h2 className="text-3xl font-black text-center mb-2 text-white uppercase italic tracking-tight">Completar Perfil</h2>
        <p className="text-center text-white/60 mb-8 font-medium">
          Necesitamos un par de datos para poder mostrarte intercambios cerca de ti.
        </p>

        {errorMsg && (
          <div className="bg-wc-red/20 text-wc-red text-sm p-3 rounded-xl mb-6 border border-wc-red/30 font-bold">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-bold text-white/80 mb-1.5 uppercase tracking-wider text-[11px]">Tu Nombre o Apodo</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ej. Juan Pérez"
              className="w-full px-4 py-3.5 rounded-xl border-2 border-transparent bg-white text-wc-dark focus:border-wc-lime focus:ring-0 outline-none transition-all font-bold placeholder:text-gray-400 placeholder:font-normal"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-white/80 mb-1.5 uppercase tracking-wider text-[11px]">WhatsApp (para contactarte)</label>
            <input
              type="tel"
              required
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
              placeholder="+52 55 1234 5678"
              className="w-full px-4 py-3.5 rounded-xl border-2 border-transparent bg-white text-wc-dark focus:border-wc-lime focus:ring-0 outline-none transition-all font-bold placeholder:text-gray-400 placeholder:font-normal"
            />
          </div>

          <div className="pt-2">
            <label className="block text-sm font-bold text-white/80 mb-1.5 uppercase tracking-wider text-[11px]">Tu Ubicación</label>
            
            {locationName ? (
              <div className="flex items-center gap-3 p-4 rounded-xl bg-wc-lime/10 border border-wc-lime/30 text-wc-lime">
                <MapPin className="w-5 h-5 shrink-0" />
                <span className="text-sm font-bold">{locationName}</span>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleGetLocation}
                disabled={loadingLoc}
                className="w-full flex items-center justify-center gap-2 px-4 py-3.5 rounded-xl border-2 border-dashed border-wc-blue text-wc-blue font-bold hover:bg-wc-blue/10 transition-colors"
              >
                {loadingLoc ? <Loader2 className="w-5 h-5 animate-spin" /> : <MapPin className="w-5 h-5" />}
                {loadingLoc ? 'Obteniendo...' : 'Obtener mi ubicación actual'}
              </button>
            )}
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
              Se usa para mostrarte a personas cerca de ti. No compartiremos tu ubicación exacta.
            </p>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={loadingSubmit || !name || !whatsapp || !locationName}
              className="w-full bg-green-600 text-white font-bold py-3.5 rounded-xl hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-sm"
            >
              {loadingSubmit ? <Loader2 className="w-5 h-5 animate-spin" /> : null}
              Entrar al App
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
