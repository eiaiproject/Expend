import Dexie, { type Table } from 'dexie'
import { validateDraft } from './chatParser'

export interface Transaction {
  id?: number
  uuid?: string
  number: string
  date: string
  payee: string
  amount: number
  source: string
  note: string
  createdAt: number
}

interface RestoreSnapshot {
  key: 'latest'
  createdAt: number
  rows: Transaction[]
}

class ExpendDB extends Dexie {
  transactions!: Table<Transaction, number>
  snapshots!: Table<RestoreSnapshot, string>

  constructor() {
    super('expend')
    this.version(1).stores({
      transactions: '++id, number, date, amount, source, payee',
    })
    this.version(2).stores({
      transactions: '++id, &number, date, amount, source, payee, [date+source]',
    })
    this.version(3).stores({
      transactions: '++id, &number, &uuid, date, amount, source, payee, [date+source]',
      snapshots: 'key',
    }).upgrade((tx) => tx.table('transactions').toCollection().modify((row) => {
      row.uuid = crypto.randomUUID()
    }))
  }
}

export const db = new ExpendDB()

export function formatTransactionNumber(value: number): string {
  return `EXP-${String(value).padStart(6, '0')}`
}

export type TransactionDraft = Omit<Transaction, 'id' | 'uuid' | 'number' | 'createdAt'>
export type TransactionInput = Omit<Transaction, 'id' | 'createdAt'> & { createdAt?: number }

export function assertTransactionDraft(input: TransactionDraft): void {
  if (typeof input.date !== 'string' || typeof input.payee !== 'string' ||
      typeof input.source !== 'string' || typeof input.note !== 'string' ||
      typeof input.amount !== 'number') throw new Error('Tipe data transaksi tidak valid.')
  const errors = validateDraft({ ...input, raw: '', warnings: [] })
  if (Object.keys(errors).length) throw new Error(Object.values(errors).join(' '))
}

export function assertTransactionInput(input: TransactionInput): void {
  assertTransactionDraft(input)
  if (typeof input.number !== 'string' || !/^EXP-\d{6,}$/.test(input.number)) {
    throw new Error('Nomor transaksi tidak valid.')
  }
  if (input.uuid !== undefined && (typeof input.uuid !== 'string' ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(input.uuid))) {
    throw new Error('Identitas transaksi tidak valid.')
  }
  if (input.createdAt !== undefined && (!Number.isSafeInteger(input.createdAt) || input.createdAt < 0)) {
    throw new Error('Waktu pencatatan tidak valid.')
  }
}

export function createTransaction(input: TransactionDraft): Promise<Transaction> {
  assertTransactionDraft(input)
  return db.transaction('rw', db.transactions, async () => {
    const used = new Set(
      (await db.transactions.orderBy('number').uniqueKeys()).map(String),
    )
    let candidate = 1
    while (used.has(formatTransactionNumber(candidate))) candidate += 1
    const record: Transaction = {
      ...input,
      uuid: crypto.randomUUID(),
      number: formatTransactionNumber(candidate),
      createdAt: Date.now(),
    }
    const id = await db.transactions.add(record)
    return { ...record, id }
  })
}

export async function updateTransaction(id: number, input: TransactionDraft): Promise<void> {
  assertTransactionDraft(input)
  if (await db.transactions.update(id, input) !== 1) {
    throw new Error('Transaksi sudah dihapus atau tidak ditemukan.')
  }
}

export async function deleteTransaction(id: number): Promise<void> {
  await db.transactions.delete(id)
}

export async function replaceAllTransactions(rows: TransactionInput[]): Promise<void> {
  for (const row of rows) assertTransactionInput(row)
  await db.transaction('rw', db.transactions, db.snapshots, async () => {
    await db.snapshots.put({ key: 'latest', createdAt: Date.now(), rows: await db.transactions.toArray() })
    await db.transactions.clear()
    const seen = new Set<string>()
    const now = Date.now()
    const records: Transaction[] = []
    for (const row of rows) {
      if (seen.has(row.number)) {
        throw new Error(`Nomor transaksi ganda: ${row.number}`)
      }
      seen.add(row.number)
      const { number, date, payee, amount, source, note, uuid, createdAt } = row
      records.push({ number, date, payee, amount, source, note,
        uuid: uuid ?? crypto.randomUUID(), createdAt: createdAt ?? now })
    }
    await db.transactions.bulkAdd(records)
  })
}

export async function hasRestoreSnapshot(): Promise<boolean> {
  return Boolean(await db.snapshots.get('latest'))
}

export async function undoRestore(): Promise<number> {
  return db.transaction('rw', db.transactions, db.snapshots, async () => {
    const snapshot = await db.snapshots.get('latest')
    if (!snapshot) throw new Error('Cadangan pemulihan tidak tersedia.')
    const current = await db.transactions.toArray()
    await db.transactions.clear()
    await db.transactions.bulkAdd(snapshot.rows)
    await db.snapshots.put({ key: 'latest', createdAt: Date.now(), rows: current })
    return snapshot.rows.length
  })
}

export async function findDuplicate(input: TransactionDraft, excludeId?: number): Promise<boolean> {
  const normalize = (s: string) => s.trim().replace(/\s+/g, ' ').toLowerCase()
  const rows = await db.transactions.where('date').equals(input.date).toArray()
  return rows.some((row) => row.id !== excludeId && row.amount === input.amount &&
    normalize(row.payee) === normalize(input.payee) && normalize(row.source) === normalize(input.source))
}

function newestFirst(a: Transaction, b: Transaction): number {
  if (a.date !== b.date) return a.date < b.date ? 1 : -1
  return b.number.localeCompare(a.number)
}

function oldestFirst(a: Transaction, b: Transaction): number {
  if (a.date !== b.date) return a.date < b.date ? -1 : 1
  return a.number.localeCompare(b.number)
}

export async function getAllTransactions(): Promise<Transaction[]> {
  const items = await db.transactions.toArray()
  return items.sort(newestFirst)
}

export async function getTransactionsBetween(
  start: string,
  end: string,
): Promise<Transaction[]> {
  if (start > end) return []
  const items = await db.transactions.where('date').between(start, end, true, true).toArray()
  return items.sort(newestFirst)
}

export async function getTransactionsOnDate(date: string): Promise<Transaction[]> {
  const items = await db.transactions.where('date').equals(date).toArray()
  return items.sort(oldestFirst)
}

export async function getRecentTransactions(limit: number): Promise<Transaction[]> {
  const items = await db.transactions.orderBy('date').reverse().limit(limit).toArray()
  return items.sort(oldestFirst)
}

export function countTransactions(): Promise<number> {
  return db.transactions.count()
}

export async function getTransactionSources(): Promise<string[]> {
  const keys = await db.transactions.orderBy('source').uniqueKeys()
  return keys.map(String).sort()
}

export function getSortedTransactions(): Promise<Transaction[]> {
  return getAllTransactions()
}

export async function requestPersistence(): Promise<boolean | null> {
  if (!navigator.storage?.persist) return null
  try {
    if (await navigator.storage.persisted()) return true
    return await navigator.storage.persist()
  } catch {
    return false
  }
}

export async function storageEstimate(): Promise<{ usage: number; quota: number } | null> {
  if (!navigator.storage?.estimate) return null
  try {
    const estimate = await navigator.storage.estimate()
    return { usage: estimate.usage ?? 0, quota: estimate.quota ?? 0 }
  } catch {
    return null
  }
}
