export type ImportFormat = 'pdf' | 'docx' | 'txt'

export interface ImportedDocument {
  text: string
  name: string
  format: ImportFormat
}

function formatOf(file: File): ImportFormat | null {
  const name = file.name.toLowerCase()
  if (name.endsWith('.pdf')) return 'pdf'
  if (name.endsWith('.docx')) return 'docx'
  if (name.endsWith('.txt') || file.type === 'text/plain') return 'txt'
  return null
}

function decodeEntities(html: string): string {
  const textarea = document.createElement('textarea')
  textarea.innerHTML = html
  return textarea.value
}

async function readPdf(file: File): Promise<string> {
  const pdfjs = await import('pdfjs-dist')
  const worker = await import('pdfjs-dist/build/pdf.worker.min.mjs?url')
  pdfjs.GlobalWorkerOptions.workerSrc = worker.default

  const data = new Uint8Array(await file.arrayBuffer())
  const document = await pdfjs.getDocument({ data }).promise
  const pages: string[] = []

  for (let pageNumber = 1; pageNumber <= document.numPages; pageNumber += 1) {
    const page = await document.getPage(pageNumber)
    const content = await page.getTextContent()
    const text = content.items
      .map((item) => ('str' in item ? item.str : ''))
      .join(' ')
    pages.push(text)
  }

  return pages.join('\n\n')
}

async function readDocx(file: File): Promise<string> {
  const module = await import('mammoth/mammoth.browser.js')
  const result = await module.default.convertToHtml({ arrayBuffer: await file.arrayBuffer() })
  const html = result.value
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(?:p|div|li|h[1-6]|tr)>/gi, '\n')
    .replace(/<li[^>]*>/gi, '• ')
    .replace(/<[^>]+>/g, '')

  return decodeEntities(html).replace(/\n{3,}/g, '\n\n').trim()
}

/** Extrait le texte d'un CV PDF, Word (.docx) ou texte brut, entièrement dans le navigateur. */
export async function readCVFile(file: File): Promise<ImportedDocument> {
  const format = formatOf(file)
  if (!format) throw new Error(`Unsupported file: ${file.name}`)

  let text: string
  try {
    if (format === 'pdf') text = await readPdf(file)
    else if (format === 'docx') text = await readDocx(file)
    else text = await file.text()
  } catch (error) {
    throw new Error(`Could not read ${file.name}: ${error instanceof Error ? error.message : String(error)}`)
  }

  const cleaned = text.replace(/\r\n/g, '\n').replace(/[ \t]+/g, ' ').trim()
  if (!cleaned) throw new Error(`No text found in ${file.name}`)

  return { text: cleaned, name: file.name, format }
}
