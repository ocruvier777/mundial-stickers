'use client'

import { ArrowLeftRight } from 'lucide-react'

export default function ExchangesTab() {
  return (
    <div className="bg-[#242442] p-8 rounded-2xl shadow-xl text-center animate-in fade-in slide-in-from-bottom-2 duration-300 h-full flex flex-col justify-center items-center">
      <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-wc-blue/20 text-wc-blue mb-6 shadow-inner border border-wc-blue/30">
        <ArrowLeftRight className="w-10 h-10" />
      </div>
      <h2 className="text-2xl font-black mb-4 text-white uppercase tracking-wide">Intercambios</h2>
      <p className="text-white/70 max-w-sm leading-relaxed font-medium">
        Próximamente podrás ver a las personas cerca de ti que tienen las estampas que buscas y a las que les sirven las que tienes repetidas.
      </p>
    </div>
  )
}
