import React, { useCallback, useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  ShieldCheck,
  Plus,
  Search,
  Pencil,
  Trash2,
  ExternalLink,
  Download,
  LogOut,
  Loader2,
  FileText,
  Settings,
  Upload,
  Menu,
  X,
  User,
  Eye,
  FileCheck2,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { triggerPdfDownload } from "@/components/ui/PdfCertificateViewer";

type CertificateType = "course" | "internship";
type AdminView = "certificates" | "upload" | "account";

interface CertificateRecord {
  id: string;
  type: CertificateType;
  suffix_number: string;
  full_code: string;
  holder_name: string;
  pdf_path: string;
  created_at: string;
}

const PREFIX_MAP: Record<CertificateType, string> = {
  course: "ID-VRS-",
  internship: "VRS-INT-",
};

function getTimeGreeting(date: Date): string {
  const hour = date.getHours();
  if (hour >= 5 && hour < 12) return "Good Morning";
  if (hour >= 12 && hour < 17) return "Good Afternoon";
  return "Good Evening";
}

function formatReadableDate(date: Date): string {
  return date.toLocaleDateString(undefined, {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

async function fetchWithTimeout(
  input: RequestInfo | URL,
  init: RequestInit = {},
  timeoutMs = 15000
): Promise<Response> {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(input, { ...init, signal: controller.signal });
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") {
      throw new Error("Request timed out. Please try again.");
    }
    throw err;
  } finally {
    window.clearTimeout(timeoutId);
  }
}

const Admin: React.FC = () => {
  const navigate = useNavigate();

  // Auth & post-login splash state
  const [authChecking, setAuthChecking] = useState(true);
  const [showSplash, setShowSplash] = useState(true);
  const [splashFading, setSplashFading] = useState(false);
  const [splashProgress, setSplashProgress] = useState(12);
  const [adminUser, setAdminUser] = useState<{ id: string; username: string } | null>(null);

  // Layout & navigation state
  const [activeView, setActiveView] = useState<AdminView>("certificates");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Certificates manager state
  const [certificates, setCertificates] = useState<CertificateRecord[]>([]);
  const [loadingList, setLoadingList] = useState(false);
  const [filterType, setFilterType] = useState<"all" | CertificateType>("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Dedicated Upload Certificate view state
  const [uploadType, setUploadType] = useState<CertificateType>("course");
  const [uploadSuffix, setUploadSuffix] = useState("");
  const [uploadHolder, setUploadHolder] = useState("");
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadSubmitting, setUploadSubmitting] = useState(false);

  // Edit modal state
  const [editOpen, setEditOpen] = useState(false);
  const [editingCert, setEditingCert] = useState<CertificateRecord | null>(null);
  const [editType, setEditType] = useState<CertificateType>("course");
  const [editSuffix, setEditSuffix] = useState("");
  const [editHolder, setEditHolder] = useState("");
  const [editFile, setEditFile] = useState<File | null>(null);
  const [editSubmitting, setEditSubmitting] = useState(false);

  // Delete confirmation state
  const [deleteTarget, setDeleteTarget] = useState<CertificateRecord | null>(null);
  const [deletingIds, setDeletingIds] = useState<Set<string>>(() => new Set());

  // Account settings state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newUsername, setNewUsername] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [accountSaving, setAccountSaving] = useState(false);

  // Verify session on mount with ~1000ms branded splash & safety timeout
  useEffect(() => {
    let active = true;
    let fadeTimer: number | undefined;
    let hideTimer: number | undefined;

    const progressTimer = window.setTimeout(() => {
      if (active) setSplashProgress(100);
    }, 60);

    const controller = new AbortController();
    const abortTimer = window.setTimeout(() => controller.abort(), 5000);
    const minSplashDelay = new Promise<void>((resolve) => {
      window.setTimeout(resolve, 1000);
    });

    fetch("/api/auth/me", { credentials: "include", signal: controller.signal })
      .then(async (res) => {
        window.clearTimeout(abortTimer);
        if (!res.ok) {
          if (active) navigate("/login", { replace: true });
          return;
        }
        const data = await res.json();
        if (!active) return;

        setAdminUser(data.user);
        setNewUsername(data.user?.username || "");
        setAuthChecking(false);

        await minSplashDelay;
        if (!active) return;

        setSplashFading(true);
        fadeTimer = window.setTimeout(() => {
          if (active) setShowSplash(false);
        }, 300);
      })
      .catch(() => {
        window.clearTimeout(abortTimer);
        if (active) {
          setAuthChecking(false);
          setShowSplash(false);
          navigate("/login", { replace: true });
        }
      });

    return () => {
      active = false;
      window.clearTimeout(progressTimer);
      window.clearTimeout(abortTimer);
      if (fadeTimer) window.clearTimeout(fadeTimer);
      if (hideTimer) window.clearTimeout(hideTimer);
      controller.abort();
    };
  }, [navigate]);

  const fetchCertificates = useCallback(async () => {
    setLoadingList(true);
    try {
      const params = new URLSearchParams();
      if (filterType !== "all") params.set("type", filterType);
      if (searchQuery.trim()) params.set("search", searchQuery.trim());

      const res = await fetchWithTimeout(`/api/admin/certificates?${params.toString()}`, {
        credentials: "include",
      });
      if (res.status === 401) {
        navigate("/login", { replace: true });
        return;
      }
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load certificates");
      setCertificates(data.certificates || []);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load certificates");
    } finally {
      setLoadingList(false);
    }
  }, [filterType, searchQuery, navigate]);

  useEffect(() => {
    if (!authChecking && adminUser) {
      fetchCertificates();
    }
  }, [authChecking, adminUser, fetchCertificates]);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST", credentials: "include" });
    navigate("/login", { replace: true });
  };

  const navigateToView = (view: AdminView) => {
    setActiveView(view);
    setMobileMenuOpen(false);
  };

  const resetUploadForm = () => {
    setUploadType("course");
    setUploadSuffix("");
    setUploadHolder("");
    setUploadFile(null);
    setIsDragging(false);
  };

  const handleFileSelect = (file: File | null) => {
    if (!file) {
      setUploadFile(null);
      return;
    }
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      toast.error("Please select a valid PDF file (.pdf).");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      toast.error("PDF file size must be 10 MB or less.");
      return;
    }
    setUploadFile(file);
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadSuffix || !/^\d+$/.test(uploadSuffix)) {
      toast.error("Please enter a valid numeric certificate number (digits only).");
      return;
    }
    if (!uploadHolder.trim()) {
      toast.error("Holder name is required.");
      return;
    }
    if (!uploadFile) {
      toast.error("Please select a PDF certificate file.");
      return;
    }
    if (uploadFile.size > 10 * 1024 * 1024) {
      toast.error("PDF file size must be 10 MB or less.");
      return;
    }

    setUploadSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("type", uploadType);
      formData.append("suffix_number", uploadSuffix);
      formData.append("holder_name", uploadHolder.trim());
      formData.append("file", uploadFile);

      const res = await fetchWithTimeout("/api/admin/certificates", {
        method: "POST",
        credentials: "include",
        body: formData,
      });

      if (res.status === 401) {
        navigate("/login", { replace: true });
        return;
      }

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Failed to upload certificate");
      }

      toast.success(`Uploaded ${data.certificate.full_code}`);
      resetUploadForm();
      setActiveView("certificates");
      fetchCertificates();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to upload certificate");
    } finally {
      setUploadSubmitting(false);
    }
  };

  const openEditModal = (cert: CertificateRecord) => {
    setEditingCert(cert);
    setEditType(cert.type);
    setEditSuffix(cert.suffix_number);
    setEditHolder(cert.holder_name);
    setEditFile(null);
    setEditOpen(true);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCert) return;
    if (!editSuffix || !/^\d+$/.test(editSuffix)) {
      toast.error("Please enter a valid numeric certificate number (digits only).");
      return;
    }
    if (!editHolder.trim()) {
      toast.error("Holder name is required.");
      return;
    }
    if (editFile && editFile.size > 10 * 1024 * 1024) {
      toast.error("PDF file size must be 10 MB or less.");
      return;
    }

    setEditSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("type", editType);
      formData.append("suffix_number", editSuffix);
      formData.append("holder_name", editHolder.trim());
      if (editFile) {
        formData.append("file", editFile);
      }

      const res = await fetchWithTimeout(`/api/admin/certificates/${editingCert.id}`, {
        method: "PATCH",
        credentials: "include",
        body: formData,
      });

      if (res.status === 401) {
        navigate("/login", { replace: true });
        return;
      }

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Failed to update certificate");
      }

      toast.success(`Updated ${data.certificate.full_code}`);
      setEditOpen(false);
      fetchCertificates();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update certificate");
    } finally {
      setEditSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    const target = deleteTarget;
    if (deletingIds.has(target.id)) return;

    const snapshot = certificates;
    setDeleteTarget(null);
    setDeletingIds((prev) => {
      const next = new Set(prev);
      next.add(target.id);
      return next;
    });
    setCertificates((prev) => prev.filter((c) => c.id !== target.id));

    try {
      const res = await fetchWithTimeout(`/api/admin/certificates/${target.id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (res.status === 401) {
        navigate("/login", { replace: true });
        return;
      }
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Failed to delete certificate");

      toast.success(`Deleted ${target.full_code}`);
    } catch (err) {
      setCertificates(snapshot);
      toast.error(err instanceof Error ? err.message : "Failed to delete certificate");
    } finally {
      setDeletingIds((prev) => {
        const next = new Set(prev);
        next.delete(target.id);
        return next;
      });
    }
  };

  const handleAccountSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword) {
      toast.error("Current password is required.");
      return;
    }
    if (newPassword && newPassword !== confirmPassword) {
      toast.error("New password and confirmation do not match.");
      return;
    }
    const trimmedUser = newUsername.trim();
    const userChanged = trimmedUser && trimmedUser !== adminUser?.username;
    if (!userChanged && !newPassword) {
      toast.error("Enter a new username or new password to update.");
      return;
    }

    setAccountSaving(true);
    try {
      const res = await fetchWithTimeout("/api/auth/account", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          currentPassword,
          newUsername: userChanged ? trimmedUser : undefined,
          newPassword: newPassword || undefined,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Failed to update account");

      toast.success(data.message || "Account updated. Please sign in again.");
      navigate("/login", { replace: true });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update account");
    } finally {
      setAccountSaving(false);
    }
  };

  const splashOverlay = showSplash ? (
    <div
      className={`fixed inset-0 z-[100] bg-[#0a0a0a] flex flex-col items-center justify-center px-6 transition-opacity duration-300 ${
        splashFading ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
      aria-live="polite"
      aria-label="Loading VRsecurity Admin"
    >
      <div className="absolute inset-0 bg-cyber-grid bg-[length:30px_30px] opacity-20 pointer-events-none"></div>
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[420px] h-[420px] bg-cyber-600/15 rounded-full blur-[110px] pointer-events-none"></div>

      <div className="relative z-10 flex flex-col items-center text-center">
        <div className="p-4 mb-5 rounded-2xl bg-cyber-500/15 border border-cyber-500/35 text-cyber-500 shadow-glow">
          <ShieldCheck className="w-10 h-10" />
        </div>
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-[0.22em] text-white uppercase">
          VR <span className="text-cyber-500">SECURITY</span>
        </h2>
        <p className="text-xs uppercase tracking-[0.25em] text-white/45 mt-2 mb-7">
          Admin Console
        </p>

        <div className="w-52 h-1 bg-[#1e1e1e] rounded-full overflow-hidden border border-[#2a2a2a]">
          <div
            className="h-full bg-cyber-500 rounded-full transition-all duration-[950ms] ease-out"
            style={{ width: `${splashProgress}%` }}
          />
        </div>
      </div>
    </div>
  ) : null;

  if (authChecking) {
    return splashOverlay;
  }

  const now = new Date();
  const greeting = getTimeGreeting(now);
  const formattedDate = formatReadableDate(now);

  const navItems: { id: AdminView; label: string; icon: React.ReactNode }[] = [
    { id: "certificates", label: "Certificates", icon: <FileText className="w-4 h-4" /> },
    { id: "upload", label: "Upload Certificate", icon: <Upload className="w-4 h-4" /> },
    { id: "account", label: "Account Settings", icon: <Settings className="w-4 h-4" /> },
  ];

  return (
    <div className="h-screen w-full overflow-hidden flex bg-[#0a0a0a] text-foreground relative">
      {splashOverlay}
      <div className="fixed inset-0 bg-cyber-grid bg-[length:30px_30px] opacity-15 pointer-events-none"></div>

      {/* Mobile Drawer Backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/75 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Left Sidebar (Fixed w-64 on desktop, slide-over drawer on mobile) */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 lg:static w-64 shrink-0 h-full overflow-y-auto bg-[#0f0f0f] border-r border-[#222222] flex flex-col transition-transform duration-200 ease-out lg:translate-x-0 ${
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Brand Header */}
        <div className="h-16 px-5 border-b border-[#222222] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-cyber-500/15 border border-cyber-500/30 text-cyber-500 shadow-glow">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <span className="text-base font-bold text-white tracking-tight">
              VRsecurity <span className="text-cyber-500">Admin</span>
            </span>
          </div>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="p-1.5 rounded-md text-white/60 hover:text-white hover:bg-[#1a1a1a] lg:hidden"
            aria-label="Close navigation"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Menu */}
        <nav className="flex-1 px-3 py-5 space-y-1.5 overflow-y-auto">
          <p className="px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-white/40">
            Management
          </p>
          {navItems.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateToView(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  isActive
                    ? "bg-cyber-500 text-white shadow-sm"
                    : "text-[#9ca3af] hover:text-white hover:bg-[#181818]"
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Bottom Pinned Section */}
        <div className="p-4 border-t border-[#222222] bg-[#0c0c0c] space-y-3 shrink-0">
          <div className="flex items-center gap-2.5 px-2 py-1.5 rounded-lg bg-[#151515] border border-[#242424]">
            <div className="w-8 h-8 rounded-full bg-cyber-500/15 border border-cyber-500/30 flex items-center justify-center text-cyber-400 shrink-0">
              <User className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] text-white/45 leading-none mb-1">Signed in as</p>
              <p className="text-xs font-mono font-semibold text-white truncate">
                {adminUser?.username}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <Link
              to="/verify"
              className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-md bg-[#181818] hover:bg-[#222222] border border-[#2a2a2a] text-xs font-medium text-white/85 transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Public Verify</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-md bg-[#181818] hover:bg-cyber-500/15 border border-[#2a2a2a] hover:border-cyber-500/40 text-xs font-medium text-white/85 hover:text-cyber-400 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 h-full flex flex-col overflow-hidden relative z-10">
        {/* Top Header */}
        <header className="shrink-0 z-30 border-b border-[#222222] bg-[#0d0d0d]/95 backdrop-blur-md">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="p-2 rounded-lg bg-[#161616] border border-[#262626] text-white/80 hover:text-white lg:hidden"
                aria-label="Open navigation"
              >
                <Menu className="w-5 h-5" />
              </button>
              <div>
                <h1 className="text-lg sm:text-xl font-bold text-white tracking-tight">
                  {greeting},{" "}
                  <span className="text-cyber-500">{adminUser?.username}</span>
                </h1>
                <p className="text-xs sm:text-sm text-white/50">{formattedDate}</p>
              </div>
            </div>

            {activeView !== "upload" && (
              <Button
                type="button"
                onClick={() => {
                  resetUploadForm();
                  setActiveView("upload");
                }}
                className="btn-primary h-10 px-4 text-sm font-semibold self-start sm:self-auto"
              >
                <Plus className="w-4 h-4 mr-1.5" />
                Upload Certificate
              </Button>
            )}
          </div>
        </header>

        {/* Main Workspace */}
        <main
          className={`flex-1 min-h-0 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 ${
            activeView === "certificates"
              ? "py-6 flex flex-col overflow-hidden"
              : "py-8 overflow-y-auto"
          }`}
        >
          {activeView === "certificates" && (
            <div className="flex-1 min-h-0 bg-[#111111] border border-[#262626] rounded-xl overflow-hidden shadow-glow flex flex-col">
              {/* Toolbar */}
              <div className="shrink-0 p-4 sm:p-6 border-b border-[#222222] flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="inline-grid grid-cols-3 p-1 bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg shrink-0 self-start">
                  {(["all", "course", "internship"] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setFilterType(t)}
                      className={`px-3.5 py-1.5 rounded-md text-xs sm:text-sm font-medium capitalize transition-colors ${
                        filterType === t
                          ? "bg-cyber-500 text-white shadow-sm"
                          : "text-[#9ca3af] hover:text-white"
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>

                <div className="relative w-full md:max-w-sm">
                  <Search className="w-4 h-4 text-white/40 absolute left-3 top-1/2 -translate-y-1/2" />
                  <Input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search by code or holder name..."
                    className="pl-9 bg-[#1a1a1a] border-[#2a2a2a] text-white placeholder:text-white/40 h-10 text-sm focus:border-cyber-500 focus-visible:ring-1 focus-visible:ring-cyber-500 focus-visible:ring-offset-0"
                  />
                </div>
              </div>

              {/* Table */}
              <div className="flex-1 min-h-0 overflow-y-auto overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead className="sticky top-0 z-10 bg-[#0d0d0d]">
                    <tr className="border-b border-[#222222] bg-[#0d0d0d] text-xs uppercase tracking-wider text-white/50">
                      <th className="py-3.5 px-4 sm:px-6 font-medium">Type</th>
                      <th className="py-3.5 px-4 sm:px-6 font-medium">Certificate Code</th>
                      <th className="py-3.5 px-4 sm:px-6 font-medium">Holder Name</th>
                      <th className="py-3.5 px-4 sm:px-6 font-medium">Issued Date</th>
                      <th className="py-3.5 px-4 sm:px-6 font-medium text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#1f1f1f] text-sm">
                    {loadingList ? (
                      <tr>
                        <td colSpan={5} className="py-16 text-center text-white/50">
                          <Loader2 className="w-6 h-6 text-cyber-500 animate-spin mx-auto mb-2" />
                          Loading certificates...
                        </td>
                      </tr>
                    ) : certificates.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="py-16 px-4 text-center">
                          <div className="max-w-sm mx-auto space-y-3">
                            <div className="w-12 h-12 rounded-full bg-[#1a1a1a] border border-[#2a2a2a] flex items-center justify-center mx-auto text-white/40">
                              <FileText className="w-6 h-6" />
                            </div>
                            <p className="text-white font-medium">No certificates found</p>
                            <p className="text-xs text-white/50">
                              {searchQuery || filterType !== "all"
                                ? "Try clearing your search or switching the type filter."
                                : "Upload your first Course or Internship certificate to get started."}
                            </p>
                            <div className="pt-1 flex items-center justify-center gap-2">
                              {(searchQuery || filterType !== "all") && (
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  onClick={() => {
                                    setSearchQuery("");
                                    setFilterType("all");
                                  }}
                                  className="bg-[#1a1a1a] border-[#2a2a2a] text-white/80 hover:text-white"
                                >
                                  Reset Filters
                                </Button>
                              )}
                              <Button
                                type="button"
                                size="sm"
                                onClick={() => {
                                  resetUploadForm();
                                  setActiveView("upload");
                                }}
                                className="btn-primary h-9 px-3.5 text-xs"
                              >
                                <Plus className="w-3.5 h-3.5 mr-1" />
                                Upload Certificate
                              </Button>
                            </div>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      certificates.map((cert) => {
                        const fileUrl = `/api/certificates/file/${cert.type}/${encodeURIComponent(
                          cert.full_code
                        )}`;
                        return (
                          <tr
                            key={cert.id}
                            className="hover:bg-[#161616] transition-colors"
                          >
                            <td className="py-4 px-4 sm:px-6 whitespace-nowrap">
                              <span
                                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize border ${
                                  cert.type === "course"
                                    ? "bg-cyber-500/15 text-cyber-400 border-cyber-500/30"
                                    : "bg-amber-500/15 text-amber-300 border-amber-500/30"
                                }`}
                              >
                                {cert.type}
                              </span>
                            </td>
                            <td className="py-4 px-4 sm:px-6 font-mono font-semibold text-white whitespace-nowrap">
                              {cert.full_code}
                            </td>
                            <td className="py-4 px-4 sm:px-6 text-white/85">
                              {cert.holder_name}
                            </td>
                            <td className="py-4 px-4 sm:px-6 text-white/55 whitespace-nowrap tabular-nums">
                              {new Date(cert.created_at).toLocaleDateString(undefined, {
                                year: "numeric",
                                month: "short",
                                day: "numeric",
                              })}
                            </td>
                            <td className="py-4 px-4 sm:px-6 text-right whitespace-nowrap">
                              <div className="inline-flex items-center gap-1.5">
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <a
                                      href={fileUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      aria-label="View PDF"
                                      className="p-2 rounded-md bg-[#1a1a1a] hover:bg-[#252525] border border-[#2a2a2a] text-white/75 hover:text-white transition-colors"
                                    >
                                      <Eye className="w-4 h-4" />
                                    </a>
                                  </TooltipTrigger>
                                  <TooltipContent className="bg-[#1a1a1a] border-[#2a2a2a] text-white text-xs">
                                    View PDF
                                  </TooltipContent>
                                </Tooltip>

                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        triggerPdfDownload(
                                          `${fileUrl}?download=1`,
                                          `${cert.full_code}.pdf`
                                        )
                                      }
                                      aria-label="Download PDF"
                                      className="p-2 rounded-md bg-[#1a1a1a] hover:bg-[#252525] border border-[#2a2a2a] text-white/75 hover:text-white transition-colors"
                                    >
                                      <Download className="w-4 h-4" />
                                    </button>
                                  </TooltipTrigger>
                                  <TooltipContent className="bg-[#1a1a1a] border-[#2a2a2a] text-white text-xs">
                                    Download PDF
                                  </TooltipContent>
                                </Tooltip>

                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <button
                                      type="button"
                                      onClick={() => openEditModal(cert)}
                                      aria-label="Edit Certificate"
                                      className="p-2 rounded-md bg-[#1a1a1a] hover:bg-[#252525] border border-[#2a2a2a] text-white/75 hover:text-white transition-colors"
                                    >
                                      <Pencil className="w-4 h-4" />
                                    </button>
                                  </TooltipTrigger>
                                  <TooltipContent className="bg-[#1a1a1a] border-[#2a2a2a] text-white text-xs">
                                    Edit / Replace PDF
                                  </TooltipContent>
                                </Tooltip>

                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <button
                                      type="button"
                                      disabled={deletingIds.has(cert.id)}
                                      onClick={() => setDeleteTarget(cert)}
                                      aria-label="Delete Certificate"
                                      className="p-2 rounded-md bg-[#1a1a1a] hover:bg-cyber-500/20 border border-[#2a2a2a] hover:border-cyber-500/40 text-white/75 hover:text-cyber-400 transition-colors disabled:opacity-50"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  </TooltipTrigger>
                                  <TooltipContent className="bg-[#1a1a1a] border-[#2a2a2a] text-white text-xs">
                                    Delete
                                  </TooltipContent>
                                </Tooltip>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeView === "upload" && (
            <div className="max-w-2xl mx-auto bg-[#111111] border border-[#262626] rounded-xl p-6 sm:p-8 shadow-glow">
              <div className="mb-6">
                <h2 className="text-xl font-bold text-white">Upload Certificate</h2>
                <p className="text-sm text-white/60 mt-1">
                  Select the certificate type, enter the numeric code, and attach the official PDF.
                </p>
              </div>

              <form onSubmit={handleUploadSubmit} className="space-y-5">
                {/* Type Selector */}
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-white/90">
                    Certificate Type
                  </label>
                  <div className="grid grid-cols-2 p-1 bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg">
                    {(["course", "internship"] as const).map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setUploadType(t)}
                        className={`py-2.5 rounded-md text-sm font-medium capitalize transition-colors ${
                          uploadType === t
                            ? "bg-cyber-500 text-white shadow-sm"
                            : "text-[#9ca3af] hover:text-white"
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Certificate Code (Static Prefix + Digits Only) */}
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-white/90">
                    Certificate Number (Digits Only)
                  </label>
                  <div className="flex items-stretch">
                    <span className="inline-flex items-center px-3.5 rounded-l-md bg-[#1a1a1a] border border-r-0 border-[#2a2a2a] text-cyber-400 font-mono text-sm select-none">
                      {PREFIX_MAP[uploadType]}
                    </span>
                    <Input
                      type="text"
                      inputMode="numeric"
                      pattern="\d*"
                      value={uploadSuffix}
                      onChange={(e) => setUploadSuffix(e.target.value.replace(/\D/g, ""))}
                      placeholder="001"
                      className="rounded-l-none bg-[#262626] border-[#333333] text-white font-mono h-11 focus:border-cyber-500 focus-visible:ring-1 focus-visible:ring-cyber-500 focus-visible:ring-offset-0"
                    />
                  </div>
                  {uploadSuffix && (
                    <p className="text-xs text-white/50">
                      Full code:{" "}
                      <span className="font-mono text-white/90">
                        {PREFIX_MAP[uploadType]}
                        {uploadSuffix}
                      </span>
                    </p>
                  )}
                </div>

                {/* Holder Name */}
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-white/90">
                    Holder Name
                  </label>
                  <Input
                    type="text"
                    value={uploadHolder}
                    onChange={(e) => setUploadHolder(e.target.value)}
                    placeholder="e.g. Isha Sonaria"
                    className="bg-[#262626] border-[#333333] text-white h-11 focus:border-cyber-500 focus-visible:ring-1 focus-visible:ring-cyber-500 focus-visible:ring-offset-0"
                  />
                </div>

                {/* Drag-and-Drop PDF Upload Area */}
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-white/90">
                    Certificate PDF <span className="text-white/45 text-xs">(max 10 MB)</span>
                  </label>
                  <label
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDragging(true);
                    }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setIsDragging(false);
                      const dropped = e.dataTransfer.files?.[0] || null;
                      handleFileSelect(dropped);
                    }}
                    className={`flex flex-col items-center justify-center gap-2 px-6 py-8 rounded-xl border-2 border-dashed cursor-pointer transition-all text-center ${
                      isDragging
                        ? "border-cyber-500 bg-cyber-500/10"
                        : uploadFile
                        ? "border-cyber-500/50 bg-[#171717]"
                        : "border-[#2e2e2e] bg-[#161616] hover:border-cyber-500/50 hover:bg-[#191919]"
                    }`}
                  >
                    {uploadFile ? (
                      <>
                        <div className="p-2.5 rounded-full bg-cyber-500/15 text-cyber-400">
                          <FileCheck2 className="w-6 h-6" />
                        </div>
                        <p className="text-sm font-medium text-white break-all">
                          {uploadFile.name}
                        </p>
                        <p className="text-xs text-white/50">
                          {(uploadFile.size / 1024).toFixed(1)} KB · Click or drop to replace
                        </p>
                      </>
                    ) : (
                      <>
                        <div className="p-2.5 rounded-full bg-[#222222] text-cyber-400">
                          <Upload className="w-6 h-6" />
                        </div>
                        <p className="text-sm font-medium text-white/85">
                          Drag & drop your PDF here, or{" "}
                          <span className="text-cyber-400 underline underline-offset-2">
                            browse
                          </span>
                        </p>
                        <p className="text-xs text-white/45">
                          Only genuine .pdf documents up to 10 MB
                        </p>
                      </>
                    )}
                    <input
                      type="file"
                      accept="application/pdf,.pdf"
                      className="hidden"
                      onChange={(e) => handleFileSelect(e.target.files?.[0] || null)}
                    />
                  </label>
                </div>

                <div className="pt-2 flex items-center justify-end gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => navigateToView("certificates")}
                    className="bg-transparent border-[#2a2a2a] text-white/80 hover:bg-[#1a1a1a]"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={uploadSubmitting}
                    className="btn-primary h-11 px-6 text-sm font-semibold"
                  >
                    {uploadSubmitting ? (
                      <span className="inline-flex items-center gap-2">
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Uploading...
                      </span>
                    ) : (
                      "Upload Certificate"
                    )}
                  </Button>
                </div>
              </form>
            </div>
          )}

          {activeView === "account" && (
            <div className="max-w-xl mx-auto bg-[#111111] border border-[#262626] rounded-xl p-6 sm:p-8 shadow-glow">
              <div className="mb-6">
                <h2 className="text-xl font-bold text-white">Account Settings</h2>
                <p className="text-sm text-white/60 mt-1">
                  Updating your username or password will invalidate your current session and require signing in again.
                </p>
              </div>

              <form onSubmit={handleAccountSubmit} className="space-y-5">
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-white/90">
                    Admin Username
                  </label>
                  <Input
                    type="text"
                    value={newUsername}
                    onChange={(e) => setNewUsername(e.target.value)}
                    className="bg-[#1a1a1a] border-[#2a2a2a] text-white h-11 focus:border-cyber-500 focus-visible:ring-1 focus-visible:ring-cyber-500 focus-visible:ring-offset-0"
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-medium text-white/90">
                    Current Password <span className="text-cyber-500">*</span>
                  </label>
                  <PasswordInput
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Required to save changes"
                    autoComplete="current-password"
                    className="bg-[#1a1a1a] border-[#2a2a2a] text-white h-11 focus:border-cyber-500 focus-visible:ring-1 focus-visible:ring-cyber-500 focus-visible:ring-offset-0"
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-medium text-white/90">
                    New Password{" "}
                    <span className="text-white/40 text-xs">(optional, min 8 chars)</span>
                  </label>
                  <PasswordInput
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Leave blank to keep current password"
                    autoComplete="new-password"
                    className="bg-[#1a1a1a] border-[#2a2a2a] text-white h-11 focus:border-cyber-500 focus-visible:ring-1 focus-visible:ring-cyber-500 focus-visible:ring-offset-0"
                  />
                </div>

                {newPassword && (
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-white/90">
                      Confirm New Password
                    </label>
                    <PasswordInput
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter new password"
                      autoComplete="new-password"
                      className="bg-[#1a1a1a] border-[#2a2a2a] text-white h-11 focus:border-cyber-500 focus-visible:ring-1 focus-visible:ring-cyber-500 focus-visible:ring-offset-0"
                    />
                  </div>
                )}

                <div className="pt-2">
                  <Button
                    type="submit"
                    disabled={accountSaving}
                    className="btn-primary h-11 px-6 text-sm font-semibold w-full sm:w-auto"
                  >
                    {accountSaving ? (
                      <span className="inline-flex items-center gap-2">
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Updating...
                      </span>
                    ) : (
                      "Save & Re-authenticate"
                    )}
                  </Button>
                </div>
              </form>
            </div>
          )}
        </main>
      </div>

      {/* Edit / Replace PDF Modal */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="bg-[#111111] border-[#262626] text-white sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-white">
              Edit {editingCert?.full_code}
            </DialogTitle>
            <DialogDescription className="text-white/60">
              Prefix is locked automatically. Enter only the numeric certificate suffix.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSaveEdit} className="space-y-4 mt-2">
            <div className="space-y-2">
              <label className="block text-sm font-medium text-white/90">
                Certificate Type
              </label>
              <div className="grid grid-cols-2 p-1 bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg">
                {(["course", "internship"] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setEditType(t)}
                    className={`py-2 rounded-md text-sm font-medium capitalize transition-colors ${
                      editType === t
                        ? "bg-cyber-500 text-white"
                        : "text-[#9ca3af] hover:text-white"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-white/90">
                Certificate Number (Digits Only)
              </label>
              <div className="flex items-stretch">
                <span className="inline-flex items-center px-3 rounded-l-md bg-[#1a1a1a] border border-r-0 border-[#2a2a2a] text-cyber-400 font-mono text-sm select-none">
                  {PREFIX_MAP[editType]}
                </span>
                <Input
                  type="text"
                  inputMode="numeric"
                  pattern="\d*"
                  value={editSuffix}
                  onChange={(e) => setEditSuffix(e.target.value.replace(/\D/g, ""))}
                  placeholder="001"
                  className="rounded-l-none bg-[#262626] border-[#333333] text-white font-mono h-11 focus:border-cyber-500 focus-visible:ring-1 focus-visible:ring-cyber-500 focus-visible:ring-offset-0"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-white/90">
                Holder Name
              </label>
              <Input
                type="text"
                value={editHolder}
                onChange={(e) => setEditHolder(e.target.value)}
                placeholder="e.g. Isha Sonaria"
                className="bg-[#262626] border-[#333333] text-white h-11 focus:border-cyber-500 focus-visible:ring-1 focus-visible:ring-cyber-500 focus-visible:ring-offset-0"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-white/90">
                Replace PDF (optional)
              </label>
              <label className="flex items-center justify-center gap-2 px-4 py-3 rounded-lg border border-dashed border-[#333333] bg-[#1a1a1a] hover:border-cyber-500/60 cursor-pointer transition-colors text-sm text-white/75">
                <Upload className="w-4 h-4 text-cyber-500" />
                <span className="truncate">
                  {editFile ? editFile.name : "Choose replacement .pdf file..."}
                </span>
                <input
                  type="file"
                  accept="application/pdf,.pdf"
                  className="hidden"
                  onChange={(e) => setEditFile(e.target.files?.[0] || null)}
                />
              </label>
            </div>

            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditOpen(false)}
                className="bg-transparent border-[#2a2a2a] text-white/80 hover:bg-[#1a1a1a]"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={editSubmitting}
                className="btn-primary"
              >
                {editSubmitting ? (
                  <span className="inline-flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Saving...
                  </span>
                ) : (
                  "Save Changes"
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Modal */}
      <Dialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <DialogContent className="bg-[#111111] border-[#262626] text-white sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-white">Delete Certificate</DialogTitle>
            <DialogDescription className="text-white/60">
              Are you sure you want to permanently delete{" "}
              <span className="font-mono text-white">{deleteTarget?.full_code}</span> (
              {deleteTarget?.holder_name})? This removes both the database record and the PDF from storage.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeleteTarget(null)}
              className="bg-transparent border-[#2a2a2a] text-white/80 hover:bg-[#1a1a1a]"
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={handleConfirmDelete}
              className="bg-cyber-500 hover:bg-cyber-600 text-white"
            >
              Delete Permanently
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Admin;
