export interface Crypto {
  id: string
  symbol: string
  name: string
  image: string
  current_price: number
  price_change_percentage_24h: number
  market_cap: number
}

async function rateLimitedFetch(url: string): Promise<Response> {
  let retries = 3

  while (retries > 0) {
    const response = await fetch(url)

    if (response.status === 429) {
      await new Promise(resolve => setTimeout(resolve, 10000))
      retries--
      continue
    }

    return response
  }

  throw new Error('Too many requests, try again later')
}

export interface Crypto {
  id: string
  symbol: string
  name: string
  image: string
  current_price: number
  price_change_percentage_24h: number
  market_cap: number
}

export interface HistoricalData {
  timestamp: number
  price: number
}

export async function getTopCryptos(): Promise<Crypto[]> {
  const response = await rateLimitedFetch(
    'https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=50&page=1&sparkline=false'
  )
  
  if (!response.ok) {
    throw new Error('Failed to fetch crypto data')
  }
  
  return response.json()
}

export async function getCryptoHistory(
  id: string,
  days: number = 7
): Promise<HistoricalData[]> {
  const response = await fetch(
    `https://api.coingecko.com/api/v3/coins/${id}/market_chart?vs_currency=usd&days=${days}`
  )

  if (!response.ok) {
    throw new Error('Failed to fetch historical data')
  }

  const data = await response.json()

  return data.prices.map(([timestamp, price]: [number, number]) => ({
    timestamp,
    price,
  }))
}