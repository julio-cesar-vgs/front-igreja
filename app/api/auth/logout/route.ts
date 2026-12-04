import { NextRequest, NextResponse } from 'next/server'
import { fetchWithTimeout, verifySameOriginMutation } from '@/lib/bff-security'

const BACKEND_URL = process.env.BACKEND_API_URL || 'http://localhost:8080'

/**
 * Route Handler BFF de logout: revoga os tokens no backend (Redis blacklist) e limpa cookies HttpOnly.
 */
export async function POST(req: NextRequest) {
  const originError = verifySameOriginMutation(req)
  if (originError) return originError

  const accessToken = req.cookies.get('igreja_access_token')?.value
  const refreshToken = req.cookies.get('igreja_refresh_token')?.value

  if (accessToken) {
    await fetchWithTimeout(
      `${BACKEND_URL}/api/v1/auth/logout`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(refreshToken ? { refreshToken } : {}),
      },
      8_000,
    ).catch(() => null)
  }

  const response = NextResponse.json({ ok: true }, { headers: { 'Cache-Control': 'no-store' } })
  response.cookies.delete('igreja_access_token')
  response.cookies.delete('igreja_refresh_token')
  return response
}
