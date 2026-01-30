'use client'

import { useEffect, useState } from 'react'
import { getTopCryptos, type Crypto } from '@/lib/coingecko'

export default function Home() {
  const [cryptos, setCryptos] = useState<Crypto[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getTopCryptos()
      .then(data => {
        setCryptos(data)
        setLoading(false)
      })
      .catch(error => {
        console.error('Error:', error)
        setLoading(false)
      })
  }, [])

  if (loading) {
    return (
      <main className="min-h-screen p-8 bg-slate-900">
        <h1 className="text-4xl font-bold text-white">Crypto Tracker</h1>
        <p className="mt-4 text-gray-400">Loading...</p>
      </main>
    )
  }

  return (
    <main className="min-h-screen p-8 bg-slate-900">
      <h1 className="text-4xl font-bold text-white mb-8">Crypto Tracker</h1>
      
      <div className="space-y-4">
        {cryptos.slice(0, 10).map(crypto => (
          <div 
            key={crypto.id} 
            className="bg-slate-800 p-4 rounded-lg flex items-center justify-between"
          >
            <div className="flex items-center gap-4">
              <img src={crypto.image} alt={crypto.name} className="w-10 h-10" />
              <div>
                <h2 className="text-white font-bold">{crypto.name}</h2>
                <p className="text-gray-400 text-sm">{crypto.symbol.toUpperCase()}</p>
              </div>
            </div>
            
            <div className="text-right">
              <p className="text-white font-bold">
                ${crypto.current_price.toLocaleString()}
              </p>
              <p className={crypto.price_change_percentage_24h >= 0 ? 'text-green-500' : 'text-red-500'}>
                {crypto.price_change_percentage_24h.toFixed(2)}%
              </p>
            </div>
          </div>
        ))}
      </div>
    </main>
  )
}