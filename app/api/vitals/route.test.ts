import { describe, it, expect } from 'vitest'
import { NextRequest } from 'next/server'
import { POST } from './route'

describe('BFF /api/vitals', () => {
  it('bloqueia requisição cross-origin com 403', async () => {
    const req = new NextRequest('http://localhost:3000/api/vitals', {
      method: 'POST',
      headers: {
        host: 'localhost:3000',
        origin: 'https://evil.com',
        'content-type': 'application/json',
      },
      body: JSON.stringify({ name: 'LCP', value: 1500 }),
    })

    const res = await POST(req)
    expect(res.status).toBe(403)
    expect(res.headers.get('Cache-Control')).toBe('no-store')
  })

  it('retorna 202 para payload de Web Vitals válido', async () => {
    const req = new NextRequest('http://localhost:3000/api/vitals', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ name: 'LCP', value: 1842, rating: 'good', id: 'v1' }),
    })

    const res = await POST(req)
    expect(res.status).toBe(202)
    expect(res.headers.get('Cache-Control')).toBe('no-store')
    expect(await res.json()).toEqual({ accepted: true })

    const reqCustom = new NextRequest('http://localhost:3000/api/vitals', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ name: 'CLS', value: 0 }),
    })
    const resCustom = await POST(reqCustom)
    expect(resCustom.status).toBe(202)
  })

  it('retorna 400 para payload inválido ou JSON malformado', async () => {
    const reqNegative = new NextRequest('http://localhost:3000/api/vitals', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ name: 'LCP', value: -10 }),
    })
    const resNegative = await POST(reqNegative)
    expect(resNegative.status).toBe(400)
    expect(resNegative.headers.get('Cache-Control')).toBe('no-store')

    const reqInvalidRating = new NextRequest('http://localhost:3000/api/vitals', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ name: 'INP', value: 120, rating: 'invalid' }),
    })
    expect((await POST(reqInvalidRating)).status).toBe(400)

    const reqMalformed = new NextRequest('http://localhost:3000/api/vitals', {
      method: 'POST',
      body: 'not-json',
    })
    expect((await POST(reqMalformed)).status).toBe(400)
  })
})
