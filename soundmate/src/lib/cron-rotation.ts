import { CRON_USER_BATCH_SIZE } from "@/lib/constants";

const CRON_TICK_MS = 5 * 60 * 1000;

/** Which batch slot to poll on this 5-minute cron tick (fair rotation). */
export function cronBatchSlot(nowMs = Date.now(), batchCount: number): number {
  if (batchCount <= 1) return 0;
  return Math.floor(nowMs / CRON_TICK_MS) % batchCount;
}

export function cronBatchOffset(
  totalUsers: number,
  nowMs = Date.now(),
): { offset: number; batchCount: number; slot: number; batchSize: number } {
  const batchSize = CRON_USER_BATCH_SIZE;
  const batchCount = Math.max(1, Math.ceil(totalUsers / batchSize));
  const slot = cronBatchSlot(nowMs, batchCount);
  const offset = slot * batchSize;
  return { offset, batchCount, slot, batchSize };
}