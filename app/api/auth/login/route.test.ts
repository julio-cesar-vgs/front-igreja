import { describe, it, expect, vi, afterEach } from 'vitest'
import { NextRequest } from 'next/server'
import { POST } from './route'

describe('BFF /api/auth/login', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('bloqueia requisição cross-origin com 403', async () => {
    const req = new NextRequest('http://localhost:3000/api/auth/login', {
      method: 'POST',
      headers: {
        host: 'localhost:3000',
        origin: 'https://evil.com',
        'content-type': 'application/json',
      },
      body: JSON.stringify({ email: 'pastor@ipiranga.org', senha: 'password123' }),
    })

    const res = await POST(req)
    expect(res.status).toBe(403)
    expect(res.headers.get('Cache-Control')).toBe('no-store')
  })

  it('retorna 400 na validação Zod para payload inválido ou JSON malformado', async () => {
    const reqInvalidEmail = new NextRequest('http://localhost:3000/api/auth/login', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email: 'invalido', senha: 'password123' }),
    })
    const res1 = await POST(reqInvalidEmail)
    expect(res1.status).toBe(400)
    expect(res1.headers.get('Cache-Control')).toBe('no-store')

    const reqShortPass = new NextRequest('http://localhost:3000/api/auth/login', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email: 'pastor@ipiranga.org', senha: '123' }),
    })
    const res2 = await POST(reqShortPass)
    expect(res2.status).toBe(400)

    const reqMalformed = new NextRequest('http://localhost:3000/api/auth/login', {
      method: 'POST',
      body: 'not-json',
    })
    const res3 = await POST(reqMalformed)
    expect(res3.status).toBe(400)
  })

  it('retorna 200 e grava cookies HttpOnly quando credenciais são válidas', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({ token: 'jwt-access', refreshToken: 'jwt-refresh', expiresIn: 1200 }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    )
    vi.stubGlobal('fetch', fetchMock)

    const req = new NextRequest('http://localhost:3000/api/auth/login', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email: 'pastor@ipiranga.org', senha: 'password123' }),
    })

    const res = await POST(req)
    expect(res.status).toBe(200)
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining('/api/v1/auth/login'),
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({ email: 'pastor@ipiranga.org', password: 'password123' }),
      }),
    )
    expect(res.headers.get('Cache-Control')).toBe('no-store')
    expect(await res.json()).toEqual({ authenticated: true, expiresIn: 1200 })

    const accessCookie = res.cookies.get('igreja_access_token')
    expect(accessCookie?.value).toBe('jwt-access')
    expect(accessCookie?.httpOnly).toBe(true)
    expect(accessCookie?.sameSite).toBe('lax')
    expect(accessCookie?.path).toBe('/')

    const refreshCookie = res.cookies.get('igreja_refresh_token')
    expect(refreshCookie?.value).toBe('jwt-refresh')
    expect(refreshCookie?.httpOnly).toBe(true)
  })

  it('usa defaults quando backend não retorna refreshToken nem expiresIn', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ token: 'jwt-only' }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      ),
    )

    const req = new NextRequest('http://localhost:3000/api/auth/login', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email: 'pastor@ipiranga.org', senha: 'password123' }),
    })

    const res = await POST(req)
    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({ authenticated: true, expiresIn: 900 })
    expect(res.cookies.get('igreja_access_token')?.value).toBe('jwt-only')
    expect(res.cookies.get('igreja_refresh_token')).toBeUndefined()
  })

  it('retorna 401 quando backend rejeita credenciais ou não retorna token', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ message: 'Senha incorreta' }), {
          status: 401,
          headers: { 'Content-Type': 'application/json' },
        }),
      ),
    )

    const req = new NextRequest('http://localhost:3000/api/auth/login', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email: 'pastor@ipiranga.org', senha: 'wrong-password' }),
    })

    const res = await POST(req)
    expect(res.status).toBe(401)
    expect(await res.json()).toEqual({ message: 'Senha incorreta' })
  })

  it('retorna 502 em erro de rede e 504 em timeout (AbortError)', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('ECONNREFUSED')))

    const req502 = new NextRequest('http://localhost:3000/api/auth/login', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email: 'pastor@ipiranga.org', senha: 'password123' }),
    })
    const res502 = await POST(req502)
    expect(res502.status).toBe(502)
    expect(res502.headers.get('Cache-Control')).toBe('no-store')

    const abortErr = new Error('The operation was aborted')
    abortErr.name = 'AbortError'
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(abortErr))

    const req504 = new NextRequest('http://localhost:3000/api/auth/login', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email: 'pastor@ipiranga.org', senha: 'password123' }),
    })
    const res504 = await POST(req504)
    expect(res504.status).toBe(504)
  })
})
