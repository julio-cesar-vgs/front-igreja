import { NextRequest, NextResponse } from 'next/server'
import { fetchWithTimeout, verifySameOriginMutation } from '@/lib/bff-security'

const BACKEND_URL = process.env.BACKEND_API_URL || 'http://localhost:8080'

/**
 * Route Handler BFF de renovação de sessão (refresh token).
 * Lê o cookie HttpOnly `igreja_refresh_token`, solicita novo access token ao backend
 * e atualiza os cookies HttpOnly da sessão.
 */
export async function POST(req: NextRequest) {
  const originError = verifySameOriginMutation(req)
  if (originError) return originError

  const refreshToken = req.cookies.get('igreja_refresh_token')?.value
  if (!refreshToken) {
    return NextResponse.json(
      { message: 'Refresh token ausente.' },
      { status: 401, headers: { 'Cache-Control': 'no-store' } },
    )
  }

  try {
    const upstream = await fetchWithTimeout(
      `${BACKEND_URL}/api/v1/auth/refresh`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken }),
      },
      10_000,
    )

    const data = await upstream.json().catch(() => ({}))
    if (!upstream.ok || !data?.token) {
      const response = NextResponse.json(
        { message: data?.message || 'Sessão expirada.' },
        { status: upstream.status === 401 || upstream.status === 403 ? upstream.status : 401, headers: { 'Cache-Control': 'no-store' } },
      )
      response.cookies.delete('igreja_access_token')
      response.cookies.delete('igreja_refresh_token')
      return response
    }

    const response = NextResponse.json(
      { authenticated: true, expiresIn: data.expiresIn ?? 900 },
      { headers: { 'Cache-Control': 'no-store' } },
    )
    const isProd = process.env.NODE_ENV === 'production'

    response.cookies.set('igreja_access_token', data.token, {
      httpOnly: true,
      secure: isProd,
      sameSite: 'lax',
      path: '/',
      maxAge: Number(data.expiresIn) > 0 ? Number(data.expiresIn) : 900,
    })

    if (data.refreshToken) {
      response.cookies.set('igreja_refresh_token', data.refreshToken, {
        httpOnly: true,
        secure: isProd,
        sameSite: 'lax',
        path: '/',
        maxAge: 7 * 24 * 60 * 60,
      })
    }

    return response
  } catch (err) {
    const isTimeout = err instanceof Error && err.name === 'AbortError'
    return NextResponse.json(
      {
        message: isTimeout
          ? 'Tempo limite excedido ao renovar sessão.'
          : 'Erro ao conectar com servidor de autenticação.',
      },
      { status: isTimeout ? 504 : 502, headers: { 'Cache-Control': 'no-store' } },
    )
  }
}
