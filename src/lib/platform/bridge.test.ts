import { describe, expect, it } from 'vitest';
import { inventorySchema } from './bridge';

const valid = {
  cpu: 'AMD Ryzen 9 7950X',
  cores: 16,
  os: 'Microsoft Windows 11 Home 10.0.22631',
  gpus: [{ name: 'NVIDIA GeForce RTX 4080', driver: '566.36' }],
  ramTotalGb: 64,
  ramSlots: [{ capacityGb: 32, speed: 5600 }, { capacityGb: 32, speed: 5600 }],
  drives: [{ model: 'Samsung SSD 990 PRO 2TB', sizeGb: 2048, interface: 'NVMe' }],
  board: 'ASUS PROART X670E',
  bios: 'AMI 2409',
  network: [{ name: 'Intel(R) Wi-Fi 6E AX211', linkMbps: 1200 }],
  displays: [{ resolution: '2160 x 3840', refreshHz: 60 }],
  collectedAt: new Date('2026-10-16T05:00:00Z').toISOString(),
};

describe('companion hardware inventory schema', () => {
  it('accepts a full companion inventory', () => {
    expect(inventorySchema.parse(valid)).toBeTruthy();
  });
  it('rejects an oversized string field', () => {
    expect(inventorySchema.safeParse({ ...valid, cpu: 'x'.repeat(121) }).success).toBe(false);
  });
  it('rejects more than 8 drives', () => {
    expect(inventorySchema.safeParse({ ...valid, drives: Array.from({ length: 9 }, (_, i) => ({ model: 'drive ' + i, sizeGb: 1, interface: null })) }).success).toBe(false);
  });
  it('rejects more than 16 memory slots', () => {
    expect(inventorySchema.safeParse({ ...valid, ramSlots: Array.from({ length: 17 }, () => ({ capacityGb: 8, speed: 4800 })) }).success).toBe(false);
  });
  it('rejects a missing collection timestamp', () => {
    const { collectedAt, ...rest } = valid;
    expect(inventorySchema.safeParse(rest).success).toBe(false);
  });
});
