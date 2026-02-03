import * as fs from "fs";

const { PDFParse } = require("pdf-parse");

export async function readPdfText(filePath: string): Promise<string> {
  const buffer = fs.readFileSync(filePath);

  const parser = new PDFParse({ data: buffer });
  const result = await parser.getText();
  await parser.destroy();

  return String(result?.text ?? "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}
