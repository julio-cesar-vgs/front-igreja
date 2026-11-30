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

  it('bloqueia requisição cross-origin com 403', async () => {
    const req = new NextRequest('http://localhost:3000/api/auth/refresh', {
      method: 'POST',
      headers: {
        host: 'localhost:3000',
        origin: 'https://evil.com',
        cookie: 'igreja_refresh_token=old-refresh',
      },
    })
    const res = await POST(req)
    expect(res.status).toBe(403)
    expect(res.headers.get('Cache-Control')).toBe('no-store')
  })

  it('limpa cookies HttpOnly quando o backend retorna 401 ou 403', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ message: 'Refresh expirado' }), {
          status: 401,
          headers: { 'Content-Type': 'application/json' },
        }),
      ),
    )

    const req = new NextRequest('http://localhost:3000/api/auth/refresh', {
      method: 'POST',
      headers: { cookie: 'igreja_access_token=old-access; igreja_refresh_token=old-refresh' },
    })
    const res = await POST(req)
    expect(res.status).toBe(401)
    expect(res.headers.get('Cache-Control')).toBe('no-store')
    expect(res.cookies.get('igreja_access_token')?.value).toBe('')
    expect(res.cookies.get('igreja_refresh_token')?.value).toBe('')

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ message: 'Token revogado' }), {
          status: 403,
          headers: { 'Content-Type': 'application/json' },
        }),
      ),
    )
    const res403 = await POST(req)
    expect(res403.status).toBe(403)
    expect(res403.cookies.get('igreja_access_token')?.value).toBe('')
    expect(res403.cookies.get('igreja_refresh_token')?.value).toBe('')
  })

  it('retorna 502 em erro de rede e 504 em timeout (AbortError)', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('ECONNREFUSED')))

    const req = new NextRequest('http://localhost:3000/api/auth/refresh', {
      method: 'POST',
      headers: { cookie: 'igreja_refresh_token=old-refresh' },
    })
    const res502 = await POST(req)
    expect(res502.status).toBe(502)
    expect(res502.headers.get('Cache-Control')).toBe('no-store')

    const abortErr = new Error('The operation was aborted')
    abortErr.name = 'AbortError'
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(abortErr))

    const res504 = await POST(req)
    expect(res504.status).toBe(504)
  })
})
