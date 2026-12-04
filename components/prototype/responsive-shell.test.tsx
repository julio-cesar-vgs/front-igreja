import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, cleanup } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ResponsiveShell } from './responsive-shell'

describe('ResponsiveShell — layout multiplataforma e status offline', () => {
  afterEach(() => {
    cleanup()
    document.documentElement.classList.remove('high-contrast')
    document.documentElement.style.fontSize = ''
    Object.defineProperty(window.navigator, 'onLine', { configurable: true, value: true })
  })
  it('renderiza navegação desktop e permite alternar entre visualização Responsivo e Mobile (375px)', async () => {
    const user = userEvent.setup()
    const onToggle = vi.fn()
    const onTab = vi.fn()

    render(
      <ResponsiveShell
        activeTab="cultos"
        onTabChange={onTab}
        previewMode="responsive"
        onTogglePreviewMode={onToggle}
      >
        <div>Conteúdo principal</div>
      </ResponsiveShell>,
    )

    expect(screen.getByRole('complementary', { name: 'Menu lateral desktop' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Responsivo/i })).toHaveAttribute('aria-pressed', 'true')

    await user.click(screen.getByRole('button', { name: /Mobile \(375px\)/i }))
    expect(onToggle).toHaveBeenCalledWith('mobile-frame')

    const contrastBtn = screen.getByRole('button', { name: /Alto Contraste/i })
    await user.click(contrastBtn)
    expect(contrastBtn).toHaveAttribute('aria-pressed', 'true')
    expect(document.documentElement.classList.contains('high-contrast')).toBe(true)

    const fontBtn = screen.getByRole('button', { name: /Fonte A\+/i })
    await user.click(fontBtn)
    expect(fontBtn).toHaveAttribute('aria-pressed', 'true')
    expect(document.documentElement.style.fontSize).toBe('115%')
  })

  it('exibe banner de aviso quando o navegador reporta estado offline', () => {
    Object.defineProperty(window.navigator, 'onLine', { configurable: true, value: false })

    render(
      <ResponsiveShell
        activeTab="home"
        onTabChange={vi.fn()}
        previewMode="mobile-frame"
        onTogglePreviewMode={vi.fn()}
      >
        <div>Conteúdo</div>
      </ResponsiveShell>,
    )

    expect(screen.getByRole('status')).toHaveTextContent(/Sem conexão com a internet/i)
    Object.defineProperty(window.navigator, 'onLine', { configurable: true, value: true })
  })
})
