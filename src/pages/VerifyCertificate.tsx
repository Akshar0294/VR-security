import React, { useState } from "react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ShieldCheck, AlertCircle, CheckCircle2, ExternalLink, Download, Loader2 } from "lucide-react";
import { PdfCertificateViewer, triggerPdfDownload } from "@/components/ui/PdfCertificateViewer";

type CertificateType = "course" | "internship";

const VerifyCertificate: React.FC = () => {
  const [certificateType, setCertificateType] = useState<CertificateType>("course");
  const [rollNumber, setRollNumber] = useState<string>("");
  const [status, setStatus] = useState<"idle" | "empty" | "not_found" | "error" | "verified">("idle");
  const [verifying, setVerifying] = useState<boolean>(false);
  const [verifiedId, setVerifiedId] = useState<string>("");
  const [holderName, setHolderName] = useState<string>("");
  const [pdfUrl, setPdfUrl] = useState<string>("");

  const handleTypeChange = (value: CertificateType) => {
    if (value === certificateType) return;
    setCertificateType(value);
    setRollNumber("");
    setStatus("idle");
    setVerifiedId("");
    setHolderName("");
    setPdfUrl("");
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    const normalizedInput = rollNumber.trim();

    if (!normalizedInput) {
      setStatus("empty");
      setVerifiedId("");
      setHolderName("");
      setPdfUrl("");
      return;
    }

    setVerifying(true);
    setStatus("idle");

    try {
      const params = new URLSearchParams({
        type: certificateType,
        code: normalizedInput,
      });
      const res = await fetch(`/api/certificates/verify?${params.toString()}`);

      if (res.status === 404) {
        setStatus("not_found");
        setVerifiedId("");
        setHolderName("");
        setPdfUrl("");
        return;
      }

      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.found || !data.certificate) {
        setStatus(res.status >= 500 ? "error" : "not_found");
        setVerifiedId("");
        setHolderName("");
        setPdfUrl("");
        return;
      }

      setStatus("verified");
      setVerifiedId(data.certificate.full_code);
      setHolderName(data.certificate.holder_name || "");
      setPdfUrl(
        data.certificate.file_url ||
          `/api/certificates/file/${certificateType}/${encodeURIComponent(data.certificate.full_code)}`
      );
    } catch {
      setStatus("error");
      setVerifiedId("");
      setHolderName("");
      setPdfUrl("");
    } finally {
      setVerifying(false);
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

          {/* Form & Result Column */}
          <div className="max-w-4xl mx-auto space-y-6">
            {/* Verification Form Card */}
            <div className="bg-secondary/80 backdrop-blur-md rounded-xl p-6 sm:p-8 border border-[#262626]">
            <form onSubmit={handleVerify} className="space-y-5">
              {/* Segmented Toggle: Course | Internship */}
              <div
                role="tablist"
                aria-label="Certificate Type"
                className="grid grid-cols-2 p-1 bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={certificateType === "course"}
                  onClick={() => handleTypeChange("course")}
                  className={`rounded-md py-2 px-4 text-sm font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-cyber-500 ${
                    certificateType === "course"
                      ? "bg-cyber-500 text-white shadow-sm"
                      : "bg-transparent text-[#9ca3af] hover:text-white hover:bg-white/5"
                  }`}
                >
                  Course
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={certificateType === "internship"}
                  onClick={() => handleTypeChange("internship")}
                  className={`rounded-md py-2 px-4 text-sm font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-cyber-500 ${
                    certificateType === "internship"
                      ? "bg-cyber-500 text-white shadow-sm"
                      : "bg-transparent text-[#9ca3af] hover:text-white hover:bg-white/5"
                  }`}
                >
                  Internship
                </button>
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="rollNumber"
                  className="block text-sm font-medium text-white/90"
                >
                  {certificateType === "course" ? "Roll Number" : "Internship ID"}
                </label>
                <div className="flex flex-col sm:flex-row gap-3">
                  <Input
                    id="rollNumber"
                    name="rollNumber"
                    type="text"
                    placeholder={
                      certificateType === "course"
                        ? "e.g. ID-VRS-XXX"
                        : "e.g. VRS-INT-XX"
                    }
                    value={rollNumber}
                    onChange={(e) => {
                      setRollNumber(e.target.value);
                      if (status !== "idle") setStatus("idle");
                    }}
                    className="bg-[#262626] border border-[#333333] text-white placeholder:text-white/40 h-12 rounded-md text-base md:text-base focus:border-cyber-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-cyber-500 focus-visible:ring-offset-0"
                    autoComplete="off"
                    spellCheck={false}
                  />
                  <Button
                    type="submit"
                    disabled={verifying}
                    className="btn-primary h-12 rounded-md px-8 text-base font-semibold whitespace-nowrap shadow-md"
                  >
                    {verifying ? (
                      <span className="inline-flex items-center gap-2">
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Verifying...
                      </span>
                    ) : (
                      "Verify"
                    )}
                  </Button>
                </div>
              </div>

              {/* Status Messages */}
              {status === "empty" && (
                <div className="flex items-center gap-2 text-cyber-400 bg-cyber-950/40 border border-cyber-800/60 rounded-lg p-3 text-sm animate-fade-in">
                  <AlertCircle className="w-5 h-5 flex-shrink-0" />
                  <span>
                    {certificateType === "course"
                      ? "Please enter a roll number."
                      : "Please enter an internship ID."}
                  </span>
                </div>
              )}

              {status === "not_found" && (
                <div className="flex items-center gap-2 text-cyber-400 bg-cyber-950/40 border border-cyber-800/60 rounded-lg p-3 text-sm animate-fade-in">
                  <AlertCircle className="w-5 h-5 flex-shrink-0" />
                  <span>Certificate not found.</span>
                </div>
              )}

              {status === "error" && (
                <div className="flex items-center gap-2 text-cyber-400 bg-cyber-950/40 border border-cyber-800/60 rounded-lg p-3 text-sm animate-fade-in">
                  <AlertCircle className="w-5 h-5 flex-shrink-0" />
                  <span>Unable to reach verification service. Please try again.</span>
                </div>
              )}
            </form>
          </div>

          {/* Unified Verification Result Panel */}
          {status === "verified" && pdfUrl && (
            <div className="animate-fade-in bg-[#111111]/95 backdrop-blur-md rounded-xl border border-[#262626] overflow-hidden">
              {/* Merged Panel Header */}
              <div className="p-4 sm:p-6 border-b border-[#222222] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-11 h-11 rounded-full bg-cyber-500/15 border border-cyber-500/35 flex items-center justify-center text-cyber-500 shrink-0">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <h2 className="text-lg sm:text-xl font-bold text-white truncate">
                        {holderName || "Certificate Verified"}
                      </h2>
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize border ${
                          certificateType === "course"
                            ? "bg-cyber-500/15 text-cyber-400 border-cyber-500/30"
                            : "bg-amber-500/15 text-amber-300 border-amber-500/30"
                        }`}
                      >
                        {certificateType}
                      </span>
                    </div>
                    <p className="text-white/65 text-xs sm:text-sm">
                      Verified ID:{" "}
                      <span className="font-mono font-semibold text-cyber-400">
                        {verifiedId}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  <a
                    href={pdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-md bg-[#1a1a1a] hover:bg-[#242424] text-white text-xs sm:text-sm font-medium border border-[#2a2a2a] transition-colors"
                  >
                    <ExternalLink className="w-4 h-4" />
                    <span>Open PDF</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => triggerPdfDownload(`${pdfUrl}?download=1`, `${verifiedId}.pdf`)}
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-md bg-cyber-500 hover:bg-cyber-600 text-white text-xs sm:text-sm font-medium transition-colors"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download PDF</span>
                  </button>
                </div>
              </div>

              {/* Embedded PDF Preview */}
              <div className="p-3 sm:p-5 bg-[#0a0a0a]">
                <PdfCertificateViewer pdfUrl={pdfUrl} verifiedId={verifiedId} hideControlsBar />
              </div>
            </div>
          )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default VerifyCertificate;
