import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { fetchWithTimeout, verifySameOriginMutation } from '@/lib/bff-security'

const BACKEND_URL = process.env.BACKEND_API_URL || 'http://localhost:8080'

const loginSchema = z
  .object({
    email: z.string().trim().email('E-mail inválido.'),
    senha: z.string().min(6, 'Senha deve ter pelo menos 6 caracteres.').optional(),
    password: z.string().min(6, 'Senha deve ter pelo menos 6 caracteres.').optional(),
  })
  .refine((data) => Boolean(data.senha || data.password), {
    message: 'Senha deve ter pelo menos 6 caracteres.',
    path: ['senha'],
  })

/**
 * Route Handler BFF de login.
 * Recebe credenciais, valida com Zod, autentica no backend Spring Boot e grava os tokens JWT em cookies
 * {@code HttpOnly; SameSite=Lax; Secure (prod)}, mantendo o JWT inacessível ao JavaScript do browser (anti-XSS).
 */
export async function POST(req: NextRequest) {
  const originError = verifySameOriginMutation(req)
  if (originError) return originError

  try {
    const rawBody = await req.json().catch(() => null)
    const parsed = loginSchema.safeParse(rawBody)
    if (!parsed.success) {
      return NextResponse.json(
        { message: parsed.error.issues[0]?.message || 'E-mail e senha são obrigatórios.' },
        { status: 400, headers: { 'Cache-Control': 'no-store' } },
      )
    }

    const upstream = await fetchWithTimeout(
      `${BACKEND_URL}/api/v1/auth/login`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: parsed.data.email,
          password: parsed.data.password ?? parsed.data.senha,
        }),
      },
      10_000,
    )

    const data = await upstream.json().catch(() => ({}))
    if (!upstream.ok || !data?.token) {
      return NextResponse.json(
        { message: data?.message || 'Credenciais inválidas.' },
        { status: upstream.status || 401, headers: { 'Cache-Control': 'no-store' } },
      )
    }

    const response = NextResponse.json(
      { authenticated: true, expiresIn: data.expiresIn ?? 900 },
      { headers: { 'Cache-Control': 'no-store' } },
    )
    const isProd = process.env.NODE_ENV === 'production'

    response.cookies.set('igreja_access_token', data.token, {
      httpOnly: true,
      secure: isProd,
      sameSite: 'lax',
      path: '/',
      maxAge: Number(data.expiresIn) > 0 ? Number(data.expiresIn) : 900,
    })

    if (data.refreshToken) {
      response.cookies.set('igreja_refresh_token', data.refreshToken, {
        httpOnly: true,
        secure: isProd,
        sameSite: 'lax',
        path: '/',
        maxAge: 7 * 24 * 60 * 60,
      })
    }

    return response
  } catch (err) {
    const isTimeout = err instanceof Error && err.name === 'AbortError'
    return NextResponse.json(
      {
        message: isTimeout
          ? 'Tempo limite excedido ao conectar com servidor de autenticação.'
          : 'Erro ao conectar com servidor de autenticação.',
      },
      { status: isTimeout ? 504 : 502, headers: { 'Cache-Control': 'no-store' } },
    )
  }
}
