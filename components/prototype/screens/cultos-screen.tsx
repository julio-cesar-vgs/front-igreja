"use client"

import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { 
  Search, 
  Plus,
  Calendar,
  Users,
  ChevronRight,
} from "lucide-react"
import { cn } from "@/lib/utils"

interface CultosScreenProps {
  onNavigate: (screen: string, data?: Record<string, unknown>) => void
}

const cultosMock = [
  {
    id: "1",
    tema: "A Fe que Move Montanhas",
    dataHora: "20/04/2026 19:00",
    status: "AGENDADO",
    totalPessoas: null,
  },
  {
    id: "2",
    tema: "O Poder da Oracao",
    dataHora: "13/04/2026 19:00",
    status: "EM_ANDAMENTO",
    totalPessoas: 89,
  },
  {
    id: "3",
    tema: "Graca Abundante",
    dataHora: "06/04/2026 19:00",
    status: "FINALIZADO",
    totalPessoas: 124,
  },
  {
    id: "4",
    tema: "Amor Incondicional",
    dataHora: "30/03/2026 19:00",
    status: "FINALIZADO",
    totalPessoas: 98,
  },
]

const statusConfig = {
  AGENDADO: {
    label: "Agendado",
    className: "bg-muted text-muted-foreground border border-border/80",
  },
  EM_ANDAMENTO: {
    label: "Em Andamento",
    className:
      "bg-amber-50 text-amber-800 border border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30",
  },
  FINALIZADO: {
    label: "Finalizado",
    className:
      "bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30",
  },
} as const

export function CultosScreen({ onNavigate }: CultosScreenProps) {
  const [searchTerm, setSearchTerm] = useState("")
  const [filterStatus, setFilterStatus] = useState<string | null>(null)

  const filteredCultos = cultosMock.filter(culto => {
    const matchesSearch = culto.tema.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesFilter = !filterStatus || culto.status === filterStatus
    return matchesSearch && matchesFilter
  })

  return (
    <div className="min-h-full bg-background pb-24">
      {/* Header */}
      <header className="bg-card/95 backdrop-blur px-4 sm:px-6 pt-4 pb-4 border-b border-border/80 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">Cultos</h1>
            <Button
              type="button"
              size="sm"
              className="rounded-lg gap-1.5 transition-all duration-150 active:scale-[0.98]"
              onClick={() => onNavigate("novo-culto")}
            >
              <Plus aria-hidden="true" className="w-4 h-4" />
              Novo
            </Button>
          </div>

          {/* Busca */}
          <div className="relative">
            <label htmlFor="cultos-search" className="sr-only">
              Buscar culto por tema
            </label>
            <Search aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              id="cultos-search"
              placeholder="Buscar por tema..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 h-11 rounded-lg border-border/80 text-sm"
            />
          </div>

          {/* Filtros */}
          <div className="flex items-center gap-2 mt-3 overflow-x-auto pb-1">
            <Button
              type="button"
              variant={filterStatus === null ? "default" : "outline"}
              size="sm"
              aria-pressed={filterStatus === null}
              className="rounded-full text-xs whitespace-nowrap transition-all duration-150"
              onClick={() => setFilterStatus(null)}
            >
              Todos
            </Button>
            <Button
              type="button"
              variant={filterStatus === "EM_ANDAMENTO" ? "default" : "outline"}
              size="sm"
              aria-pressed={filterStatus === "EM_ANDAMENTO"}
              className="rounded-full text-xs whitespace-nowrap transition-all duration-150"
              onClick={() => setFilterStatus("EM_ANDAMENTO")}
            >
              Em Andamento
            </Button>
            <Button
              type="button"
              variant={filterStatus === "AGENDADO" ? "default" : "outline"}
              size="sm"
              aria-pressed={filterStatus === "AGENDADO"}
              className="rounded-full text-xs whitespace-nowrap transition-all duration-150"
              onClick={() => setFilterStatus("AGENDADO")}
            >
              Agendados
            </Button>
            <Button
              type="button"
              variant={filterStatus === "FINALIZADO" ? "default" : "outline"}
              size="sm"
              aria-pressed={filterStatus === "FINALIZADO"}
              className="rounded-full text-xs whitespace-nowrap transition-all duration-150"
              onClick={() => setFilterStatus("FINALIZADO")}
            >
              Finalizados
            </Button>
          </div>
        </div>
      </header>

      {/* Lista de Cultos */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 space-y-3">
        {filteredCultos.length === 0 ? (
          <div className="text-center py-12 rounded-xl border border-dashed border-border/80 bg-card/50">
            <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center mx-auto mb-3">
              <Calendar aria-hidden="true" className="w-6 h-6 text-muted-foreground" />
            </div>
            <p className="text-muted-foreground text-sm">Nenhum culto encontrado</p>
          </div>
        ) : (
          filteredCultos.map((culto) => {
            const status = statusConfig[culto.status as keyof typeof statusConfig] ?? {
              label: culto.status,
              className: "bg-muted text-muted-foreground",
            }

            return (
              <button
                key={culto.id}
                type="button"
                aria-label={`Abrir detalhes do culto ${culto.tema}`}
                onClick={() => onNavigate("culto-detalhe", { cultoId: culto.id })}
                className="w-full text-left rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Card
                  className={cn(
                    "rounded-xl border border-border/80 shadow-xs hover:border-primary/40 hover:shadow-sm transition-all duration-150 cursor-pointer active:scale-[0.99]",
                    culto.status === "EM_ANDAMENTO" && "border-l-4 border-l-amber-600"
                  )}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1.5">
                          <Badge className={cn("font-medium text-xs", status.className)}>
                            {status.label}
                          </Badge>
                        </div>
                        <h3 className="font-semibold text-foreground text-base mb-1 truncate">
                          {culto.tema}
                        </h3>
                        <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                          <div className="flex items-center gap-1.5">
                            <Calendar aria-hidden="true" className="w-4 h-4 shrink-0" />
                            <span className="font-mono tabular-nums text-xs">{culto.dataHora}</span>
                          </div>
                          {culto.totalPessoas !== null && (
                            <div className="flex items-center gap-1.5">
                              <Users aria-hidden="true" className="w-4 h-4 shrink-0" />
                              <span className="font-mono tabular-nums text-xs">{culto.totalPessoas} pessoas</span>
                            </div>
                          )}
                        </div>
                      </div>
                      <ChevronRight aria-hidden="true" className="w-5 h-5 text-muted-foreground flex-shrink-0 ml-2" />
                    </div>
                  </CardContent>
                </Card>
              </button>
            )
          })
        )}
      </div>
    </div>
  )
}
