'use client'

import { useState } from 'react'
import { PlusSquare, Search, ArrowLeftRight } from 'lucide-react'
import DuplicatesTab from './DuplicatesTab'
import WantedTab from './WantedTab'
import ExchangesTab from './ExchangesTab'

type TabType = 'duplicates' | 'wanted' | 'exchanges'

export default function MainDashboard({ userId }: { userId: string }) {
  const [activeTab, setActiveTab] = useState<TabType>('duplicates')

  return (
    <div className="flex-1 flex flex-col h-full relative">
      <div className="flex-1 pb-4">
        {activeTab === 'duplicates' && <DuplicatesTab userId={userId} />}
        {activeTab === 'wanted' && <WantedTab userId={userId} />}
        {activeTab === 'exchanges' && <ExchangesTab />}
      </div>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-wc-dark border-t border-white/10 px-2 py-2 shadow-[0_-4px_20px_rgba(0,0,0,0.5)] z-40 pb-safe">
        <div className="max-w-md mx-auto flex justify-around items-center">
          <button
            onClick={() => setActiveTab('duplicates')}
            className={`flex flex-col items-center justify-center w-full gap-1 p-2 transition-colors ${activeTab === 'duplicates' ? 'text-wc-lime' : 'text-white/50 hover:text-white'}`}
          >
            <PlusSquare className="w-6 h-6" />
            <span className="text-[10px] font-black uppercase tracking-wider">Repetidas</span>
          </button>
          
          <button
            onClick={() => setActiveTab('wanted')}
            className={`flex flex-col items-center justify-center w-full gap-1 p-2 transition-colors ${activeTab === 'wanted' ? 'text-wc-red' : 'text-white/50 hover:text-white'}`}
          >
            <Search className="w-6 h-6" />
            <span className="text-[10px] font-black uppercase tracking-wider">Busco</span>
          </button>
          
          <button
            onClick={() => setActiveTab('exchanges')}
            className={`flex flex-col items-center justify-center w-full gap-1 p-2 transition-colors ${activeTab === 'exchanges' ? 'text-wc-blue' : 'text-white/50 hover:text-white'}`}
          >
            <ArrowLeftRight className="w-6 h-6" />
            <span className="text-[10px] font-black uppercase tracking-wider">Intercambios</span>
          </button>
        </div>
      </nav>
    </div>
  )
}
