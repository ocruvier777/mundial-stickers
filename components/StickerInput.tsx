'use client'

import { useState } from 'react'
import { Plus, Maximize2, Minimize2, Loader2, AlertCircle } from 'lucide-react'
import { parseStickerInput } from '@/lib/utils/stickers'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'

interface StickerInputProps {
  userId: string
  targetType: 'duplicate' | 'wanted'
  onSuccess: () => void
}

export default function StickerInput({ userId, targetType, onSuccess }: StickerInputProps) {
  const [inputVal, setInputVal] = useState('')
  const [isTextarea, setIsTextarea] = useState(false)
  const [quantity, setQuantity] = useState(1)
  
  const [previewItems, setPreviewItems] = useState<number[]>([])
  const [conflictItems, setConflictItems] = useState<number[]>([])
  const [showPreview, setShowPreview] = useState(false)
  const [processing, setProcessing] = useState(false)
  const [validating, setValidating] = useState(false)
  
  const supabase = createClient()
  
  const oppositeType = targetType === 'duplicate' ? 'wanted' : 'duplicate'
  
  const handlePreview = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!inputVal.trim()) return
    
    setValidating(true)
    const numbers = parseStickerInput(inputVal)
    
    if (numbers.length === 0) {
      toast.error('No se detectaron números válidos (1-999).')
      setValidating(false)
      return
    }
    
    // Check conflicts
    try {
      const { data: conflicts } = await supabase
        .from('stickers')
        .select('number')
        .eq('user_id', userId)
        .eq('type', oppositeType)
        .in('number', numbers)
        
      const conflictNums = conflicts?.map(c => c.number) || []
      
      setPreviewItems(numbers)
      setConflictItems(conflictNums)
      setShowPreview(true)
    } catch (err) {
      console.error(err)
      toast.error('Error al verificar conflictos')
    } finally {
      setValidating(false)
    }
  }
  
  const handleConfirm = async () => {
    setProcessing(true)
    
    try {
      if (conflictItems.length > 0) {
        await supabase
          .from('stickers')
          .delete()
          .eq('user_id', userId)
          .eq('type', oppositeType)
          .in('number', conflictItems)
      }
      
      if (targetType === 'duplicate') {
        const { data: existingData } = await supabase
          .from('stickers')
          .select('number, quantity')
          .eq('user_id', userId)
          .eq('type', 'duplicate')
          .in('number', previewItems)
          
        const existingMap = new Map(existingData?.map(s => [s.number, s.quantity]) || [])
        
        const upsertPayload = previewItems.map(num => {
          const existingQty = existingMap.get(num) || 0
          return {
            user_id: userId,
            number: num,
            type: 'duplicate',
            quantity: existingQty + quantity
          }
        })
        
        const { error } = await supabase
          .from('stickers')
          .upsert(upsertPayload, { onConflict: 'user_id,number,type' })
          
        if (error) throw error
        
      } else {
        const upsertPayload = previewItems.map(num => ({
          user_id: userId,
          number: num,
          type: 'wanted',
          quantity: 1
        }))
        
        const { error } = await supabase
          .from('stickers')
          .upsert(upsertPayload, { onConflict: 'user_id,number,type' })
          
        if (error) throw error
      }
      
      if (conflictItems.length > 0) {
        toast.success(`Agregadas y removidas ${conflictItems.length} de tus ${oppositeType === 'wanted' ? 'buscadas' : 'repetidas'}.`)
      } else {
        toast.success(`${previewItems.length} estampa(s) agregada(s)`)
      }
      
      setInputVal('')
      setQuantity(1)
      setShowPreview(false)
      setPreviewItems([])
      setConflictItems([])
      onSuccess()
      
    } catch (err: any) {
      console.error(err)
      toast.error(err.message || 'Error al agregar estampas')
    } finally {
      setProcessing(false)
    }
  }
  
  const targetLabel = targetType === 'duplicate' ? 'Repetidas' : 'Buscadas'
  const oppositeLabel = targetType === 'duplicate' ? 'Buscadas' : 'Repetidas'
  const badgeColor = targetType === 'duplicate' ? 'border-wc-lime text-wc-dark bg-white' : 'border-wc-red text-wc-dark bg-white'
  
  return (
    <div className="bg-[#242442] p-4 rounded-2xl shadow-xl transition-all">
      <div className="flex justify-between items-center mb-4">
        <h2 className="font-extrabold text-lg text-white">Agregar a {targetLabel}</h2>
        <button
          type="button"
          onClick={() => setIsTextarea(!isTextarea)}
          className="text-xs flex items-center gap-1.5 text-white/70 hover:text-white transition-colors bg-white/10 px-2.5 py-1.5 rounded-lg font-semibold"
        >
          {isTextarea ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          {isTextarea ? 'Modo Simple' : 'Pegar lista'}
        </button>
      </div>

      {!showPreview ? (
        <form onSubmit={handlePreview} className="space-y-3">
          <div className="flex gap-2 items-start">
            <div className="flex-1 relative">
              {isTextarea ? (
                <textarea
                  value={inputVal}
                  onChange={(e) => setInputVal(e.target.value)}
                  placeholder="Pega tu lista aquí...&#10;Ej: 1, 5, 23&#10;45-50; 102&#10;200-215"
                  className="w-full px-4 py-3 rounded-xl border-2 border-transparent focus:border-wc-lime outline-none bg-white text-wc-dark min-h-[120px] resize-y transition-all text-sm leading-relaxed font-bold placeholder:text-gray-400 placeholder:font-normal"
                />
              ) : (
                <input
                  type="text"
                  value={inputVal}
                  onChange={(e) => setInputVal(e.target.value)}
                  placeholder="Ej: 142, 145, 200-210"
                  className="w-full px-4 py-3 rounded-xl border-2 border-transparent focus:border-wc-lime outline-none bg-white text-wc-dark transition-all font-bold placeholder:text-gray-400 placeholder:font-normal"
                />
              )}
            </div>
            
            {targetType === 'duplicate' && (
              <div className="w-16 sm:w-20 shrink-0">
                <select
                  value={quantity}
                  onChange={(e) => setQuantity(parseInt(e.target.value))}
                  className="w-full px-2 py-3 rounded-xl border-2 border-transparent focus:border-wc-lime outline-none bg-white text-wc-dark appearance-none text-center font-black"
                >
                  {[1,2,3,4,5,6,7,8,9,10].map(n => (
                    <option key={n} value={n}>×{n}</option>
                  ))}
                </select>
              </div>
            )}
          </div>
          
          <button
            type="submit"
            disabled={validating || !inputVal.trim()}
            className="w-full bg-wc-lime text-wc-dark font-extrabold py-3.5 rounded-xl hover:bg-[#bce624] transition-colors disabled:opacity-50 flex items-center justify-center gap-2 shadow-lg"
          >
            {validating ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Verificar y Previsualizar'}
          </button>
        </form>
      ) : (
        <div className="space-y-4 animate-in fade-in zoom-in-95 duration-200">
          <div className="bg-white/5 p-4 rounded-xl border border-white/10">
            <h3 className="text-sm font-bold mb-3 flex items-center justify-between text-white">
              <span>Se agregarán {previewItems.length} estampa(s):</span>
              <button 
                onClick={() => setShowPreview(false)}
                className="text-xs text-wc-lime hover:underline"
              >
                Editar
              </button>
            </h3>
            
            <div className="flex flex-wrap gap-2 max-h-[150px] overflow-y-auto pr-1">
              {previewItems.map(num => (
                <div 
                  key={num} 
                  className={`w-10 h-12 flex flex-col items-center justify-center rounded-md bg-white text-wc-dark border-4 ${conflictItems.includes(num) ? 'border-orange-500 bg-orange-100' : badgeColor} shadow-md relative`}
                >
                  <span className="font-black text-sm tracking-tighter leading-none">{num}</span>
                  {targetType === 'duplicate' && quantity > 1 && !conflictItems.includes(num) && (
                    <span className="absolute -bottom-2 -right-2 bg-wc-dark text-wc-lime text-[10px] font-black px-1 rounded-full border border-wc-lime">×{quantity}</span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {conflictItems.length > 0 && (
            <div className="bg-orange-500/20 border border-orange-500 p-3 rounded-xl flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-orange-400 shrink-0 mt-0.5" />
              <div className="text-sm text-orange-100">
                <p className="font-bold mb-0.5">¡Conflicto detectado!</p>
                <p>
                  Tienes {conflictItems.length} estampa(s) en tu lista de <strong>{oppositeLabel}</strong>. 
                  Si continúas, se moverán a <strong>{targetLabel}</strong> automáticamente.
                </p>
              </div>
            </div>
          )}

          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={() => setShowPreview(false)}
              disabled={processing}
              className="flex-1 py-3.5 px-4 rounded-xl border-2 border-white/20 text-white font-bold hover:bg-white/10 transition-colors disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              onClick={handleConfirm}
              disabled={processing}
              className="flex-[2] bg-wc-lime text-wc-dark font-extrabold py-3.5 px-4 rounded-xl hover:bg-[#bce624] transition-colors disabled:opacity-50 flex items-center justify-center gap-2 shadow-lg"
            >
              {processing ? <Loader2 className="w-5 h-5 animate-spin" /> : <Plus className="w-5 h-5" />}
              {conflictItems.length > 0 ? 'Confirmar y Mover' : `Agregar ${previewItems.length}`}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
