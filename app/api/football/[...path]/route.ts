import { NextRequest, NextResponse } from 'next/server'

export const revalidate = 0
export const dynamic = 'force-dynamic'

const BASE_URL = 'https://sofascore.p.rapidapi.com'
const RAPIDAPI_HOST = 'sofascore.p.rapidapi.com'

/**
 * Proxy server-side hacia la API de Sofascore vía RapidAPI. Reenvía cualquier
 * ruta y query params, inyectando la API key desde una variable de entorno
 * server-only para que nunca quede expuesta en el cliente. Algunos endpoints
 * (p.ej. logos de equipo) devuelven binarios en vez de JSON, así que el
 * passthrough respeta el content-type original de la respuesta.
 */
async function proxyRequest(req: NextRequest, path: string[]) {
  const apiKey = process.env.FOOTBALL_API_KEY

  if (!apiKey) {
    return NextResponse.json(
      { error: 'FOOTBALL_API_KEY no está configurada en el servidor.' },
      { status: 500 }
    )
  }

  const targetUrl = new URL(`${BASE_URL}/${path.join('/')}`)
  req.nextUrl.searchParams.forEach((value, key) => {
    targetUrl.searchParams.append(key, value)
  })

  try {
    const apiResponse = await fetch(targetUrl.toString(), {
      headers: {
        'x-rapidapi-key': apiKey,
        'x-rapidapi-host': RAPIDAPI_HOST,
      },
      cache: 'no-store',
    })

    if (apiResponse.status === 204) {
      return new NextResponse(null, { status: 204 })
    }

    const contentType = apiResponse.headers.get('content-type') ?? ''

    if (contentType.includes('application/json')) {
      const data = await apiResponse.json()
      return NextResponse.json(data, { status: apiResponse.status })
    }

    const buffer = await apiResponse.arrayBuffer()
    return new NextResponse(buffer, {
      status: apiResponse.status,
      headers: { 'content-type': contentType },
    })
  } catch (error) {
    return NextResponse.json(
      { error: 'No se pudo contactar a la API de fútbol.', detail: String(error) },
      { status: 502 }
    )
  }
}

export async function GET(req: NextRequest, { params }: { params: { path: string[] } }) {
  return proxyRequest(req, params.path)
}
