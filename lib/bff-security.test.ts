import { describe, it, expect, vi, afterEach } from 'vitest'
import { NextRequest } from 'next/server'
import { verifySameOriginMutation, fetchWithTimeout } from './bff-security'

describe('bff-security', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.useRealTimers()
  })

  describe('verifySameOriginMutation', () => {
    it('permite métodos seguros (GET/HEAD) mesmo sem cabeçalhos de origem', () => {
      const req = new NextRequest('http://localhost:3000/api/proxy/cultos', {
        method: 'GET',
        headers: { 'sec-fetch-site': 'cross-site' },
      })
      expect(verifySameOriginMutation(req)).toBeNull()
    })

    it('bloqueia Sec-Fetch-Site cross-site e permite same-origin/same-site/none', () => {
      const blocked = new NextRequest('http://localhost:3000/api/auth/login', {
        method: 'POST',
        headers: { 'sec-fetch-site': 'cross-site' },
      })
      expect(verifySameOriginMutation(blocked)?.status).toBe(403)

      for (const site of ['same-origin', 'same-site', 'none']) {
        const allowed = new NextRequest('http://localhost:3000/api/auth/login', {
          method: 'POST',
          headers: { 'sec-fetch-site': site },
        })
        expect(verifySameOriginMutation(allowed)).toBeNull()
      }
    })

    it('valida Origin válido, rejeita Origin cross-origin e Origin malformado', () => {
      const valid = new NextRequest('http://localhost:3000/api/auth/login', {
        method: 'POST',
        headers: {
          host: 'localhost:3000',
          origin: 'http://localhost:3000',
        },
      })
      expect(verifySameOriginMutation(valid)).toBeNull()

      const validForwarded = new NextRequest('http://localhost:3000/api/auth/login', {
        method: 'PATCH',
        headers: {
          'x-forwarded-host': 'app.ipiranga.org',
          origin: 'https://app.ipiranga.org',
        },
      })
      expect(verifySameOriginMutation(validForwarded)).toBeNull()

      const crossOrigin = new NextRequest('http://localhost:3000/api/auth/login', {
        method: 'POST',
        headers: {
          host: 'localhost:3000',
          origin: 'https://attacker.example',
        },
      })
      expect(verifySameOriginMutation(crossOrigin)?.status).toBe(403)

      const malformedOrigin = new NextRequest('http://localhost:3000/api/auth/login', {
        method: 'POST',
        headers: {
          host: 'localhost:3000',
          origin: 'not-a-valid-url',
        },
      })
      expect(verifySameOriginMutation(malformedOrigin)?.status).toBe(403)
    })

    it('valida Referer válido, rejeita Referer cross-origin e Referer malformado', () => {
      const validReferer = new NextRequest('http://localhost:3000/api/auth/login', {
        method: 'DELETE',
        headers: {
          host: 'localhost:3000',
          referer: 'http://localhost:3000/dashboard',
        },
      })
      expect(verifySameOriginMutation(validReferer)).toBeNull()

      const crossReferer = new NextRequest('http://localhost:3000/api/auth/login', {
        method: 'POST',
        headers: {
          host: 'localhost:3000',
          referer: 'https://evil.example/phish',
        },
      })
      expect(verifySameOriginMutation(crossReferer)?.status).toBe(403)

      const malformedReferer = new NextRequest('http://localhost:3000/api/auth/login', {
        method: 'POST',
        headers: {
          host: 'localhost:3000',
          referer: 'invalid-referer',
        },
      })
      expect(verifySameOriginMutation(malformedReferer)?.status).toBe(403)
    })

    it('permite mutação sem Origin nem Referer (clientes não-browser)', () => {
      const req = new NextRequest('http://localhost:3000/api/auth/logout', {
        method: 'POST',
      })
      expect(verifySameOriginMutation(req)).toBeNull()
    })
  })

  describe('fetchWithTimeout', () => {
    it('retorna resposta normalmente quando fetch completa antes do timeout', async () => {
      const fetchMock = vi.fn().mockResolvedValue(new Response('ok', { status: 200 }))
      vi.stubGlobal('fetch', fetchMock)

      const res = await fetchWithTimeout('http://localhost:8080/health', { method: 'GET' }, 5000)
      expect(res.status).toBe(200)
      expect(fetchMock).toHaveBeenCalledTimes(1)
      const [, init] = fetchMock.mock.calls[0] as [string, RequestInit]
      expect(init.signal).toBeInstanceOf(AbortSignal)
    })

    it('aborta a requisição via AbortController quando o timeout expira', async () => {
      vi.useFakeTimers()
      const fetchMock = vi.fn().mockImplementation((_url: string, init?: RequestInit) => {
        return new Promise((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () => {
            const err = new Error('The operation was aborted')
            err.name = 'AbortError'
            reject(err)
          })
        })
      })
      vi.stubGlobal('fetch', fetchMock)

      const promise = fetchWithTimeout('http://localhost:8080/slow', { method: 'POST' }, 200)
      const expectation = expect(promise).rejects.toMatchObject({ name: 'AbortError' })
      await vi.advanceTimersByTimeAsync(250)
      await expectation
    })
  })
})
