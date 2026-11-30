import { describe, it, expect, vi, afterEach } from 'vitest'
import { NextRequest } from 'next/server'
import { GET, POST, resolveAllowedBackendPath } from './route'

describe('BFF Proxy Allowlist (anti-SSRF / path traversal)', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('permite rotas válidas da API de domínio e /auth/me', () => {
    expect(resolveAllowedBackendPath(['cultos', 'resumo'])).toBe('cultos/resumo')
    expect(resolveAllowedBackendPath(['membros', '123', 'dizimista'])).toBe('membros/123/dizimista')
    expect(resolveAllowedBackendPath(['auth', 'me'])).toBe('auth/me')
    expect(resolveAllowedBackendPath(['lgpd', 'meus-dados'])).toBe('lgpd/meus-dados')
  })

  it('bloqueia path traversal, URLs externas e endpoints administrativos sensíveis não listados', () => {
    expect(resolveAllowedBackendPath(['..', 'actuator', 'env'])).toBeNull()
    expect(resolveAllowedBackendPath(['actuator', 'health'])).toBeNull()
    expect(resolveAllowedBackendPath(['http://evil.com'])).toBeNull()
    expect(resolveAllowedBackendPath(['auth', 'login'])).toBeNull()
    expect(resolveAllowedBackendPath([])).toBeNull()
  })

  it('retorna 401 quando o cookie igreja_access_token está ausente', async () => {
    const req = new NextRequest('http://localhost:3000/api/proxy/auth/me')
    const res = await GET(req, { params: Promise.resolve({ path: ['auth', 'me'] }) })
    expect(res.status).toBe(401)
    expect(res.headers.get('Cache-Control')).toBe('no-store')
  })

  it('bloqueia mutação cross-origin (CSRF) com 403', async () => {
    const req = new NextRequest('http://localhost:3000/api/proxy/membros', {
      method: 'POST',
      headers: {
        host: 'localhost:3000',
        origin: 'https://evil.com',
        cookie: 'igreja_access_token=jwt-test',
      },
      body: JSON.stringify({ nome: 'Teste' }),
    })
    const res = await POST(req, { params: Promise.resolve({ path: ['membros'] }) })
    expect(res.status).toBe(403)
  })

  it('encaminha requisição autenticada e inclui Cache-Control: no-store', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ id: '1', nome: 'Igreja' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    )
    vi.stubGlobal('fetch', fetchMock)

    const req = new NextRequest('http://localhost:3000/api/proxy/auth/me', {
      headers: { cookie: 'igreja_access_token=jwt-test' },
    })
    const res = await GET(req, { params: Promise.resolve({ path: ['auth', 'me'] }) })
    expect(res.status).toBe(200)
    expect(res.headers.get('Cache-Control')).toBe('no-store')
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })
})
