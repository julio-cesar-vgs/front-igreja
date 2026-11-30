import { describe, it, expect, vi, afterEach } from 'vitest'
import { render } from '@testing-library/react'
import { buildVitalPayload, WebVitalsReporter } from './web-vitals-reporter'

let capturedCallback: ((metric: { id: string; name: string; value: number; rating?: 'good' | 'needs-improvement' | 'poor' }) => void) | null = null

vi.mock('next/web-vitals', () => ({
  useReportWebVitals: vi.fn((cb) => {
    capturedCallback = cb
  }),
}))

describe('WebVitalsReporter', () => {
  afterEach(() => {
    capturedCallback = null
    vi.unstubAllEnvs()
    vi.restoreAllMocks()
  })

  it('normaliza escala de CLS (x1000) e arredonda métricas temporais (LCP/INP)', () => {
    expect(buildVitalPayload({ id: '1', name: 'LCP', value: 1842.7, rating: 'good' })).toEqual({
      id: '1',
      name: 'LCP',
      value: 1843,
      rating: 'good',
    })
    expect(buildVitalPayload({ id: '2', name: 'CLS', value: 0.045, rating: 'good' })).toEqual({
      id: '2',
      name: 'CLS',
      value: 45,
      rating: 'good',
    })
  })

  it('loga em console.debug fora de produção', () => {
    const debugSpy = vi.spyOn(console, 'debug').mockImplementation(() => {})
    render(<WebVitalsReporter />)

    expect(capturedCallback).not.toBeNull()
    capturedCallback?.({ id: '3', name: 'FCP', value: 900.4, rating: 'good' })

    expect(debugSpy).toHaveBeenCalledWith('[WebVitals]', {
      id: '3',
      name: 'FCP',
      value: 900,
      rating: 'good',
    })
  })

  it('envia beacon para /api/vitals e registra /sw.js em produção', () => {
    vi.stubEnv('NODE_ENV', 'production')
    const sendBeaconMock = vi.fn().mockReturnValue(true)
    const registerMock = vi.fn().mockResolvedValue({})

    Object.defineProperty(navigator, 'sendBeacon', {
      configurable: true,
      value: sendBeaconMock,
    })
    Object.defineProperty(navigator, 'serviceWorker', {
      configurable: true,
      value: { register: registerMock },
    })

    render(<WebVitalsReporter />)

    expect(registerMock).toHaveBeenCalledWith('/sw.js')
    capturedCallback?.({ id: '4', name: 'INP', value: 48.2, rating: 'good' })
    expect(sendBeaconMock).toHaveBeenCalledWith('/api/vitals', expect.any(Blob))
  })
})
