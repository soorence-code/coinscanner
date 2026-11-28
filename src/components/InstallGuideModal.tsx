import React, { useState, useEffect } from 'react';
import {
  Download,
  X,
  Smartphone,
  QrCode,
  CheckCircle2,
  Copy,
  Check,
  Package,
  Globe,
  Github,
  ExternalLink,
  ShieldCheck,
} from 'lucide-react';
import {
  getApkDownloadUrl,
  getGithubRepo,
  setGithubRepo,
  getCloudflareHostUrl,
  setCloudflareHostUrl,
} from '../services/api';

interface InstallGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  appUrl: string;
  deferredPrompt?: any;
}

export const InstallGuideModal: React.FC<InstallGuideModalProps> = ({
  isOpen,
  onClose,
  appUrl,
  deferredPrompt,
}) => {
  const [activeMode, setActiveMode] = useState<'apk' | 'pwa'>('apk');
  const [copied, setCopied] = useState(false);
  const [repoInput, setRepoInput] = useState(() => getGithubRepo());
  const [cfInput, setCfInput] = useState(() => getCloudflareHostUrl());
  const [hostedApkAvailable, setHostedApkAvailable] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    // Check if /TokenRadar.apk is hosted directly on Cloudflare/server
    fetch('/TokenRadar.apk', { method: 'HEAD' })
      .then((res) => {
        const ct = res.headers.get('content-type') || '';
        setHostedApkAvailable(
          res.ok && (ct.includes('android') || ct.includes('octet-stream') || ct.includes('zip'))
        );
      })
      .catch(() => setHostedApkAvailable(false));
  }, [isOpen]);

  if (!isOpen) return null;

  const apkUrl = getApkDownloadUrl(hostedApkAvailable);
  const activeQrTarget = activeMode === 'apk' && apkUrl ? apkUrl : appUrl;

  const qrCodeUrl = `https://quickchart.io/qr?text=${encodeURIComponent(
    activeQrTarget
  )}&size=200&dark=00e5ff&light=0a0e17`;

  const handleCopyLink = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSaveRepo = (val: string) => {
    setRepoInput(val);
    setGithubRepo(val);
  };

  const handleSaveCf = (val: string) => {
    setCfInput(val);
    setCloudflareHostUrl(val);
  };

  const handleNativeInstall = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        onClose();
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-[#101726] border border-cyan-500/40 rounded-3xl w-full max-w-sm max-h-[92vh] flex flex-col overflow-hidden shadow-2xl animate-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="px-4 py-3 bg-[#0d1322] border-b border-slate-800 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-emerald-600 to-cyan-500 flex items-center justify-center text-white shadow-sm">
              <Package className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-xs font-bold text-white">Get TokenRadar on Android</h3>
              <p className="text-[10px] text-slate-400">APK Package &amp; Cloudflare Host Sync</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Mode Switcher */}
        <div className="px-4 pt-3 shrink-0">
          <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#080c14] rounded-xl border border-slate-800 text-xs">
            <button
              type="button"
              onClick={() => setActiveMode('apk')}
              className={`py-1.5 px-2 rounded-lg font-bold flex items-center justify-center gap-1.5 transition-all ${
                activeMode === 'apk'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Package className="w-3.5 h-3.5" />
              <span>Android APK</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveMode('pwa')}
              className={`py-1.5 px-2 rounded-lg font-bold flex items-center justify-center gap-1.5 transition-all ${
                activeMode === 'pwa'
                  ? 'bg-cyan-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Globe className="w-3.5 h-3.5" />
              <span>Web App (PWA)</span>
            </button>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="p-4 space-y-3 text-xs overflow-y-auto flex-1">
          {activeMode === 'apk' ? (
            <>
              {/* Direct APK Download or GitHub Repo Link */}
              {apkUrl ? (
                <div className="space-y-2.5">
                  <a
                    href={apkUrl}
                    download="TokenRadar.apk"
                    target="_blank"
                    rel="noreferrer"
                    className="w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-emerald-600 to-cyan-600 hover:from-emerald-500 hover:to-cyan-500 text-white font-bold text-xs shadow-lg shadow-emerald-600/25 flex items-center justify-center gap-2 transition-all"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download TokenRadar.apk</span>
                    <ExternalLink className="w-3.5 h-3.5 opacity-80" />
                  </a>

                  <div className="bg-[#0b0f19] border border-slate-800 rounded-2xl p-3 flex flex-col items-center text-center">
                    <span className="text-[11px] font-semibold text-slate-300 mb-2 flex items-center gap-1.5">
                      <QrCode className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Scan with Android Camera to Download APK:</span>
                    </span>
                    <div className="p-2 bg-[#0a0e17] rounded-xl border border-slate-800">
                      <img
                        src={qrCodeUrl}
                        alt="Scan to download TokenRadar.apk"
                        className="w-32 h-32 rounded-lg object-contain"
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-3 bg-emerald-950/25 border border-emerald-800/50 rounded-xl space-y-1.5">
                  <div className="flex items-center gap-1.5 font-bold text-emerald-300 text-[11px]">
                    <Github className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Connect Your GitHub Repo for 1-Tap APK Download</span>
                  </div>
                  <p className="text-[10px] text-slate-300 leading-relaxed">
                    Your project includes an automated GitHub Action (<code className="text-cyan-300">.github/workflows/build-apk.yml</code>) that compiles a real <strong>TokenRadar.apk</strong> on every push and publishes it to GitHub Releases.
                  </p>
                </div>
              )}

              {/* GitHub Repo & Cloudflare Host Config */}
              <div className="bg-[#0b0f19] border border-slate-800 rounded-xl p-3 space-y-2.5">
                <div>
                  <label className="text-[10px] font-semibold text-slate-300 block mb-1">
                    GitHub Repository (<span className="text-slate-500">username/repo</span>):
                  </label>
                  <input
                    type="text"
                    value={repoInput}
                    onChange={(e) => handleSaveRepo(e.target.value)}
                    placeholder="e.g. yourname/tokenradar-crypto-watchlist"
                    className="w-full bg-[#080c14] border border-slate-700 rounded-lg px-2.5 py-1.5 text-[11px] font-mono text-cyan-300 placeholder-slate-600 focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-semibold text-slate-300 block mb-1">
                    Cloudflare Pages Host URL (<span className="text-slate-500">for APK API scans</span>):
                  </label>
                  <input
                    type="text"
                    value={cfInput}
                    onChange={(e) => handleSaveCf(e.target.value)}
                    placeholder="https://your-app.pages.dev"
                    className="w-full bg-[#080c14] border border-slate-700 rounded-lg px-2.5 py-1.5 text-[11px] font-mono text-emerald-300 placeholder-slate-600 focus:outline-none focus:border-emerald-500"
                  />
                </div>

                {apkUrl && (
                  <div className="flex items-center gap-1.5 bg-[#080c14] border border-slate-800 rounded-lg px-2 py-1">
                    <span className="text-[10px] font-mono text-slate-300 truncate flex-1">
                      {apkUrl}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopyLink(apkUrl)}
                      className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-white"
                      title="Copy APK URL"
                    >
                      {copied ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                )}
              </div>

              {/* Step-by-Step Build & Install Instructions */}
              <div className="bg-[#080c14] border border-slate-800/80 rounded-xl p-3 space-y-1.5">
                <span className="font-bold text-white text-[11px] block">
                  How to Build &amp; Install the APK:
                </span>
                <div className="space-y-1.5 text-[10px] text-slate-300 leading-snug">
                  <div className="flex items-start gap-2">
                    <span className="w-4 h-4 rounded-full bg-emerald-950 text-emerald-400 border border-emerald-800 flex items-center justify-center text-[9px] font-bold shrink-0">
                      1
                    </span>
                    <span>
                      In GitHub Repo <strong>Settings → Secrets and variables → Actions → Variables</strong>, add <code className="text-emerald-300">CLOUDFLARE_URL</code> (your <code className="text-slate-400">*.pages.dev</code> link).
                    </span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="w-4 h-4 rounded-full bg-emerald-950 text-emerald-400 border border-emerald-800 flex items-center justify-center text-[9px] font-bold shrink-0">
                      2
                    </span>
                    <span>
                      Push to <code className="text-cyan-300">main</code>. GitHub Actions automatically builds <strong>TokenRadar.apk</strong> via Capacitor + Gradle (~2 mins).
                    </span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="w-4 h-4 rounded-full bg-emerald-950 text-emerald-400 border border-emerald-800 flex items-center justify-center text-[9px] font-bold shrink-0">
                      3
                    </span>
                    <span>
                      Download <strong>TokenRadar.apk</strong> from your repo&apos;s <strong>Releases</strong> (or tap the button above) and open it on Android.
                    </span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="w-4 h-4 rounded-full bg-emerald-950 text-emerald-400 border border-emerald-800 flex items-center justify-center text-[9px] font-bold shrink-0">
                      4
                    </span>
                    <span>
                      When Android asks, allow <strong>&quot;Install unknown apps&quot;</strong> for Chrome/Files and tap <strong>Install</strong>.
                    </span>
                  </div>
                </div>
                <div className="pt-1.5 border-t border-slate-800/80 text-[10px] text-cyan-400 flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                  <span>APK connects straight to your Cloudflare host for live Gemini scans.</span>
                </div>
              </div>
            </>
          ) : (
            <>
              {/* Quick 1-Tap PWA Install Button if browser supports it */}
              {deferredPrompt && (
                <button
                  onClick={handleNativeInstall}
                  className="w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-cyan-600 to-emerald-600 hover:from-cyan-500 hover:to-emerald-500 text-white font-bold text-xs shadow-lg shadow-cyan-600/30 flex items-center justify-center gap-2 transition-all"
                >
                  <Download className="w-4 h-4" />
                  <span>Tap to Install on this Device</span>
                </button>
              )}

              {/* QR Code to scan with phone camera */}
              <div className="bg-[#0b0f19] border border-slate-800 rounded-2xl p-3 flex flex-col items-center text-center">
                <span className="text-[11px] font-semibold text-slate-300 mb-2 flex items-center gap-1.5">
                  <QrCode className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Scan with your Android Camera:</span>
                </span>
                <div className="p-2 bg-[#0a0e17] rounded-xl border border-slate-800 shadow-inner">
                  <img
                    src={qrCodeUrl}
                    alt="Scan to open on phone"
                    className="w-32 h-32 rounded-lg object-contain"
                  />
                </div>
                <span className="text-[10px] text-slate-400 mt-2">
                  Opens the app instantly in Chrome on your phone
                </span>
              </div>

              {/* Direct Shareable Link */}
              <div className="space-y-1">
                <span className="text-[10px] text-slate-400 font-medium">Or open this link on your phone:</span>
                <div className="flex items-center gap-1.5 bg-[#080c14] border border-slate-800 rounded-xl px-2.5 py-1.5">
                  <span className="text-[11px] font-mono text-cyan-300 truncate flex-1">
                    {appUrl}
                  </span>
                  <button
                    onClick={() => handleCopyLink(appUrl)}
                    className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
                    title="Copy link"
                  >
                    {copied ? (
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              </div>

              {/* 3 Step Android Chrome Instructions */}
              <div className="bg-[#080c14] border border-slate-800/80 rounded-xl p-3 space-y-2">
                <span className="font-bold text-white text-[11px] block">
                  3 Steps to Install Web App (No APK needed):
                </span>
                <div className="space-y-1.5 text-[11px] text-slate-300">
                  <div className="flex items-start gap-2">
                    <span className="w-4 h-4 rounded-full bg-cyan-950 text-cyan-400 border border-cyan-800 flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5">
                      1
                    </span>
                    <span>
                      Open the link in <strong>Google Chrome</strong> on your phone.
                    </span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="w-4 h-4 rounded-full bg-cyan-950 text-cyan-400 border border-cyan-800 flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5">
                      2
                    </span>
                    <span>
                      Tap the <strong>three dots (⋮)</strong> menu at the top-right of Chrome.
                    </span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="w-4 h-4 rounded-full bg-cyan-950 text-cyan-400 border border-cyan-800 flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5">
                      3
                    </span>
                    <span>
                      Tap <strong>&quot;Install app&quot;</strong> or <strong>&quot;Add to Home screen&quot;</strong>.
                    </span>
                  </div>
                </div>
                <div className="mt-2 pt-2 border-t border-slate-800/80 text-[10px] text-emerald-400 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Runs full-screen with home screen icon &amp; offline support!</span>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="px-4 py-3 bg-[#0d1322] border-t border-slate-800 flex items-center justify-end shrink-0">
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
