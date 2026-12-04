import { NextRequest, NextResponse } from 'next/server'

const MUTATION_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE'])

/**
 * Valida cabeçalhos Origin / Referer / Sec-Fetch-Site em mutações BFF para mitigação CSRF.
 * Retorna uma NextResponse 403 se a origem for explicitamente cross-site/inválida, ou null se permitido.
 */
export function verifySameOriginMutation(req: NextRequest): NextResponse | null {
  if (!MUTATION_METHODS.has(req.method.toUpperCase())) {
    return null
  }

  const secFetchSite = req.headers.get('sec-fetch-site')
  if (secFetchSite && secFetchSite !== 'same-origin' && secFetchSite !== 'same-site' && secFetchSite !== 'none') {
    return NextResponse.json(
      { message: 'Requisição cross-site não permitida.' },
      { status: 403, headers: { 'Cache-Control': 'no-store' } },
    )
  }

  const expectedHost = req.headers.get('x-forwarded-host') || req.headers.get('host') || req.nextUrl.host

  const origin = req.headers.get('origin')
  if (origin) {
    try {
      const originHost = new URL(origin).host
      if (expectedHost && originHost !== expectedHost) {
        return NextResponse.json(
          { message: 'Origem não permitida.' },
          { status: 403, headers: { 'Cache-Control': 'no-store' } },
        )
      }
    } catch {
      return NextResponse.json(
        { message: 'Cabeçalho Origin inválido.' },
        { status: 403, headers: { 'Cache-Control': 'no-store' } },
      )
    }
    return null
  }

  const referer = req.headers.get('referer')
  if (referer) {
    try {
      const refererHost = new URL(referer).host
      if (expectedHost && refererHost !== expectedHost) {
        return NextResponse.json(
          { message: 'Referer não permitido.' },
          { status: 403, headers: { 'Cache-Control': 'no-store' } },
        )
      }
    } catch {
      return NextResponse.json(
        { message: 'Cabeçalho Referer inválido.' },
        { status: 403, headers: { 'Cache-Control': 'no-store' } },
      )
    }
  }

  return null
}

/**
 * Executa fetch com timeout via AbortController para evitar conexões penduradas no BFF.
 */
export async function fetchWithTimeout(
  url: string,
  init: RequestInit,
  timeoutMs = 15_000,
): Promise<Response> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    return await fetch(url, { ...init, signal: controller.signal })
  } finally {
    clearTimeout(timer)
  }
}
