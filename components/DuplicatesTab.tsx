'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { X, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import StickerInput from './StickerInput'

type Sticker = {
  id: string
  number: number
  quantity: number
}

export default function DuplicatesTab({ userId }: { userId: string }) {
  const [stickers, setStickers] = useState<Sticker[]>([])
  const [loading, setLoading] = useState(true)
  
  const supabase = createClient()

  useEffect(() => {
    fetchStickers()
  }, [])

  const fetchStickers = async () => {
    const { data, error } = await supabase
      .from('stickers')
      .select('id, number, quantity')
      .eq('user_id', userId)
      .eq('type', 'duplicate')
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
      .eq('type', 'duplicate')
      .eq('number', number)
      
    if (error) {
      toast.error('Error al eliminar')
    } else {
      toast.success(`Estampa ${number} eliminada`)
      setStickers(prev => prev.filter(s => s.number !== number))
    }
  }

  const total = stickers.reduce((acc, curr) => acc + curr.quantity, 0)
  const uniqueCount = stickers.length

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
      
      <StickerInput userId={userId} targetType="duplicate" onSuccess={fetchStickers} />

      <div className="bg-[#242442] p-4 sm:p-6 rounded-2xl shadow-xl">
        <div className="flex justify-between items-end mb-6">
          <h2 className="font-extrabold text-xl text-white">Mis Repetidas</h2>
          <div className="text-sm font-bold text-wc-lime bg-wc-lime/10 px-3 py-1 rounded-full border border-wc-lime/20">
            {total} total ({uniqueCount} únicas)
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center p-8">
            <Loader2 className="w-8 h-8 animate-spin text-wc-lime" />
          </div>
        ) : stickers.length === 0 ? (
          <div className="text-center p-8 text-white/50 bg-white/5 rounded-xl border border-dashed border-white/10 font-medium">
            Aún no tienes estampas repetidas.
          </div>
        ) : (
          <div className="grid grid-cols-4 sm:grid-cols-5 gap-3 sm:gap-4">
            {stickers.map(sticker => (
              <div 
                key={sticker.id}
                className="relative group aspect-[3/4] rounded-lg bg-white border-4 border-wc-lime shadow-lg flex flex-col items-center justify-center overflow-hidden cursor-default transition-transform hover:scale-105"
              >
                <span className="text-2xl sm:text-3xl font-black text-wc-dark tracking-tighter leading-none">
                  {sticker.number}
                </span>
                {sticker.quantity > 1 && (
                  <span className="absolute bottom-1 right-1 text-xs font-black text-wc-dark bg-wc-lime px-1.5 py-0.5 rounded-md leading-none border border-wc-dark/10">
                    ×{sticker.quantity}
                  </span>
                )}
                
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
