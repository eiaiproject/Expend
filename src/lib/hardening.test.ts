import { describe, expect, it } from 'vitest'
import { parseChat } from './chatParser'
import { parseAmount } from './money'
import { canonicalSource, matchSourceAt } from './sources'
import { parseReceipt } from './receiptParser'

const today = '2026-11-15'

describe('audit regression: parser correctness', () => {
  it.each([['Kopi Rp 50 rb BCA', 50000], ['Belanja Rp 2 juta Mandiri', 2000000], ['Sewa 1,5 jt BCA', 1500000]])(
    'parses combined currency prefix and suffix: %s', (input, expected) => {
      expect(parseChat(input, today).amount).toBe(expected)
    },
  )
  it('flags ambiguity without silently claiming certainty', () => {
    expect(parseChat('Toko 10 BCA 50000 Mandiri', today).warnings.join(' ')).toContain('beberapa pasangan')
  })
  it.each(['1,,000', '1.2.345', '100.5', '1 2', '1.234,56'])('rejects malformed or fractional amount %s', (input) => {
    expect(parseAmount(input)).toBeNull()
  })
  it('does not resolve inherited object properties', () => {
    expect(canonicalSource('constructor')).toBe('constructor')
    expect(matchSourceAt(['constructor'], 0)).toBeNull()
  })
  it('parses ISO dates without partial matching', () => {
    expect(parseReceipt('Transfer Berhasil\nTanggal 2026-11-14\nPenerima: Toko\nNominal Rp 50000', today).date).toBe('2026-11-14')
  })
  it('does not infer Mandiri solely from the destination', () => {
    expect(parseReceipt('Transfer Berhasil\nPenerima: Toko\nBank Mandiri\nNominal Rp 50000', today).bank).toBeNull()
  })
  it('warns about unsuccessful status and prefers explicit total debit', () => {
    const result = parseReceipt('BCA\nStatus: Pending\nBeneficiary Name Toko\nTransfer Amount Rp 100.000\nTotal Debit Rp 102.500', today)
    expect(result.amount).toBe(102500)
    expect(result.warnings.join(' ')).toContain('Status bukti bukan transaksi berhasil')
  })
})
