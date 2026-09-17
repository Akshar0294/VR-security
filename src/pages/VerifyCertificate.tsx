import React, { useState } from "react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ShieldCheck, AlertCircle, CheckCircle2, FileText, ExternalLink, Download } from "lucide-react";

// Exact 5 valid certificate IDs mapping to public/CERT/
const CERTIFICATES: Record<string, string> = {
  "ID-VRS-007": "/CERT/ID-VRS-007.pdf",
  "ID-VRS-008": "/CERT/ID-VRS-008.pdf",
  "ID-VRS-009": "/CERT/ID-VRS-009.pdf",
  "ID-VRS-010": "/CERT/ID-VRS-010.pdf",
  "ID-VRS-012": "/CERT/ID-VRS-012.pdf",
};

const VerifyCertificate: React.FC = () => {
  const [rollNumber, setRollNumber] = useState<string>("");
  const [status, setStatus] = useState<"idle" | "empty" | "not_found" | "verified">("idle");
  const [verifiedId, setVerifiedId] = useState<string>("");
  const [pdfUrl, setPdfUrl] = useState<string>("");

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    const normalizedInput = rollNumber.trim();

    if (!normalizedInput) {
      setStatus("empty");
      setVerifiedId("");
      setPdfUrl("");
      return;
    }

    if (CERTIFICATES[normalizedInput]) {
      setStatus("verified");
      setVerifiedId(normalizedInput);
      setPdfUrl(CERTIFICATES[normalizedInput]);
    } else {
      setStatus("not_found");
      setVerifiedId("");
      setPdfUrl("");
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col justify-between overflow-x-hidden">
      <Header />

      <main className="relative flex-grow pt-32 pb-20 px-4 sm:px-6 lg:px-8">
        {/* Background cyber grid and glow elements matching the website theme */}
        <div className="absolute inset-0 bg-cyber-grid bg-[length:30px_30px] opacity-20 pointer-events-none"></div>
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-cyber-600/15 rounded-full blur-[120px] pointer-events-none"></div>
        <div className="absolute bottom-10 left-10 w-48 h-48 bg-cyber-600/10 rounded-full blur-[80px] pointer-events-none"></div>

        <div className="container-custom relative z-10 max-w-6xl mx-auto">
          {/* Page Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center p-3 mb-4 rounded-full bg-cyber-500/10 border border-cyber-500/20 text-cyber-500">
              <ShieldCheck className="w-8 h-8" />
            </div>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-white tracking-tight mb-4">
              Certificate <span className="text-cyber-500">Verification</span>
            </h1>
            <p className="text-white/70 max-w-2xl mx-auto text-base sm:text-lg">
              Verify the authenticity of VRSecurity issued certificates. Enter your assigned Roll Number below to validate credentials.
            </p>
          </div>

          {/* Verification Form Card */}
          <div className="max-w-2xl mx-auto bg-secondary/80 backdrop-blur-md rounded-xl p-6 sm:p-8 border border-muted/50 shadow-glow mb-10">
            <form onSubmit={handleVerify} className="space-y-4">
              <div>
                <label
                  htmlFor="rollNumber"
                  className="block text-sm font-medium text-white/90 mb-2"
                >
                  Roll Number
                </label>
                <div className="flex flex-col sm:flex-row gap-3">
                  <Input
                    id="rollNumber"
                    name="rollNumber"
                    type="text"
                    placeholder="e.g. ID-VRS-XXX"
                    value={rollNumber}
                    onChange={(e) => {
                      setRollNumber(e.target.value);
                      if (status !== "idle") setStatus("idle");
                    }}
                    className="bg-muted border-muted/60 text-white placeholder:text-white/40 h-12 text-base focus:border-cyber-500 focus:ring-cyber-500"
                    autoComplete="off"
                    spellCheck={false}
                  />
                  <Button
                    type="submit"
                    className="btn-primary h-12 px-8 text-base font-semibold whitespace-nowrap shadow-md"
                  >
                    Verify
                  </Button>
                </div>
              </div>

              {/* Status Messages */}
              {status === "empty" && (
                <div className="flex items-center gap-2 text-cyber-400 bg-cyber-950/40 border border-cyber-800/60 rounded-lg p-3 text-sm animate-fade-in">
                  <AlertCircle className="w-5 h-5 flex-shrink-0" />
                  <span>Please enter a roll number.</span>
                </div>
              )}

              {status === "not_found" && (
                <div className="flex items-center gap-2 text-cyber-400 bg-cyber-950/40 border border-cyber-800/60 rounded-lg p-3 text-sm animate-fade-in">
                  <AlertCircle className="w-5 h-5 flex-shrink-0" />
                  <span>Certificate not found.</span>
                </div>
              )}
            </form>
          </div>

          {/* Verification Result Area */}
          {status === "verified" && pdfUrl && (
            <div className="space-y-6 animate-fade-in max-w-5xl mx-auto">
              {/* Success Banner */}
              <div className="bg-secondary/90 backdrop-blur-md rounded-xl p-6 border border-cyber-500/40 shadow-glow">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-cyber-500/20 border border-cyber-500/40 flex items-center justify-center text-cyber-500">
                      <CheckCircle2 className="w-7 h-7" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-white mb-0.5">
                        Certificate Verified
                      </h2>
                      <p className="text-white/80 text-sm">
                        Roll Number:{" "}
                        <span className="font-mono font-semibold text-cyber-400">
                          {verifiedId}
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <a
                      href={pdfUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-muted hover:bg-muted/80 text-white text-sm font-medium border border-muted/50 transition-colors"
                    >
                      <ExternalLink className="w-4 h-4" />
                      <span>Open in New Tab</span>
                    </a>
                    <a
                      href={pdfUrl}
                      download={`${verifiedId}.pdf`}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-cyber-500/20 hover:bg-cyber-500/30 text-cyber-400 text-sm font-medium border border-cyber-500/30 transition-colors"
                    >
                      <Download className="w-4 h-4" />
                      <span>Download</span>
                    </a>
                  </div>
                </div>
              </div>

              {/* Embedded PDF Viewer */}
              <div className="bg-secondary/70 backdrop-blur-md rounded-xl p-3 sm:p-5 border border-muted/40 shadow-glow">
                <div className="flex items-center justify-between gap-2 text-white/70 text-sm mb-3 px-1">
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-cyber-500" />
                    <span className="font-medium text-white/90">Certificate Preview</span>
                  </div>
                  <span className="text-xs text-white/50">Official VRSecurity Document</span>
                </div>
                
                <div className="w-full h-[520px] sm:h-[650px] md:h-[800px] lg:h-[900px] rounded-lg overflow-hidden border border-muted/60 bg-black/80 relative">
                  <object
                    data={`${pdfUrl}#toolbar=0&view=FitH`}
                    type="application/pdf"
                    className="w-full h-full"
                  >
                    <iframe
                      src={`${pdfUrl}#toolbar=0&view=FitH`}
                      title={`Certificate for ${verifiedId}`}
                      className="w-full h-full border-0"
                    >
                      <div className="flex flex-col items-center justify-center h-full p-6 text-center text-white/80">
                        <p className="mb-4">Your browser does not support inline PDF viewing.</p>
                        <a
                          href={pdfUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-primary"
                        >
                          View Certificate PDF
                        </a>
                      </div>
                    </iframe>
                  </object>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default VerifyCertificate;
