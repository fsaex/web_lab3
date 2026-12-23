import 'server-only';
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { randomUUID } from 'node:crypto';
import seed from '../data/seed.json';
import type { ImageRecord } from './model';

// A small server-side repository for this teaching project. The generator
// does not have a catalogue endpoint. The JSON database is not sent to clients.
function file() {
  return resolve(process.env.CATALOG_PATH || 'data/catalog.json');
}

export function listRecords(): ImageRecord[] {
  const path = file();
  return existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : seed.map(row => ({ ...row }));
}

export function findRecord(id: string) {
  return listRecords().find(row => row.id === id) ?? null;
}

function writeRecords(rows: ImageRecord[]) {
  const path = file();
  mkdirSync(dirname(path), { recursive: true });
  // Synchronous read/modify/atomic rename within one Node process.
  const tmp = path + '.' + randomUUID() + '.tmp';
  writeFileSync(tmp, JSON.stringify(rows, null, 2), 'utf8');
  renameSync(tmp, path);
}

export function saveRecord(record: ImageRecord, isNew: boolean): boolean {
  const rows = listRecords();
  const index = rows.findIndex(row => row.id === record.id);
  if (isNew ? index !== -1 : index === -1) return false;
  if (isNew) rows.unshift(record);
  else rows[index] = record;
  writeRecords(rows);
  return true;
}

export function deleteRecord(id: string): boolean {
  const rows = listRecords();
  const next = rows.filter(row => row.id !== id);
  if (next.length === rows.length) return false;
  writeRecords(next);
  return true;
}

export function selectPage(query: string, skip: number, limit: number) {
  const normalized = query.trim().toLowerCase();
  // Filter the complete metadata catalogue BEFORE taking a page.
  const matching = listRecords().filter(row => row.text.toLowerCase().includes(normalized));
  const total = matching.length;
  const lastSkip = Math.max(0, Math.floor((total - 1) / limit) * limit);
  const actualSkip = Math.min(skip, lastSkip);
  return { records: matching.slice(actualSkip, actualSkip + limit), total, skip: actualSkip, limit, query: query.trim() };
}
