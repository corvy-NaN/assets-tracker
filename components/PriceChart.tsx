'use client'

import { useQuery } from '@tanstack/react-query'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { getCryptoHistory, type HistoricalData } from '@/lib/coingecko'
import { Skeleton } from '@/components/ui/skeleton'
import { useState } from 'react'

// Opciones de timeframe
const TIMEFRAMES = [
  { label: '1D', days: 1 },
  { label: '7D', days: 7 },
  { label: '30D', days: 30 },
  { label: '1Y', days: 365 },
]

interface PriceChartProps {
  cryptoId: string
  cryptoName: string
}

// Formatea fecha en el eje X según timeframe
function formatXAxis(timestamp: number, days: number) {
  const date = new Date(timestamp)
  if (days <= 1) return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  if (days <= 30) return date.toLocaleDateString([], { month: 'short', day: 'numeric' })
  return date.toLocaleDateString([], { month: 'short' })
}

// Tooltip custom para mostrar precio al hovear
function CustomTooltip({ active, payload, label }: any) {
  if (active && payload && payload.length) {
    return (
      <div className="bg-slate-800 border border-slate-600 rounded-lg p-3 shadow-lg">
        <p className="text-gray-400 text-xs">
          {new Date(label).toLocaleDateString([], {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          })}
        </p>
        <p className="text-white font-bold">
          ${payload[0].value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </p>
      </div>
    )
  }
  return null
}

export default function PriceChart({ cryptoId, cryptoName }: PriceChartProps) {
  const [selectedDays, setSelectedDays] = useState(7)

  const { data: history, isLoading } = useQuery<HistoricalData[]>({
  queryKey: ['crypto-history', cryptoId, selectedDays],
  queryFn: () => getCryptoHistory(cryptoId, selectedDays),
  staleTime: 600000,    // Datos actualizados mas lentamente (limitacion de Coingecko)
  retry: 3,
  retryDelay: 10000,
})

  // Calculamos si el precio subió o bajó en ese timeframe
  const priceChange = history && history.length >= 2
    ? history[history.length - 1].price - history[0].price
    : 0
  const isPositive = priceChange >= 0
  const lineColor = isPositive ? '#4ade80' : '#f87171' // verde o rojo

  return (
    <div className="mt-4">
      {/* Selector de timeframe */}
      <div className="flex gap-2 mb-4">
        {TIMEFRAMES.map(tf => (
          <button
            key={tf.days}
            onClick={() => setSelectedDays(tf.days)}
            className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
              selectedDays === tf.days
                ? 'bg-slate-600 text-white'
                : 'text-gray-400 hover:text-white hover:bg-slate-700'
            }`}
          >
            {tf.label}
          </button>
        ))}
      </div>

      {/* Loading state */}
      {isLoading ? (
        <Skeleton className="h-64 w-full bg-slate-700 rounded-lg" />
      ) : (
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={history}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis
                dataKey="timestamp"
                tickFormatter={(val) => formatXAxis(val, selectedDays)}
                stroke="#64748b"
                tick={{ fontSize: 11 }}
                interval="preserveStartEnd"
              />
              <YAxis
                stroke="#64748b"
                tick={{ fontSize: 11 }}
                tickFormatter={(val) => `$${val.toLocaleString()}`}
                domain={['dataMin - dataMin * 0.01', 'dataMax + dataMax * 0.01']}
              />
              <Tooltip content={<CustomTooltip />} />
              <Line
                type="monotone"
                dataKey="price"
                stroke={lineColor}
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4, fill: lineColor }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  )
}