// Web Worker wrapper around the analyzer engine so propagation and routing never block the page.
import { createEngine } from './engine.ts'
import type { WorkerRequest, WorkerResponse } from './types.ts'

const ctx = self as unknown as {
  onmessage: ((event: MessageEvent<WorkerRequest>) => void) | null
  postMessage: (message: WorkerResponse, transfer?: Transferable[]) => void
}

let engine: ReturnType<typeof createEngine> | null = null

ctx.onmessage = (event) => {
  const msg = event.data
  try {
    if (msg.type === 'init') {
      engine = createEngine(msg.records)
      ctx.postMessage({ type: 'ready', total: engine.total, epochMin: engine.epochMin, epochMax: engine.epochMax })
    } else if (msg.type === 'compute') {
      if (!engine) throw new Error('Engine not initialised')
      const result = engine.compute(msg.id, msg.timeMs, msg.params, msg.src, msg.dst)
      ctx.postMessage(result, [result.positions.buffer, result.validMask.buffer, result.edges.buffer])
    }
  } catch (error) {
    ctx.postMessage({ type: 'error', message: error instanceof Error ? error.message : String(error) })
  }
}
