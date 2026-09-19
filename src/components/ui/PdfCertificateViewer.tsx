import React, { useEffect, useRef, useState } from "react";
import * as pdfjsLib from "pdfjs-dist";
import pdfjsWorker from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import { Loader2, AlertCircle, ExternalLink, Download, ZoomIn, ZoomOut, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

// Set worker source for pdfjs
pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker;

interface PdfCertificateViewerProps {
  pdfUrl: string;
  verifiedId: string;
}

export const PdfCertificateViewer: React.FC<PdfCertificateViewerProps> = ({
  pdfUrl,
  verifiedId,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [scaleMultiplier, setScaleMultiplier] = useState<number>(1.0);

  // References to keep track of active tasks for cancellation
  const activeRenderTaskRef = useRef<pdfjsLib.RenderTask | null>(null);
  const activePdfDocRef = useRef<pdfjsLib.PDFDocumentProxy | null>(null);

  useEffect(() => {
    let isCancelled = false;

    const renderPdf = async () => {
      if (!pdfUrl) return;

      setLoading(true);
      setError(null);

      // Cancel any ongoing render task before starting a new one
      if (activeRenderTaskRef.current) {
        try {
          activeRenderTaskRef.current.cancel();
        } catch {
          // ignore cancel error
        }
        activeRenderTaskRef.current = null;
      }

      // Destroy previous document instance if existing
      if (activePdfDocRef.current) {
        try {
          await activePdfDocRef.current.destroy();
        } catch {
          // ignore destroy error
        }
        activePdfDocRef.current = null;
      }

      try {
        const loadingTask = pdfjsLib.getDocument(pdfUrl);
        const pdf = await loadingTask.promise;

        if (isCancelled) {
          pdf.destroy();
          return;
        }

        activePdfDocRef.current = pdf;
        const page = await pdf.getPage(1);

        if (isCancelled) return;

        const canvas = canvasRef.current;
        const container = containerRef.current;

        if (!canvas || !container) return;

        const context = canvas.getContext("2d", { alpha: false });
        if (!context) throw new Error("Canvas 2D context unavailable");

        // Determine container width for responsive scaling
        const containerWidth = container.clientWidth || 800;
        const unscaledViewport = page.getViewport({ scale: 1.0 });

        // Calculate scale to fit container width seamlessly
        const baseFitScale = containerWidth / unscaledViewport.width;
        const finalDisplayScale = baseFitScale * scaleMultiplier;

        // Apply high-DPI / Retina pixel ratio for ultra-sharp text and graphics
        const pixelRatio = window.devicePixelRatio || 1;
        const renderScale = finalDisplayScale * Math.max(pixelRatio, 1.5);

        const viewport = page.getViewport({ scale: renderScale });

        canvas.width = Math.floor(viewport.width);
        canvas.height = Math.floor(viewport.height);

        // Keep CSS dimensions responsive
        canvas.style.width = "100%";
        canvas.style.height = "auto";
        canvas.style.maxWidth = "100%";
        canvas.style.display = "block";

        const renderContext = {
          canvasContext: context,
          viewport: viewport,
        };

        const renderTask = page.render(renderContext);
        activeRenderTaskRef.current = renderTask;

        await renderTask.promise;

        if (!isCancelled) {
          setLoading(false);
          activeRenderTaskRef.current = null;
        }
      } catch (err: unknown) {
        if (!isCancelled) {
          const errorMessage = err instanceof Error ? err.message : String(err);
          // Don't show error if it was just a cancelled render task
          if (!errorMessage.includes("Rendering cancelled")) {
            console.error("PDF Rendering error:", err);
            setError("Unable to render preview on this device.");
            setLoading(false);
          }
        }
      }
    };

    renderPdf();

    // Responsive window resize handler
    let resizeTimer: NodeJS.Timeout;
    const handleResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        if (!isCancelled) {
          renderPdf();
        }
      }, 200);
    };

    window.addEventListener("resize", handleResize);

    return () => {
      isCancelled = true;
      clearTimeout(resizeTimer);
      window.removeEventListener("resize", handleResize);

      if (activeRenderTaskRef.current) {
        try {
          activeRenderTaskRef.current.cancel();
        } catch {
          // ignore
        }
      }

      if (activePdfDocRef.current) {
        try {
          activePdfDocRef.current.destroy();
        } catch {
          // ignore
        }
      }
    };
  }, [pdfUrl, scaleMultiplier]);

  return (
    <div className="w-full relative flex flex-col items-center">
      {/* Zoom / Controls Bar */}
      <div className="w-full flex items-center justify-between pb-3 px-1 text-xs sm:text-sm text-white/70">
        <div className="flex items-center gap-2">
          <span className="inline-block w-2 h-2 rounded-full bg-cyber-500 animate-pulse"></span>
          <span className="font-mono text-white/90">ID: {verifiedId}</span>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setScaleMultiplier((prev) => Math.max(0.8, prev - 0.1))}
            className="h-7 sm:h-8 px-2 sm:px-2.5 bg-muted/70 hover:bg-muted border-muted/60 text-white/80"
            title="Zoom Out"
          >
            <ZoomOut className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setScaleMultiplier(1.0)}
            className="h-7 sm:h-8 px-2 sm:px-2.5 bg-muted/70 hover:bg-muted border-muted/60 text-white/80 font-mono text-xs"
            title="Reset Zoom"
          >
            {Math.round(scaleMultiplier * 100)}%
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setScaleMultiplier((prev) => Math.min(1.5, prev + 0.1))}
            className="h-7 sm:h-8 px-2 sm:px-2.5 bg-muted/70 hover:bg-muted border-muted/60 text-white/80"
            title="Zoom In"
          >
            <ZoomIn className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </Button>
        </div>
      </div>

      {/* Canvas Viewport Container */}
      <div
        ref={containerRef}
        className="w-full min-h-[300px] sm:min-h-[450px] md:min-h-[550px] bg-black/90 rounded-lg border border-muted/60 shadow-inner overflow-hidden relative flex items-center justify-center"
      >
        {/* Loading Spinner State */}
        {loading && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-black/80 backdrop-blur-sm gap-3">
            <Loader2 className="w-8 h-8 sm:w-10 sm:h-10 text-cyber-500 animate-spin" />
            <p className="text-white/80 text-xs sm:text-sm font-medium">Rendering verified certificate...</p>
          </div>
        )}

        {/* Fallback Error State */}
        {error ? (
          <div className="flex flex-col items-center justify-center p-6 text-center max-w-md my-8">
            <AlertCircle className="w-10 h-10 text-cyber-400 mb-3" />
            <p className="text-white font-medium mb-1">Preview Notice</p>
            <p className="text-white/70 text-xs sm:text-sm mb-4">
              {error} You can still view or download your official certificate using the buttons below.
            </p>
            <div className="flex flex-wrap gap-2 justify-center">
              <a
                href={pdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-cyber-500 text-white text-xs font-medium hover:bg-cyber-600 transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Open PDF
              </a>
              <a
                href={pdfUrl}
                download={`${verifiedId}.pdf`}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-muted text-white text-xs font-medium hover:bg-muted/80 border border-muted/50 transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                Download PDF
              </a>
            </div>
          </div>
        ) : (
          <canvas
            ref={canvasRef}
            className="w-full h-auto block rounded shadow-lg transition-transform duration-200"
          />
        )}
      </div>
    </div>
  );
};

export default PdfCertificateViewer;
