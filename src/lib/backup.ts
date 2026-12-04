import { assertTransactionInput, type Transaction, type TransactionInput } from './db'

export function serializeBackup(rows: Transaction[]): string {
  return JSON.stringify({
    format: 'expend-backup', version: 1, exportedAt: new Date().toISOString(),
    transactions: rows.map(({ id: _id, ...row }) => row),
  }, null, 2)
}

export function parseBackup(text: string): TransactionInput[] {
  const data = JSON.parse(text)
  if (!data || data.format !== 'expend-backup' || data.version !== 1 || !Array.isArray(data.transactions)) {
    throw new Error('Format atau versi backup JSON tidak didukung.')
  }
  const seen = new Set<string>()
  const uuids = new Set<string>()
  return data.transactions.map((row: TransactionInput) => {
    if (!row || typeof row !== 'object') throw new Error('Baris backup tidak valid.')
    assertTransactionInput(row)
    if (seen.has(row.number) || (row.uuid && uuids.has(row.uuid))) {
      throw new Error('Identitas transaksi ganda pada backup.')
    }
    seen.add(row.number)
    if (row.uuid) uuids.add(row.uuid)
    const { number, date, payee, amount, source, note, uuid, createdAt } = row
    return { number, date, payee, amount, source, note, uuid, createdAt }
  })
}

export function downloadBackup(rows: Transaction[], filename: string): void {
  const url = URL.createObjectURL(new Blob([serializeBackup(rows)], { type: 'application/json' }))
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 2000)
}
