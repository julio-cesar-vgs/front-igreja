# Design System: Igreja Ipiranga — Caderno de Mordomia & Gestão Congregacional

Especificação oficial consolidada em `app/tokens.css`, `app/base.css` e `app/globals.css` para **Igreja Ipiranga · Sistema de Gestão**, plataforma responsiva (Web Desktop, Tablet e Mobile) de gestão litúrgica, membresia e tesouraria com conferência em quatro olhos.

## 1. Direção Estética & Atmosfera

Interface institucional, acolhedora e de alta legibilidade, projetada especialmente para **liderança eclesiástica 30+ e idosos** (pastores, tesoureiros, presbíteros, diáconos e secretaria) em uso tanto no escritório quanto no santuário (baixa luminosidade).

- **Superfícies (*Surface Ladder*):** Plano de fundo em papel frio sutil (`--color-paper`: `oklch(0.982 0.005 250)`), painéis brancos nítidos (`--card`: `oklch(0.996 0.002 250)`) delimitados exclusivamente por fios de `1px` (`--border`) e divisórias internas (`divide-border`), sem sombras difusas (`shadow-xl` banido).
- **Três modos exclusivos e autossuficientes:** Modo Claro (Santuário Diurno), Modo Noturno (Santuário Escuro `.dark`) e Modo Alto Contraste AAA (`html.high-contrast`, contraste ≥ 10:1).

## 2. Arquitetura de Cores Semânticas (OKLCH)

- **Azul Confiança (`--primary`):** `oklch(0.475 0.185 258)` no claro / `oklch(0.665 0.152 255)` no escuro — reservado para a ação primária da tela, foco de teclado e estado ativo de navegação.
- **Hover Neutro (`--accent`):** Desacoplado do dourado (`oklch(0.945 0.012 250)`), preservando superfícies neutras em menus, `Select`, `Command` e `Skeleton`.
- **Dourado Litúrgico (`--brand-gold` / `--brand-gold-soft` / `--brand-gold-ink`):** Destaque semântico para cultos `Em Andamento`, ofertas e membresia dizimista com contraste WCAG 2.2 AA garantido (≥ 6,2:1).
- **Pares Sólido + Tinta (`--success-ink`, `--warning-ink`, `--destructive-ink`):** Garantem leitura ≥ 6,4:1 tanto em modo claro quanto noturno e alto contraste.

## 3. Tipografia & Escala 30+

- **Display / Títulos (`--font-display`):** `Plus Jakarta Sans` (`600`, `700`), *tracking* `-0.022em`, `text-wrap: balance`.
- **Corpo & Controles (`--font-sans`):** `Inter` (`400`, `500`, `600`), mínimo `16px` (`text-base`) em inputs e leitura principal.
- **Numerais & Moeda (`--font-mono` / `.kpi-tabular`):** `Geist Mono` carregada via `next/font` com `tabular-nums`, aplicada exclusivamente a valores monetários, contagens, datas e telefones.
- **Disciplina Anti-Slop:** Proibido o uso de *eyebrows* em CAIXA ALTA espaçada (`uppercase tracking-wider`). Rótulos, cabeçalhos de tabela e legendas usam *Sentence case* sem espaçamento artificial.

## 4. Navegação, Densidade & Acessibilidade (WCAG 2.2 AA/AAA)

- **Shell Responsivo:** Sidebar institucional no desktop (`>= 768px`) com atalho `Ctrl+K` (`CommandPalette`), `Breadcrumbs` contextuais no topo, sincronização de visão na URL (`?view=...`) e `BottomNavigation` no fluxo flex mobile (sem sobrepor rodapés de ação).
- **Tabelas Responsivas em DOM Único:** Listagens de Cultos, Membros e Livro-Caixa exibem colunas alinhadas no desktop e empilhamento compacto no mobile sem duplicar nós no DOM.
- **Modo Púlpito:** Alternância imediata de máscara monetária (`••••••••`) no topo e na tesouraria.
- **Movimento e Foco:** Anel `:focus-visible` universal de `2px` com offset e suporte integral a `@media (prefers-reduced-motion: reduce)`.
