import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { verifySameOriginMutation } from '@/lib/bff-security'

const vitalsSchema = z.object({
  name: z.enum(['CLS', 'FCP', 'INP', 'LCP', 'TTFB']).or(z.string().min(1).max(32)),
  value: z.number().finite().nonnegative(),
  rating: z.enum(['good', 'needs-improvement', 'poor']).optional(),
  id: z.string().min(1).max(128).optional(),
})

/**
 * Endpoint leve de ingestão de Core Web Vitals (RUM) enviados via `navigator.sendBeacon`.
 */
export async function POST(req: NextRequest) {
  const originError = verifySameOriginMutation(req)
  if (originError) return originError

  const rawPayload = await req.json().catch(() => null)
  const parsed = vitalsSchema.safeParse(rawPayload)
  if (!parsed.success) {
    return NextResponse.json(
      { message: 'Payload inválido' },
      { status: 400, headers: { 'Cache-Control': 'no-store' } },
    )
  }

  if (process.env.NODE_ENV !== 'test') {
    console.info(
      '[RUM WebVitals]',
      JSON.stringify({
        name: parsed.data.name,
        value: parsed.data.value,
        rating: parsed.data.rating,
      }),
    )
  }
  return NextResponse.json({ accepted: true }, { status: 202, headers: { 'Cache-Control': 'no-store' } })
}
