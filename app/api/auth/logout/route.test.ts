import { describe, it, expect, vi, afterEach } from 'vitest'
import { NextRequest } from 'next/server'
import { POST } from './route'

describe('BFF /api/auth/logout', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('bloqueia requisição cross-origin com 403', async () => {
    const req = new NextRequest('http://localhost:3000/api/auth/logout', {
      method: 'POST',
      headers: {
        host: 'localhost:3000',
        origin: 'https://evil.com',
      },
    })

    const res = await POST(req)
    expect(res.status).toBe(403)
    expect(res.headers.get('Cache-Control')).toBe('no-store')
  })

  it('notifica o backend quando há access token e limpa os cookies HttpOnly', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 204 }))
    vi.stubGlobal('fetch', fetchMock)

    const req = new NextRequest('http://localhost:3000/api/auth/logout', {
      method: 'POST',
      headers: {
        cookie: 'igreja_access_token=jwt-access; igreja_refresh_token=jwt-refresh',
      },
    })

    const res = await POST(req)
    expect(res.status).toBe(200)
    expect(res.headers.get('Cache-Control')).toBe('no-store')
    expect(await res.json()).toEqual({ ok: true })

    expect(fetchMock).toHaveBeenCalledTimes(1)
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit]
    expect(url).toMatch(/\/api\/v1\/auth\/logout$/)
    expect(init.method).toBe('POST')
    expect((init.headers as Record<string, string>).Authorization).toBe('Bearer jwt-access')
    expect(init.body).toBe(JSON.stringify({ refreshToken: 'jwt-refresh' }))

    expect(res.cookies.get('igreja_access_token')?.value).toBe('')
    expect(res.cookies.get('igreja_refresh_token')?.value).toBe('')
  })

  it('limpa cookies sem chamar o backend quando não há access token e tolera falha do backend', async () => {
    const fetchMock = vi.fn().mockRejectedValue(new Error('Network down'))
    vi.stubGlobal('fetch', fetchMock)

    const reqNoToken = new NextRequest('http://localhost:3000/api/auth/logout', {
      method: 'POST',
    })
    const resNoToken = await POST(reqNoToken)
    expect(resNoToken.status).toBe(200)
    expect(fetchMock).not.toHaveBeenCalled()
    expect(resNoToken.cookies.get('igreja_access_token')?.value).toBe('')
    expect(resNoToken.cookies.get('igreja_refresh_token')?.value).toBe('')

    const reqWithAccessOnly = new NextRequest('http://localhost:3000/api/auth/logout', {
      method: 'POST',
      headers: { cookie: 'igreja_access_token=jwt-access' },
    })
    const resWithAccessOnly = await POST(reqWithAccessOnly)
    expect(resWithAccessOnly.status).toBe(200)
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(resWithAccessOnly.cookies.get('igreja_access_token')?.value).toBe('')
  })
})
