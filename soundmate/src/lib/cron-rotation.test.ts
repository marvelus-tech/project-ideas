import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { cronBatchOffset, cronBatchSlot } from "@/lib/cron-rotation";

describe("cron rotation", () => {
  it("advances slot each 5-minute tick", () => {
    const t0 = 0;
    const t1 = 5 * 60 * 1000;
    assert.equal(cronBatchSlot(t0, 4), 0);
    assert.equal(cronBatchSlot(t1, 4), 1);
  });

  it("offsets into the user list", () => {
    const { offset, batchCount } = cronBatchOffset(250, 0);
    assert.equal(batchCount, 3);
    assert.equal(offset, 0);
    const { offset: off1 } = cronBatchOffset(250, 5 * 60 * 1000);
    assert.equal(off1, 100);
  });
});