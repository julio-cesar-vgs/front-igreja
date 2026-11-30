import { describe, it, expect, vi, afterEach } from 'vitest'
import { NextRequest } from 'next/server'
import { POST } from './route'

describe('BFF /api/auth/refresh', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('retorna 401 quando o cookie igreja_refresh_token está ausente', async () => {
    const req = new NextRequest('http://localhost:3000/api/auth/refresh', { method: 'POST' })
    const res = await POST(req)
    expect(res.status).toBe(401)
    expect(res.headers.get('Cache-Control')).toBe('no-store')
  })

  it('renova os cookies HttpOnly quando o backend retorna novo token', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ token: 'new-jwt', refreshToken: 'new-refresh', expiresIn: 900 }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    )
    vi.stubGlobal('fetch', fetchMock)

    const req = new NextRequest('http://localhost:3000/api/auth/refresh', {
      method: 'POST',
      headers: { cookie: 'igreja_refresh_token=old-refresh' },
    })
    const res = await POST(req)
    expect(res.status).toBe(200)
    expect(res.cookies.get('igreja_access_token')?.value).toBe('new-jwt')
    expect(res.cookies.get('igreja_refresh_token')?.value).toBe('new-refresh')
  })
})
