import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
vi.mock('server-only', () => ({}));
import { selectPage, saveRecord, deleteRecord, findRecord, listRecords } from '../lib/catalog';
import { emptyImage } from '../lib/model';

let dir: string;
beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'image-catalog-'));
  vi.stubEnv('CATALOG_PATH', join(dir, 'catalog.json'));
});
afterEach(() => { vi.unstubAllEnvs(); rmSync(dir, { recursive: true, force: true }); });

describe('catalog repository', () => {
  it('searches the complete catalogue before pagination, case-insensitively', () => {
    const page = selectPage(' COFFEE ', 0, 4);
    expect(page.total).toBe(1);
    expect(page.records.map(row => row.text)).toEqual(['Coffee']);
  });
  it('returns distinct records and correctly clamps the offset', () => {
    const pages = [0, 4, 8].map(skip => selectPage('', skip, 4));
    expect(new Set(pages.flatMap(page => page.records.map(row => row.id))).size).toBe(12);
    expect(selectPage('', 80, 4).skip).toBe(8);
    expect(selectPage('absent', 8, 4)).toMatchObject({ total: 0, skip: 0, records: [] });
  });
  it('adds a record, adjusts total and retains four rows per page', () => {
    expect(saveRecord({ ...emptyImage, id: 'new', text: 'Test image' }, true)).toBe(true);
    expect(selectPage('', 0, 4)).toMatchObject({ total: 13, records: expect.arrayContaining([expect.objectContaining({ id: 'new' })]) });
    expect(selectPage('', 0, 4).records).toHaveLength(4);
    expect(selectPage('', 12, 4).records).toHaveLength(1);
    expect(saveRecord({ ...emptyImage, id: 'new' }, true)).toBe(false);
  });
  it('updates the record for detail and search, and rejects unknown updates', () => {
    const row = findRecord('11')!;
    expect(saveRecord({ ...row, text: 'Renamed' }, false)).toBe(true);
    expect(findRecord('11')?.text).toBe('Renamed');
    expect(selectPage('Coffee', 0, 4).total).toBe(0);
    expect(selectPage('Renamed', 0, 4).total).toBe(1);
    expect(saveRecord({ ...row, id: 'unknown' }, false)).toBe(false);
  });
  it('deletes on the server and moves back from the emptied last page', () => {
    saveRecord({ ...emptyImage, id: 'new', text: 'New' }, true);
    const last = selectPage('', 12, 4).records[0];
    expect(deleteRecord(last.id)).toBe(true);
    expect(findRecord(last.id)).toBeNull();
    expect(deleteRecord(last.id)).toBe(false);
    expect(listRecords()).toHaveLength(12);
    expect(selectPage('', 12, 4).skip).toBe(8);
  });
});
