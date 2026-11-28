import { Capacitor } from '@capacitor/core';

const CF_HOST_KEY = 'tokenradar_cloudflare_url';
const GH_REPO_KEY = 'tokenradar_github_repo';

export function isNativeApp(): boolean {
  try {
    return Capacitor.isNativePlatform();
  } catch {
    return false;
  }
}

export function getCloudflareHostUrl(): string {
  if (typeof window !== 'undefined') {
    const saved = localStorage.getItem(CF_HOST_KEY);
    if (saved && saved.trim()) {
      return saved.trim().replace(/\/+$/, '');
    }
    // If running directly on Cloudflare Pages or web browser, current origin IS the host
    if (!isNativeApp() && window.location.origin.startsWith('http')) {
      return window.location.origin;
    }
  }
  const envUrl = import.meta.env.VITE_CLOUDFLARE_URL as string | undefined;
  return (envUrl || '').trim().replace(/\/+$/, '');
}

export function setCloudflareHostUrl(url: string): void {
  if (typeof window === 'undefined') return;
  const clean = url.trim().replace(/\/+$/, '');
  if (clean) {
    localStorage.setItem(CF_HOST_KEY, clean);
  } else {
    localStorage.removeItem(CF_HOST_KEY);
  }
}

export function getGithubRepo(): string {
  if (typeof window !== 'undefined') {
    const saved = localStorage.getItem(GH_REPO_KEY);
    if (saved && saved.trim()) {
      return saved.trim().replace(/^https?:\/\/github\.com\//, '').replace(/\/+$/, '');
    }
  }
  const envRepo = import.meta.env.VITE_GITHUB_REPO as string | undefined;
  return (envRepo || '').trim().replace(/^https?:\/\/github\.com\//, '').replace(/\/+$/, '');
}

export function setGithubRepo(repo: string): void {
  if (typeof window === 'undefined') return;
  const clean = repo.trim().replace(/^https?:\/\/github\.com\//, '').replace(/\/+$/, '');
  if (clean) {
    localStorage.setItem(GH_REPO_KEY, clean);
  } else {
    localStorage.removeItem(GH_REPO_KEY);
  }
}

export function getApkDownloadUrl(hostedApkExists = false): string {
  if (hostedApkExists) {
    return `${window.location.origin}/TokenRadar.apk`;
  }
  const envApk = import.meta.env.VITE_APK_URL as string | undefined;
  if (envApk && envApk.trim()) {
    return envApk.trim();
  }
  const repo = getGithubRepo();
  if (repo && repo.includes('/')) {
    return `https://github.com/${repo}/releases/latest/download/TokenRadar.apk`;
  }
  return '';
}

export function apiUrl(path: string): string {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  if (!isNativeApp()) {
    return normalized;
  }
  const host = getCloudflareHostUrl();
  if (host) {
    return `${host}${normalized}`;
  }
  return normalized;
}
