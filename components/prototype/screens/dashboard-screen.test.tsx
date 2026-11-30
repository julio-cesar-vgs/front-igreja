import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { DashboardScreen } from './dashboard-screen'

describe('DashboardScreen', () => {
  const onNavigate = vi.fn()

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renderiza cabeçalho, igreja selecionada, resumo, próximo culto e ações rápidas', () => {
    render(<DashboardScreen onNavigate={onNavigate} />)

    expect(screen.getByText('Bem-vindo,')).toBeInTheDocument()
    expect(screen.getByText('Pastor Joao')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Notificações' })).toBeInTheDocument()

    expect(screen.getByText('Igreja Ipiranga - Matriz')).toBeInTheDocument()
    expect(screen.getByText('Sede Principal')).toBeInTheDocument()

    expect(screen.getByText('156')).toBeInTheDocument()
    expect(screen.getByText('Membros Ativos')).toBeInTheDocument()
    expect(screen.getByText('R$ 12.450')).toBeInTheDocument()
    expect(screen.getByText('Este Mes')).toBeInTheDocument()
    expect(screen.getByText('Crescimento')).toBeInTheDocument()
    expect(screen.getByText('+12%')).toBeInTheDocument()

    expect(screen.getByText('Proximo Culto')).toBeInTheDocument()
    expect(screen.getByText('Culto de Domingo')).toBeInTheDocument()
    expect(screen.getByText('Tema: A Fe que Move Montanhas')).toBeInTheDocument()
    expect(screen.getByText('Domingo, 20/04 as 19h')).toBeInTheDocument()
    expect(screen.getByText('Em 2 dias')).toBeInTheDocument()

    expect(screen.getByText('Acoes Rapidas')).toBeInTheDocument()
  })

  it('navega ao clicar nos cards de resumo Membros Ativos e Financeiro', async () => {
    const user = userEvent.setup()
    render(<DashboardScreen onNavigate={onNavigate} />)

    await user.click(screen.getByRole('button', { name: 'Abrir lista de Membros Ativos' }))
    expect(onNavigate).toHaveBeenCalledWith('membros')

    await user.click(screen.getByRole('button', { name: 'Abrir módulo Financeiro' }))
    expect(onNavigate).toHaveBeenCalledWith('financeiro')
  })

  it('navega via teclado (Enter e Espaço) nos cards de resumo e ignora outras teclas', () => {
    render(<DashboardScreen onNavigate={onNavigate} />)

    const membrosCard = screen.getByRole('button', { name: 'Abrir lista de Membros Ativos' })
    fireEvent.keyDown(membrosCard, { key: 'Enter' })
    fireEvent.keyDown(membrosCard, { key: ' ' })
    fireEvent.keyDown(membrosCard, { key: 'Escape' })
    expect(onNavigate).toHaveBeenCalledTimes(2)
    expect(onNavigate).toHaveBeenNthCalledWith(1, 'membros')
    expect(onNavigate).toHaveBeenNthCalledWith(2, 'membros')

    onNavigate.mockClear()

    const financeiroCard = screen.getByRole('button', { name: 'Abrir módulo Financeiro' })
    fireEvent.keyDown(financeiroCard, { key: 'Enter' })
    fireEvent.keyDown(financeiroCard, { key: ' ' })
    fireEvent.keyDown(financeiroCard, { key: 'Tab' })
    expect(onNavigate).toHaveBeenCalledTimes(2)
    expect(onNavigate).toHaveBeenNthCalledWith(1, 'financeiro')
    expect(onNavigate).toHaveBeenNthCalledWith(2, 'financeiro')
  })

  it('navega ao clicar em Ver todos e nos botões de Ações Rápidas', async () => {
    const user = userEvent.setup()
    render(<DashboardScreen onNavigate={onNavigate} />)

    await user.click(screen.getByRole('button', { name: 'Ver todos' }))
    expect(onNavigate).toHaveBeenCalledWith('cultos')

    await user.click(screen.getByRole('button', { name: /Novo Culto/i }))
    expect(onNavigate).toHaveBeenCalledWith('novo-culto')

    await user.click(screen.getByRole('button', { name: /Novo Membro/i }))
    expect(onNavigate).toHaveBeenCalledWith('novo-membro')

    await user.click(screen.getByRole('button', { name: /Registrar Dizimo/i }))
    expect(onNavigate).toHaveBeenCalledWith('registrar-dizimo')

    await user.click(screen.getByRole('button', { name: /Relatorios/i }))
    expect(onNavigate).toHaveBeenCalledWith('relatorios')
  })
})
