'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { X, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import StickerInput from './StickerInput'

type Sticker = {
  id: string
  number: number
}

export default function WantedTab({ userId }: { userId: string }) {
  const [stickers, setStickers] = useState<Sticker[]>([])
  const [loading, setLoading] = useState(true)
  
  const supabase = createClient()

  useEffect(() => {
    fetchStickers()
  }, [])

  const fetchStickers = async () => {
    const { data, error } = await supabase
      .from('stickers')
      .select('id, number')
      .eq('user_id', userId)
      .eq('type', 'wanted')
      .order('number', { ascending: true })
      
    if (error) {
      toast.error('Error al cargar estampas')
    } else {
      setStickers(data || [])
    }
    setLoading(false)
  }

  const handleDelete = async (number: number) => {
    const { error } = await supabase
      .from('stickers')
      .delete()
      .eq('user_id', userId)
      .eq('type', 'wanted')
      .eq('number', number)
      
    if (error) {
      toast.error('Error al eliminar')
    } else {
      toast.success(`Estampa ${number} eliminada`)
      setStickers(prev => prev.filter(s => s.number !== number))
    }
  }

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
      
      <StickerInput userId={userId} targetType="wanted" onSuccess={fetchStickers} />

      <div className="bg-[#242442] p-4 sm:p-6 rounded-2xl shadow-xl">
        <div className="flex justify-between items-end mb-6">
          <h2 className="font-extrabold text-xl text-white">Las que busco</h2>
          <div className="text-sm font-bold text-wc-red bg-wc-red/10 px-3 py-1 rounded-full border border-wc-red/20">
            {stickers.length} estampas
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center p-8">
            <Loader2 className="w-8 h-8 animate-spin text-wc-red" />
          </div>
        ) : stickers.length === 0 ? (
          <div className="text-center p-8 text-white/50 bg-white/5 rounded-xl border border-dashed border-white/10 font-medium">
            Aún no has agregado estampas que busques.
          </div>
        ) : (
          <div className="grid grid-cols-4 sm:grid-cols-5 gap-3 sm:gap-4">
            {stickers.map(sticker => (
              <div 
                key={sticker.id}
                className="relative group aspect-[3/4] rounded-lg bg-white border-4 border-wc-red shadow-lg flex flex-col items-center justify-center overflow-hidden cursor-default transition-transform hover:scale-105"
              >
                <span className="text-2xl sm:text-3xl font-black text-wc-dark tracking-tighter leading-none">
                  {sticker.number}
                </span>
                
                <button
                  onClick={() => handleDelete(sticker.number)}
                  className="absolute top-1 right-1 bg-wc-red text-white p-0.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity z-20 hover:scale-110 shadow-md"
                  aria-label="Eliminar"
                  title="Eliminar estampa"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
