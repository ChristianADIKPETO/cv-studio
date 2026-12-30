/// <reference types="vite/client" />

declare module 'mammoth/mammoth.browser.js' {
  interface MammothResult {
    value: string
    messages: unknown[]
  }
  interface Mammoth {
    convertToHtml(input: { arrayBuffer: ArrayBuffer }): Promise<MammothResult>
  }
  const mammoth: Mammoth
  export default mammoth
}
