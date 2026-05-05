'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { Trophy, ArrowRight, Loader2 } from 'lucide-react'

export default function Login() {
  const [phone, setPhone] = useState('')
  const [otp, setOtp] = useState('')
  const [step, setStep] = useState<'PHONE' | 'OTP'>('PHONE')
  const [loading, setLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  
  const router = useRouter()
  const supabase = createClient()

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setErrorMsg('')
    
    let formattedPhone = phone.trim()
    if (!formattedPhone.startsWith('+')) {
      formattedPhone = '+52' + formattedPhone
    }

    const { error } = await supabase.auth.signInWithOtp({
      phone: formattedPhone,
    })

    if (error) {
      setErrorMsg(error.message)
    } else {
      setStep('OTP')
    }
    setLoading(false)
  }

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setErrorMsg('')

    let formattedPhone = phone.trim()
    if (!formattedPhone.startsWith('+')) {
      formattedPhone = '+52' + formattedPhone
    }

    const { data, error } = await supabase.auth.verifyOtp({
      phone: formattedPhone,
      token: otp,
      type: 'sms'
    })

    if (error) {
      setErrorMsg('Código incorrecto o expirado.')
      setLoading(false)
    } else {
      router.push('/')
      router.refresh()
    }
  }

  return (
    <div className="flex flex-col items-center justify-center flex-1 w-full max-w-md mx-auto px-4 py-8">
      <div className="w-full bg-[#242442] rounded-3xl p-8 shadow-2xl border border-white/5">
        <div className="flex justify-center mb-8">
          <div className="w-20 h-20 bg-wc-lime rounded-full flex items-center justify-center shadow-[0_0_30px_rgba(210,255,40,0.5)]">
            <Trophy className="w-10 h-10 text-wc-dark" />
          </div>
        </div>
        
        <h2 className="text-3xl font-black text-center mb-3 text-white uppercase italic tracking-tight">Mundial Stickers</h2>
        <p className="text-center text-white/60 mb-8 font-medium">
          {step === 'PHONE' 
            ? 'Ingresa tu número de teléfono para comenzar a intercambiar.' 
            : 'Ingresa el código de 6 dígitos que enviamos por SMS.'}
        </p>

        {errorMsg && (
          <div className="bg-wc-red/20 text-wc-red text-sm p-3 rounded-xl mb-6 text-center border border-wc-red/30 font-bold">
            {errorMsg}
          </div>
        )}

        {step === 'PHONE' ? (
          <form onSubmit={handleSendOtp} className="space-y-4">
            <div>
              <label className="block text-sm font-bold text-white/80 mb-1.5 uppercase tracking-wider text-[11px]">Teléfono (México)</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-wc-dark font-black">+52</span>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="55 1234 5678"
                  className="w-full pl-12 pr-4 py-3.5 rounded-xl border-2 border-transparent bg-white text-wc-dark focus:border-wc-lime focus:ring-0 outline-none transition-all font-bold placeholder:text-gray-400 placeholder:font-normal"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={loading || !phone}
              className="w-full bg-wc-lime text-wc-dark font-black py-4 rounded-xl hover:bg-[#bce624] transition-colors disabled:opacity-50 flex items-center justify-center gap-2 text-lg shadow-[0_0_15px_rgba(210,255,40,0.3)] disabled:shadow-none uppercase tracking-wide"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Enviar Código SMS'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <div>
              <label className="block text-sm font-bold text-white/80 mb-1.5 uppercase tracking-wider text-[11px]">Código SMS</label>
              <input
                type="text"
                required
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                placeholder="123456"
                className="w-full px-4 py-3.5 rounded-xl border-2 border-transparent bg-white text-wc-dark text-center tracking-[0.5em] text-xl focus:border-wc-lime outline-none font-black"
              />
            </div>
            <button
              type="submit"
              disabled={loading || otp.length < 6}
              className="w-full bg-wc-lime text-wc-dark font-black py-4 rounded-xl hover:bg-[#bce624] transition-colors disabled:opacity-50 flex items-center justify-center gap-2 text-lg shadow-[0_0_15px_rgba(210,255,40,0.3)] disabled:shadow-none uppercase tracking-wide"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Verificar y Entrar'}
              {!loading && <ArrowRight className="w-5 h-5" />}
            </button>
            <button
              type="button"
              onClick={() => setStep('PHONE')}
              className="w-full py-2 text-sm text-white/50 hover:text-white transition-colors font-medium"
            >
              Cambiar número de teléfono
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
