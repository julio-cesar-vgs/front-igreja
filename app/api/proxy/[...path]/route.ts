import { NextRequest, NextResponse } from 'next/server'
import { fetchWithTimeout, verifySameOriginMutation } from '@/lib/bff-security'

const BACKEND_URL = process.env.BACKEND_API_URL || 'http://localhost:8080'

/**
 * Allowlist estrita de prefixos da API expostos pelo BFF para prevenir SSRF e path traversal.
 */
const ALLOWED_PREFIXES = new Set([
  'cultos',
  'membros',
  'igrejas',
  'escala',
  'financeiro',
  'dizimos',
  'ofertas',
  'conferencias',
  'cargos',
  'lgpd',
  'sync',
])

/**
 * Valida segmentos de rota contra path traversal ({@code ..}), caracteres inválidos e allowlist.
 */
export function resolveAllowedBackendPath(segments: string[] | undefined): string | null {
  if (!segments || segments.length === 0) return null
  if (segments.some((s) => !s || s === '.' || s === '..' || s.includes('\\') || s.includes('://'))) {
    return null
  }
  const root = segments[0]
  if (root === 'auth') {
    const second = segments[1]
    if (second !== 'me' && second !== 'consent') return null
  } else if (!ALLOWED_PREFIXES.has(root)) {
    return null
  }
  return segments.map(encodeURIComponent).join('/')
}

async function handleProxy(req: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  const originError = verifySameOriginMutation(req)
  if (originError) return originError

  const { path } = await context.params
  const safePath = resolveAllowedBackendPath(path)
  if (!safePath) {
    return NextResponse.json(
      { message: 'Rota de API não permitida pelo BFF.' },
      { status: 400, headers: { 'Cache-Control': 'no-store' } },
    )
  }

  const accessToken = req.cookies.get('igreja_access_token')?.value
  if (!accessToken) {
    return NextResponse.json(
      { message: 'Não autenticado.' },
      { status: 401, headers: { 'Cache-Control': 'no-store' } },
    )
  }

  const search = req.nextUrl.search || ''
  const targetUrl = `${BACKEND_URL}/api/v1/${safePath}${search}`

  const headers: Record<string, string> = {
    Accept: 'application/json',
    Authorization: `Bearer ${accessToken}`,
  }
  const idemKey = req.headers.get('Idempotency-Key')
  if (idemKey) headers['Idempotency-Key'] = idemKey
  const contentType = req.headers.get('Content-Type')
  if (contentType) headers['Content-Type'] = contentType

  const method = req.method.toUpperCase()
  const body = method === 'GET' || method === 'HEAD' ? undefined : await req.text()

  try {
    const upstream = await fetchWithTimeout(targetUrl, { method, headers, body }, 15_000)
    const text = await upstream.text()
    return new NextResponse(text, {
      status: upstream.status,
      headers: {
        'Content-Type': upstream.headers.get('Content-Type') || 'application/json',
        'Cache-Control': 'no-store',
      },
    })
  } catch (err) {
    const isTimeout = err instanceof Error && err.name === 'AbortError'
    return NextResponse.json(
      {
        message: isTimeout
          ? 'Tempo limite excedido ao comunicar com o servidor.'
          : 'Erro ao comunicar com o servidor.',
      },
      { status: isTimeout ? 504 : 502, headers: { 'Cache-Control': 'no-store' } },
    )
  }
}

export const GET = handleProxy
export const POST = handleProxy
export const PUT = handleProxy
export const PATCH = handleProxy
export const DELETE = handleProxy
