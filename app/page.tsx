'use client'

import { useQuery } from '@tanstack/react-query'
import { getTopCryptos } from '@/lib/coingecko'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { useState, useMemo } from 'react'
import PriceChart from '@/components/PriceChart'

export default function Home() {
  const [search, setSearch] = useState('')
  const [selectedCrypto, setSelectedCrypto] = useState<string | null>(null)

  const { data: cryptos, isLoading, error } = useQuery({
  queryKey: ['cryptos'],
  queryFn: getTopCryptos,
  refetchInterval: 60000,
  staleTime: 55000,
  retry: 3,
  retryDelay: 10000,
})

  if (error) {
  return (
    <main className="min-h-screen p-8 bg-slate-900">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-4xl font-bold text-white mb-2">Crypto Tracker</h1>
        <div className="bg-red-900/20 border border-red-500 rounded-lg p-6 mt-8">
          <p className="text-red-400 font-semibold mb-2">Failed to load cryptocurrency data</p>
          <p className="text-gray-400 text-sm">
            This might be due to rate limiting. Please wait a moment and refresh the page.
          </p>
          <button
            onClick={() => window.location.reload()}
            className="mt-4 px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-md transition-colors"
          >
            Refresh Page
          </button>
        </div>
      </div>
    </main>
    )
  }

  const filtered = useMemo(() => {
    if (!cryptos) return []
    if (!search) return cryptos

    return cryptos.filter(c =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.symbol.toLowerCase().includes(search.toLowerCase())
    )
  }, [cryptos, search])

  if (isLoading) {
    return (
      <main className="min-h-screen p-8 bg-slate-900">
        <div className="max-w-2xl mx-auto">
          <h1 className="text-4xl font-bold text-white mb-2">Crypto Tracker</h1>
          <p className="text-gray-400 mb-6">Track cryptocurrency prices in real-time</p>
          <Skeleton className="h-10 w-full mb-6 bg-slate-700" />
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <Skeleton key={i} className="h-20 w-full rounded-lg bg-slate-700" />
            ))}
          </div>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen p-8 bg-slate-900">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-4xl font-bold text-white mb-2">Crypto Tracker</h1>
        <p className="text-gray-400 mb-6">Track cryptocurrency prices in real-time</p>

        {/* Búsqueda */}
        <Input
          type="text"
          placeholder="Search by name or symbol..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="mb-6 bg-slate-800 border-slate-700 text-white placeholder-gray-500"
        />

        {/* Lista de criptos */}
        <div className="space-y-3">
          {filtered.length === 0 && !isLoading ? (
            <p className="text-gray-500 text-center py-8">No results found</p>
          ) : (
            filtered.map(crypto => (
              <Card
  key={crypto.id}
  className={`bg-slate-800 border-slate-700 cursor-pointer hover:border-slate-500 transition-colors ${
    selectedCrypto === crypto.id ? 'border-slate-500' : ''
  }`}
  onClick={() => setSelectedCrypto(selectedCrypto === crypto.id ? null : crypto.id)}
>
  <div className="flex items-center justify-between p-4">
    <div className="flex items-center gap-4">
      <img src={crypto.image} alt={crypto.name} className="w-10 h-10" />
      <div>
        <div className="flex items-center gap-2">
          <h2 className="text-white font-bold">{crypto.name}</h2>
          <Badge variant="secondary" className="bg-slate-700 text-gray-300">
            {crypto.symbol.toUpperCase()}
          </Badge>
        </div>
        <p className="text-gray-500 text-sm">
          Market Cap: ${(crypto.market_cap / 1e9).toFixed(2)}B
        </p>
      </div>
    </div>

    <div className="text-right">
      <p className="text-white font-bold text-lg">
        ${crypto.current_price.toLocaleString()}
      </p>
      <p className={`text-sm font-medium ${crypto.price_change_percentage_24h >= 0 ? 'text-green-400' : 'text-red-400'}`}>
        {crypto.price_change_percentage_24h >= 0 ? '▲' : '▼'} {Math.abs(crypto.price_change_percentage_24h).toFixed(2)}%
      </p>
    </div>
  </div>

  {selectedCrypto === crypto.id && (
    <div className="px-4 pb-4">
      <PriceChart cryptoId={crypto.id} cryptoName={crypto.name} />
    </div>
  )}
</Card>
            ))
          )}
        </div>

        <p className="text-gray-600 text-xs text-center mt-6">
          Prices update every 30 seconds • Data from CoinGecko
        </p>
      </div>
    </main>
  )
}