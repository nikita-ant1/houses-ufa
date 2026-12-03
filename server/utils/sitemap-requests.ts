import { setTimeout as wait } from 'node:timers/promises';

const BATCH_SIZE = 2;
const BATCH_DELAY_MS = 10_000;

interface PendingRequest {
  run: () => Promise<void>;
  reject: (error: unknown) => void;
}

export function createSitemapRequestQueue() {
  const pending: PendingRequest[] = [];
  let running = false;
  let nextBatchAt = 0;
  let stopped: { error: unknown } | undefined;

  async function drain() {
    while (pending.length) {
      const delay = nextBatchAt - Date.now();
      if (delay > 0) await wait(delay);

      const batch = pending.splice(0, BATCH_SIZE);
      await Promise.all(batch.map(request => request.run()));
      nextBatchAt = Date.now() + BATCH_DELAY_MS;
    }

    running = false;
  }

  function request<T>(fetch: () => Promise<T>): Promise<T> {
    if (stopped) return Promise.reject(stopped.error);

    return new Promise((resolve, reject) => {
      pending.push({
        run: async () => {
          try {
            resolve(await fetch());
          } catch (error) {
            reject(error);
          }
        },
        reject,
      });

      if (!running) {
        running = true;
        queueMicrotask(drain);
      }
    });
  }

  function stop(error: unknown) {
    stopped = { error };
    for (const request of pending.splice(0)) request.reject(error);
  }

  return { request, stop };
}
