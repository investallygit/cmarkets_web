import type { DemoDataAction, DemoDataDto } from '@/shared/api/contracts'

/** The line under the counts: the action running, or how the last one ended; null before any. */
export type DemoDataLine =
  | { kind: 'running'; action: DemoDataAction; at: string }
  | { kind: 'done'; action: DemoDataAction; at: string }
  | { kind: 'failed'; action: DemoDataAction; at: string; error: string }

export function demoDataLine(status: DemoDataDto): DemoDataLine | null {
  if (status.running) {
    return { kind: 'running', action: status.running.action, at: status.running.startedAt }
  }
  const last = status.last
  if (!last?.finishedAt) return null
  return last.succeeded
    ? { kind: 'done', action: last.action, at: last.finishedAt }
    : { kind: 'failed', action: last.action, at: last.finishedAt, error: last.error ?? '' }
}

/**
 * Which buttons the Admin may press: none while an action runs or where the server names a
 * blocker; "remove" only while some of the demo is there; "restore" always (it starts over).
 */
export function demoDataOffers(status: DemoDataDto): Record<DemoDataAction, boolean> {
  const open = status.blocker === null && status.running === null
  return { restore: open, remove: open && status.present }
}
