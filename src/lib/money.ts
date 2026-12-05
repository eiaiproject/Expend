export const MAX_AMOUNT = 999_999_999_999

// Accept only well-formed Indonesian/English grouping; never silently round rupiah.
function toNumber(raw: string): number {
  if (/^\d+$/.test(raw)) return Number(raw)
  if (/^\d{1,3}(?:\.\d{3})+(?:,\d{1,2})?$/.test(raw)) {
    return Number(raw.replaceAll('.', '').replace(',', '.'))
  }
  if (/^\d{1,3}(?:,\d{3})+(?:\.\d{1,2})?$/.test(raw)) {
    return Number(raw.replaceAll(',', ''))
  }
  if (/^\d+[.,]\d{1,2}$/.test(raw)) return Number(raw.replace(',', '.'))
  return Number.NaN
}

export function parseAmount(input: string): number | null {
  const value = input.trim().toLowerCase().replace(/^(?:rp|idr)\.?\s*/, '')
  const suffix = /^(\d[\d.,]*)\s*(rb|ribu|k|jt|juta)$/.exec(value)
  const base = toNumber(suffix?.[1] ?? value)
  let multiplier = 1
  if (suffix) multiplier = ['jt', 'juta'].includes(suffix[2]) ? 1_000_000 : 1_000
  const amount = base * multiplier
  // Allow harmless floating point noise in decimal multipliers, not fractional rupiah.
  const rounded = Math.round(amount)
  return Number.isSafeInteger(rounded) && Math.abs(amount - rounded) <= 1e-7
    ? rounded : null
}

const numberFormatter = new Intl.NumberFormat('id-ID')

export const HIDDEN_AMOUNT = '•••••'

export function formatIDR(value: number, hidden = false): string {
  return hidden ? HIDDEN_AMOUNT : `Rp ${numberFormatter.format(value)}`
}

export function formatSignedPercent(value: number): string {
  const rounded = Math.round(value)
  return `${rounded > 0 ? '+' : ''}${rounded}%`
}
