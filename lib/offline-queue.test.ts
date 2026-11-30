import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import {
  enqueueOfflineOperation,
  listPendingOperations,
  flushOfflineQueue,
  _resetOfflineQueueForTests,
} from './offline-queue'

describe('offline-queue Web (FIFO + Idempotency-Key)', () => {
  const originalFetch = global.fetch

  beforeEach(() => {
    _resetOfflineQueueForTests()
  })

  afterEach(() => {
    global.fetch = originalFetch
  })

  it('enfileira operações offline e sincroniza em ordem FIFO usando id como Idempotency-Key', async () => {
    const op1 = await enqueueOfflineOperation({
      url: '/api/proxy/cultos/1/dizimos',
      method: 'POST',
      body: { valor: 100 },
      description: 'Dízimo 1',
    })
    const op2 = await enqueueOfflineOperation({
      url: '/api/proxy/cultos/1/ofertas',
      method: 'POST',
      body: { valor: 50 },
      description: 'Oferta 1',
    })

    expect(await listPendingOperations()).toHaveLength(2)

    const sentKeys: string[] = []
    global.fetch = vi.fn().mockImplementation((_url: string, init?: RequestInit) => {
      const headers = init?.headers as Record<string, string>
      sentKeys.push(headers['Idempotency-Key'])
      return Promise.resolve(new Response(JSON.stringify({ ok: true }), { status: 201 }))
    }) as unknown as typeof fetch

    const result = await flushOfflineQueue()
    expect(result).toEqual({ synced: 2, failed: 0 })
    expect(sentKeys).toEqual([op1.id, op2.id])
    expect(await listPendingOperations()).toHaveLength(0)
  })

  it('aplica lock contra flush concorrente retornando a mesma promise em voo', async () => {
    await enqueueOfflineOperation({
      url: '/api/proxy/cultos/1/dizimos',
      method: 'POST',
      body: { valor: 200 },
      description: 'Dízimo concorrente',
    })

    let resolveFetch!: (value: Response) => void
    const fetchMock = vi.fn().mockImplementation(
      () =>
        new Promise<Response>((resolve) => {
          resolveFetch = resolve
        }),
    )
    global.fetch = fetchMock as unknown as typeof fetch

    const p1 = flushOfflineQueue()
    const p2 = flushOfflineQueue()

    await vi.waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1))
    resolveFetch(new Response(JSON.stringify({ ok: true }), { status: 201 }))

    const [r1, r2] = await Promise.all([p1, p2])
    expect(r1).toEqual({ synced: 1, failed: 0 })
    expect(r2).toEqual({ synced: 1, failed: 0 })
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('marca status ERRO em 4xx, CONFLITO em 409 e ignora itens não pendentes no próximo flush', async () => {
    await enqueueOfflineOperation({
      url: '/api/proxy/membros',
      method: 'POST',
      body: { nome: 'Inválido' },
      description: 'Erro de validação 422',
    })
    await enqueueOfflineOperation({
      url: '/api/proxy/cultos/1/fechar',
      method: 'POST',
      description: 'Conflito 409',
    })

    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ message: 'Dados inválidos' }), { status: 422 }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ message: 'Culto já conferido' }), { status: 409 }),
      )
    global.fetch = fetchMock as unknown as typeof fetch

    const firstFlush = await flushOfflineQueue()
    expect(firstFlush).toEqual({ synced: 0, failed: 2 })

    const pending = await listPendingOperations()
    expect(pending).toHaveLength(2)
    expect(pending[0].status).toBe('ERRO')
    expect(pending[0].lastError).toBe('Dados inválidos')
    expect(pending[1].status).toBe('CONFLITO')
    expect(pending[1].lastError).toBe('Culto já conferido')

    const secondFlush = await flushOfflineQueue()
    expect(secondFlush).toEqual({ synced: 0, failed: 0 })
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })

  it('incrementa retryCount em falha de rede mantendo status PENDENTE para próxima tentativa', async () => {
    await enqueueOfflineOperation({
      url: '/api/proxy/cultos/1/ofertas',
      method: 'POST',
      body: { valor: 75 },
      description: 'Oferta offline',
    })

    global.fetch = vi
      .fn()
      .mockRejectedValue(new TypeError('Failed to fetch')) as unknown as typeof fetch

    const result = await flushOfflineQueue()
    expect(result).toEqual({ synced: 0, failed: 1 })

    const [op] = await listPendingOperations()
    expect(op.status).toBe('PENDENTE')
    expect(op.retryCount).toBe(1)
    expect(op.lastError).toContain('Failed to fetch')
  })

  it('persiste, lista, atualiza e remove operações quando IndexedDB está disponível', async () => {
    const storeMap = new Map<string, unknown>()
    const fakeStore = {
      put: (val: { id: string }) => {
        storeMap.set(val.id, val)
      },
      delete: (id: string) => {
        storeMap.delete(id)
      },
      getAll: () => {
        const req: { result: unknown[]; onsuccess?: () => void; onerror?: () => void } = {
          result: Array.from(storeMap.values()),
        }
        queueMicrotask(() => req.onsuccess?.())
        return req
      },
    }
    const fakeDb = {
      objectStoreNames: { contains: () => false },
      createObjectStore: vi.fn(),
      transaction: () => {
        const tx: {
          objectStore: () => typeof fakeStore
          oncomplete?: () => void
          onerror?: () => void
        } = {
          objectStore: () => fakeStore,
        }
        queueMicrotask(() => tx.oncomplete?.())
        return tx
      },
      close: vi.fn(),
    }
    const fakeIndexedDb = {
      open: () => {
        const req: {
          result: typeof fakeDb
          onupgradeneeded?: () => void
          onsuccess?: () => void
          onerror?: () => void
        } = { result: fakeDb }
        queueMicrotask(() => {
          req.onupgradeneeded?.()
          req.onsuccess?.()
        })
        return req
      },
    }

    vi.stubGlobal('indexedDB', fakeIndexedDb)
    try {
      const op = await enqueueOfflineOperation({
        url: '/api/proxy/membros',
        method: 'POST',
        body: { nome: 'Maria' },
        description: 'Cadastro via IDB',
      })
      expect(await listPendingOperations()).toHaveLength(1)

      global.fetch = vi
        .fn()
        .mockResolvedValueOnce(
          new Response(JSON.stringify({ message: 'Erro IDB' }), { status: 400 }),
        )
        .mockResolvedValueOnce(new Response(JSON.stringify({ ok: true }), { status: 201 })) as unknown as typeof fetch

      await flushOfflineQueue()
      const [errored] = await listPendingOperations()
      expect(errored.status).toBe('ERRO')

      const op2 = await enqueueOfflineOperation({
        url: '/api/proxy/membros',
        method: 'POST',
        body: { nome: 'José' },
        description: 'Cadastro 2 via IDB',
      })
      expect(await listPendingOperations()).toHaveLength(2)

      await flushOfflineQueue()
      const remaining = await listPendingOperations()
      expect(remaining.map((i) => i.id)).toEqual([op.id])
      expect(remaining.find((i) => i.id === op2.id)).toBeUndefined()
    } finally {
      vi.unstubAllGlobals()
    }
  })
})
