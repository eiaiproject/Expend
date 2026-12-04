import type { ReceiptResult } from './receiptParser'

interface OcrWorker {
  recognize: (image: Blob) => Promise<{ data: { text: string } }>
  terminate: () => Promise<unknown>
}

export type OcrPhase = 'Menyiapkan mesin OCR' | 'Membaca teks'
export type OcrFailureReason = 'engine' | 'image'

export class OcrFailure extends Error {
  reason: OcrFailureReason

  constructor(reason: OcrFailureReason) {
    super(reason)
    this.name = 'OcrFailure'
    this.reason = reason
  }
}

let workerPromise: Promise<OcrWorker> | null = null
let progressHandler: ((progress: number, phase: OcrPhase) => void) | null = null
let jobSequence = 0
let activeJob = 0
let abortJob: (() => void) | null = null

export const MAX_RECEIPT_BYTES = 20_000_000
const MAX_RECEIPT_PIXELS = 40_000_000

async function getWorker(): Promise<OcrWorker> {
  if (workerPromise) return workerPromise

  const pending = (async () => {
    const { createWorker } = await import('tesseract.js')
    return (await createWorker('ind+eng', 1, {
      langPath: '/tessdata',
      gzip: false,
      workerPath: '/tesseract-worker.min.js',
      corePath: '/tesseract-core',
      workerBlobURL: false,
      logger: (message: { status: string; progress: number }) => {
        if (workerPromise !== pending) return
        if (message.status === 'recognizing text') {
          progressHandler?.(message.progress, 'Membaca teks')
        } else {
          progressHandler?.(0, 'Menyiapkan mesin OCR')
        }
      },
    })) as unknown as OcrWorker
  })()

  workerPromise = pending
  void pending.catch(() => {
    if (workerPromise === pending) workerPromise = null
  })
  return pending
}

async function shrink(file: Blob): Promise<Blob> {
  try {
    if (typeof createImageBitmap !== 'function') return file
    const bitmap = await createImageBitmap(file)
    if (bitmap.width * bitmap.height > MAX_RECEIPT_PIXELS) {
      bitmap.close()
      throw new OcrFailure('image')
    }
    const longest = Math.max(bitmap.width, bitmap.height)
    if (longest <= 1600 && file.size < 3_000_000) {
      bitmap.close()
      return file
    }
    const scale = Math.min(1, 1600 / longest)
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(bitmap.width * scale)
    canvas.height = Math.round(bitmap.height * scale)
    const context = canvas.getContext('2d')
    if (!context) {
      bitmap.close()
      return file
    }
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    bitmap.close()
    const resized = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/jpeg', 0.92),
    )
    return resized ?? file
  } catch (error) {
    if (error instanceof OcrFailure) throw error
    return file
  }
}

export async function readReceipt(
  file: File,
  onProgress: (progress: number, phase: OcrPhase) => void,
): Promise<ReceiptResult> {
  if (!file.type.startsWith('image/') || !file.size || file.size > MAX_RECEIPT_BYTES) {
    throw new OcrFailure('image')
  }
  if (activeJob) throw new OcrFailure('engine')
  const job = ++jobSequence
  activeJob = job
  progressHandler = onProgress
  let timer: ReturnType<typeof setTimeout> | undefined
  let stage: OcrFailureReason = 'engine'
  const cancelled = new Promise<never>((_, reject) => {
    abortJob = () => reject(new OcrFailure('image'))
  })
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new OcrFailure(stage)), 120_000)
  })
  const assertActive = () => {
    if (activeJob !== job) throw new OcrFailure('image')
  }
  const work = async () => {
    const { parseReceipt } = await import('./receiptParser')
    assertActive()
    const worker = await getWorker()
    assertActive()
    stage = 'image'
    onProgress(0.02, 'Membaca teks')
    const image = await shrink(file)
    assertActive()
    const { data } = await worker.recognize(image)
    assertActive()
    return parseReceipt(data.text)
  }
  try {
    return await Promise.race([work(), cancelled, timeout])
  } catch (error) {
    if (activeJob === job) void cancelOcr()
    throw error instanceof OcrFailure ? error : new OcrFailure(stage)
  } finally {
    clearTimeout(timer)
    if (activeJob === job) {
      activeJob = 0
      progressHandler = null
      abortJob = null
    }
  }
}

export async function cancelOcr(): Promise<void> {
  const abort = abortJob
  abortJob = null
  activeJob = 0
  progressHandler = null
  const pending = workerPromise
  workerPromise = null
  abort?.()
  if (!pending) return
  try {
    const worker = await pending
    await worker.terminate()
  } catch {
    // Worker gagal dibuat: tidak ada yang perlu dihentikan.
  }
}
