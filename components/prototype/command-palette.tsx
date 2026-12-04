'use client'

import React, { useEffect } from 'react'
import {
  Church,
  Contrast,
  DollarSign,
  Eye,
  EyeOff,
  Gift,
  Home,
  Moon,
  Plus,
  ShieldCheck,
  Sun,
  Type,
  UserPlus,
  Users,
  Wallet,
} from 'lucide-react'
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from '@/components/ui/command'

export interface CommandPaletteProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onNavigate: (target: string) => void
  privacyMode?: boolean
  onTogglePrivacy?: () => void
  isDark?: boolean
  onToggleDark?: () => void
  highContrast?: boolean
  onToggleHighContrast?: () => void
  largeFont?: boolean
  onToggleLargeFont?: () => void
}

export function CommandPalette({
  open,
  onOpenChange,
  onNavigate,
  privacyMode = false,
  onTogglePrivacy,
  isDark = false,
  onToggleDark,
  highContrast = false,
  onToggleHighContrast,
  largeFont = false,
  onToggleLargeFont,
}: CommandPaletteProps) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        onOpenChange(!open)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [open, onOpenChange])

  const runAction = (fn: () => void) => {
    onOpenChange(false)
    fn()
  }

  return (
    <CommandDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Navegação rápida e ações"
      description="Acesse qualquer módulo, lance entradas ou ajuste a leitura da tela."
    >
      <CommandInput placeholder="Ir para tela ou executar ação…" />
      <CommandList>
        <CommandEmpty>Nenhum comando encontrado para esta busca.</CommandEmpty>

        <CommandGroup heading="Navegação">
          <CommandItem onSelect={() => runAction(() => onNavigate('dashboard'))}>
            <Home aria-hidden="true" />
            <span>Painel inicial</span>
          </CommandItem>
          <CommandItem onSelect={() => runAction(() => onNavigate('cultos'))}>
            <Church aria-hidden="true" />
            <span>Cultos e liturgia</span>
          </CommandItem>
          <CommandItem onSelect={() => runAction(() => onNavigate('membros'))}>
            <Users aria-hidden="true" />
            <span>Membresia congregacional</span>
          </CommandItem>
          <CommandItem onSelect={() => runAction(() => onNavigate('financeiro'))}>
            <Wallet aria-hidden="true" />
            <span>Tesouraria e livro-caixa</span>
          </CommandItem>
          <CommandItem onSelect={() => runAction(() => onNavigate('conferencia'))}>
            <ShieldCheck aria-hidden="true" />
            <span>Conferência financeira (4 olhos)</span>
          </CommandItem>
        </CommandGroup>

        <CommandSeparator />

        <CommandGroup heading="Lançamentos rápidos">
          <CommandItem onSelect={() => runAction(() => onNavigate('novo-culto'))}>
            <Plus aria-hidden="true" />
            <span>Agendar ou abrir novo culto</span>
          </CommandItem>
          <CommandItem onSelect={() => runAction(() => onNavigate('novo-membro'))}>
            <UserPlus aria-hidden="true" />
            <span>Cadastrar novo membro</span>
          </CommandItem>
          <CommandItem onSelect={() => runAction(() => onNavigate('registrar-dizimo'))}>
            <DollarSign aria-hidden="true" />
            <span>Registrar dízimo</span>
          </CommandItem>
          <CommandItem onSelect={() => runAction(() => onNavigate('registrar-oferta'))}>
            <Gift aria-hidden="true" />
            <span>Registrar oferta</span>
          </CommandItem>
        </CommandGroup>

        <CommandSeparator />

        <CommandGroup heading="Modo púlpito e leitura">
          {onTogglePrivacy && (
            <CommandItem onSelect={() => runAction(onTogglePrivacy)}>
              {privacyMode ? <Eye aria-hidden="true" /> : <EyeOff aria-hidden="true" />}
              <span>{privacyMode ? 'Mostrar valores monetários' : 'Ocultar valores (Modo Púlpito)'}</span>
            </CommandItem>
          )}
          {onToggleDark && (
            <CommandItem onSelect={() => runAction(onToggleDark)}>
              {isDark ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
              <span>{isDark ? 'Alternar para tema claro' : 'Alternar para modo santuário noturno'}</span>
            </CommandItem>
          )}
          {onToggleHighContrast && (
            <CommandItem onSelect={() => runAction(onToggleHighContrast)}>
              <Contrast aria-hidden="true" />
              <span>{highContrast ? 'Desativar alto contraste' : 'Ativar alto contraste AAA'}</span>
            </CommandItem>
          )}
          {onToggleLargeFont && (
            <CommandItem onSelect={() => runAction(onToggleLargeFont)}>
              <Type aria-hidden="true" />
              <span>{largeFont ? 'Restaurar tamanho padrão de fonte' : 'Ampliar leitura (Fonte A+)'}</span>
            </CommandItem>
          )}
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  )
}
