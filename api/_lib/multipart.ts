import Busboy from "busboy";
import type { VercelRequest } from "@vercel/node";
import { MAX_PDF_BYTES } from "./supabase.js";

export interface ParsedMultipart {
  fields: Record<string, string>;
  file?: {
    filename: string;
    mimeType: string;
    buffer: Buffer;
  };
}

export function parseMultipartForm(req: VercelRequest): Promise<ParsedMultipart> {
  return new Promise((resolve, reject) => {
    const contentType = req.headers["content-type"] || "";
    if (!contentType.includes("multipart/form-data")) {
      reject(new Error("Expected multipart/form-data request"));
      return;
    }

    const busboy = Busboy({
      headers: req.headers,
      limits: {
        fileSize: MAX_PDF_BYTES + 1024, // allow slight overhead to return clean 400 message
        files: 1,
        fields: 10,
      },
    });

    const fields: Record<string, string> = {};
    let fileResult: ParsedMultipart["file"] | undefined;
    let fileTooLarge = false;

    busboy.on("field", (name, value) => {
      fields[name] = value;
    });

    busboy.on("file", (_name, stream, info) => {
      const chunks: Buffer[] = [];
      stream.on("data", (chunk: Buffer) => {
        chunks.push(chunk);
      });
      stream.on("limit", () => {
        fileTooLarge = true;
      });
      stream.on("end", () => {
        const buffer = Buffer.concat(chunks);
        if (buffer.length > 0 || info.filename) {
          fileResult = {
            filename: info.filename || "certificate.pdf",
            mimeType: info.mimeType || "application/pdf",
            buffer,
          };
        }
      });
    });

    busboy.on("error", (err) => reject(err));
    busboy.on("finish", () => {
      if (fileTooLarge) {
        reject(new Error("PDF exceeds the 10 MB maximum file size."));
        return;
      }
      resolve({ fields, file: fileResult });
    });

    req.pipe(busboy);
  });
}
