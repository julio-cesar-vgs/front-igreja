import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { LoginScreen } from './login-screen'

describe('LoginScreen', () => {
  const onLogin = vi.fn()

  beforeEach(() => {
    vi.clearAllMocks()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('valida campos obrigatórios e formato de e-mail antes de chamar a API', async () => {
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)
    const user = userEvent.setup()

    render(<LoginScreen onLogin={onLogin} />)

    await user.click(screen.getByRole('button', { name: 'Entrar' }))
    expect(screen.getByText('Digite seu e-mail')).toBeInTheDocument()
    expect(screen.getByText('Digite sua senha')).toBeInTheDocument()
    expect(fetchMock).not.toHaveBeenCalled()

    await user.type(screen.getByLabelText('E-mail'), 'email-invalido')
    await user.type(screen.getByLabelText('Senha'), '123')
    await user.click(screen.getByRole('button', { name: 'Entrar' }))

    expect(screen.getByText('E-mail invalido')).toBeInTheDocument()
    expect(screen.getByText('Senha deve ter pelo menos 6 caracteres')).toBeInTheDocument()
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('autentica via POST /api/auth/login e chama onLogin em caso de sucesso', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ authenticated: true, expiresIn: 900 }),
    })
    vi.stubGlobal('fetch', fetchMock)
    const user = userEvent.setup()

    render(<LoginScreen onLogin={onLogin} />)

    await user.type(screen.getByLabelText('E-mail'), 'admin@ipiranga.org')
    await user.type(screen.getByLabelText('Senha'), 'segredo123')
    await user.click(screen.getByRole('button', { name: 'Entrar' }))

    await waitFor(() => {
      expect(onLogin).toHaveBeenCalledTimes(1)
    })

    expect(fetchMock).toHaveBeenCalledWith(
      '/api/auth/login',
      expect.objectContaining({
        method: 'POST',
        credentials: 'same-origin',
        body: JSON.stringify({ email: 'admin@ipiranga.org', senha: 'segredo123' }),
      }),
    )
  })

  it('exibe mensagem de erro do servidor quando o login falha', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: false,
      status: 401,
      json: async () => ({ message: 'Credenciais inválidas.' }),
    })
    vi.stubGlobal('fetch', fetchMock)
    const user = userEvent.setup()

    render(<LoginScreen onLogin={onLogin} />)

    await user.type(screen.getByLabelText('E-mail'), 'admin@ipiranga.org')
    await user.type(screen.getByLabelText('Senha'), 'errada123')
    await user.click(screen.getByRole('button', { name: 'Entrar' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Credenciais inválidas.')
    expect(onLogin).not.toHaveBeenCalled()
  })
})
