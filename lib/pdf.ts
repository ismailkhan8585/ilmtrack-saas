import { renderToBuffer } from "@react-pdf/renderer";

export async function renderPdfToBuffer(
  document: Parameters<typeof renderToBuffer>[0]
): Promise<Buffer> {
  const buffer = await renderToBuffer(document);
  return Buffer.from(buffer);
}
