import React, { useEffect, useRef, useState } from "react";
import { Loader2, AlertCircle, ExternalLink, Download } from "lucide-react";

interface PdfCertificateViewerProps {
  pdfUrl: string;
  verifiedId: string;
  hideControlsBar?: boolean;
}

export const normalizePdfUrl = (rawPath: string): string => {
  const trimmed = rawPath.trim();
  if (!trimmed) return "";

  if (/^https?:\/\//i.test(trimmed)) {
    return encodeURI(trimmed);
  }

  const base = import.meta.env.BASE_URL || "/";
  const cleanBase = base.endsWith("/") ? base.slice(0, -1) : base;
  const cleanPath = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  return encodeURI(`${cleanBase}${cleanPath}`);
};

export const triggerPdfDownload = async (url: string, filename: string): Promise<void> => {
  const normalized = normalizePdfUrl(url);
  try {
    const response = await fetch(normalized);
    const contentType = response.headers.get("content-type") || "";
    if (!response.ok || contentType.includes("text/html")) {
      throw new Error(`HTTP ${response.status} (${contentType || "unknown content-type"})`);
    }

    const blob = await response.blob();
    const blobUrl = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = blobUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
  } catch (err) {
    console.warn("PDF download fallback triggered:", { url: normalized, error: err });
    window.open(normalized, "_blank", "noopener,noreferrer");
  }
};

export const PdfCertificateViewer: React.FC<PdfCertificateViewerProps> = ({
  pdfUrl,
  verifiedId,
  hideControlsBar = false,
}) => {
  const normalizedUrl = normalizePdfUrl(pdfUrl);
  const iframeSrc = normalizedUrl ? `${normalizedUrl}#view=FitH` : "";

  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<boolean>(false);
  const [canRenderIframe, setCanRenderIframe] = useState<boolean>(false);
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    let isCancelled = false;

    const clearLoadTimeout = () => {
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
    };

    const verifyAndLoadPdf = async () => {
      if (!normalizedUrl) {
        setLoading(false);
        setError(true);
        setCanRenderIframe(false);
        return;
      }

      setLoading(true);
      setError(false);
      setCanRenderIframe(false);

      try {
        const res = await fetch(normalizedUrl, { method: "GET" });
        const contentType = res.headers.get("content-type") || "";
        const buffer = await res.arrayBuffer();
        const byteLength = buffer.byteLength;
        const first8Bytes = Array.from(new Uint8Array(buffer.slice(0, 8)))
          .map((b) =>
            b >= 32 && b <= 126
              ? String.fromCharCode(b)
              : `\\x${b.toString(16).padStart(2, "0")}`
          )
          .join("");
        const isPdfSignature = first8Bytes.startsWith("%PDF-");

        if (!res.ok || !isPdfSignature) {
          console.warn("PDF preview failed to resolve:", {
            url: normalizedUrl,
            status: res.status,
            contentType,
            byteLength,
            first8Bytes,
          });
          if (!isCancelled) {
            setError(true);
            setLoading(false);
          }
          return;
        }

        if (!isCancelled) {
          setCanRenderIframe(true);
          timeoutRef.current = window.setTimeout(() => {
            if (!isCancelled) {
              console.warn("PDF preview load timed out:", { url: normalizedUrl });
              setError(true);
              setLoading(false);
            }
          }, 10000);
        }
      } catch (err) {
        console.warn("PDF preview request failed:", {
          url: normalizedUrl,
          error: err,
        });
        if (!isCancelled) {
          setError(true);
          setLoading(false);
        }
      }
    };

    verifyAndLoadPdf();

    return () => {
      isCancelled = true;
      clearLoadTimeout();
    };
  }, [normalizedUrl]);

  const handleIframeLoad = () => {
    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    setLoading(false);
  };

  const handleIframeError = () => {
    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    console.warn("PDF iframe failed to load:", { url: iframeSrc });
    setError(true);
    setLoading(false);
  };

  return (
    <div className="w-full relative flex flex-col items-center">
      {/* Controls Bar */}
      {!hideControlsBar && (
        <div className="w-full flex flex-wrap items-center justify-between gap-2 pb-3 px-1 text-xs sm:text-sm text-white/70">
          <div className="flex items-center gap-2">
            <span className="inline-block w-2 h-2 rounded-full bg-cyber-500 animate-pulse"></span>
            <span className="font-mono text-white/90">ID: {verifiedId}</span>
          </div>

          <div className="flex items-center gap-2">
            <a
              href={normalizedUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-muted/70 hover:bg-muted text-white/90 text-xs font-medium border border-muted/60 transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Open PDF</span>
            </a>
            <button
              type="button"
              onClick={() => triggerPdfDownload(normalizedUrl, `${verifiedId}.pdf`)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-cyber-500/20 hover:bg-cyber-500/30 text-cyber-400 text-xs font-medium border border-cyber-500/30 transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download PDF</span>
            </button>
          </div>
        </div>
      )}

      {/* PDF Viewport Container */}
      <div className="w-full h-[70vh] max-h-[70vh] min-h-[360px] bg-[#0d0d0d] rounded-lg border border-[#262626] overflow-hidden relative flex items-center justify-center">
        {/* Loading Spinner State */}
        {loading && !error && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-black/80 backdrop-blur-sm gap-3">
            <Loader2 className="w-8 h-8 sm:w-10 sm:h-10 text-cyber-500 animate-spin" />
            <p className="text-white/80 text-xs sm:text-sm font-medium">
              Loading verified certificate...
            </p>
          </div>
        )}

        {/* Fallback Error State */}
        {error ? (
          <div className="flex flex-col items-center justify-center p-6 text-center max-w-md my-8">
            <AlertCircle className="w-10 h-10 text-cyber-400 mb-3" />
            <p className="text-white font-medium mb-1">Preview Notice</p>
            <p className="text-white/70 text-xs sm:text-sm mb-4">
              Unable to render preview on this device. You can still view or download your official certificate using the buttons below.
            </p>
            <div className="flex flex-wrap gap-2 justify-center">
              <a
                href={normalizedUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-cyber-500 text-white text-xs font-medium hover:bg-cyber-600 transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Open PDF
              </a>
              <button
                type="button"
                onClick={() => triggerPdfDownload(normalizedUrl, `${verifiedId}.pdf`)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-muted text-white text-xs font-medium hover:bg-muted/80 border border-muted/50 transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                Download PDF
              </button>
            </div>
          </div>
        ) : (
          canRenderIframe && (
            <iframe
              key={iframeSrc}
              src={iframeSrc}
              title={`Certificate ${verifiedId}`}
              onLoad={handleIframeLoad}
              onError={handleIframeError}
              className="w-full h-full border-0 bg-[#0d0d0d]"
            />
          )
        )}
      </div>
    </div>
  );
};

export default PdfCertificateViewer;
