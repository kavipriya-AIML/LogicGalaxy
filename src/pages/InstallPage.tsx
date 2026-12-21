import { useEffect, useState } from 'react';
import { Download, Smartphone, Globe, CheckCircle2 } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export function InstallPage() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice;
    if (choice.outcome === 'accepted') {
      setInstalled(true);
      setDeferredPrompt(null);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6">
      <div>
        <span className="text-xs font-bold uppercase tracking-widest text-cyan-300">
          Progressive Web App &amp; Mobile
        </span>
        <h1 className="text-3xl font-extrabold text-white">Install LogicGalaxy</h1>
        <p className="mt-1 text-sm text-slate-400">
          Run LogicGalaxy like a native app on desktop, iOS, and Android with offline shell fallback and TWA Android packaging support.
        </p>
      </div>

      <div className="glass-panel rounded-2xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Globe className="h-7 w-7 text-cyan-300" />
            <div>
              <h2 className="font-bold text-white">Install Progressive Web App (PWA)</h2>
              <p className="text-xs text-slate-400">
                Caches the app shell safely without caching private student account API data.
              </p>
            </div>
          </div>

          {installed ? (
            <span className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500/20 px-4 py-2 text-xs font-bold text-emerald-300">
              <CheckCircle2 className="h-4 w-4" /> App Installed
            </span>
          ) : deferredPrompt ? (
            <button
              type="button"
              onClick={handleInstall}
              className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-500 px-5 py-2.5 text-sm font-bold text-white shadow"
            >
              <Download className="h-4 w-4" /> Install LogicGalaxy App
            </button>
          ) : (
            <span className="rounded-xl border border-slate-700 bg-space-950 px-3 py-2 text-xs text-slate-300">
              Use browser menu → &quot;Install app&quot; / &quot;Add to Home Screen&quot;
            </span>
          )}
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-800 bg-space-950/70 p-4 text-xs text-slate-300">
            <div className="font-bold text-white">Desktop &amp; Android Chrome / Edge</div>
            <ol className="mt-2 list-decimal space-y-1 pl-4">
              <li>Open the deployed HTTPS LogicGalaxy URL.</li>
              <li>Click the Install icon in the address bar (or browser menu → Install app).</li>
              <li>Launch LogicGalaxy from your desktop or home screen.</li>
            </ol>
          </div>
          <div className="rounded-xl border border-slate-800 bg-space-950/70 p-4 text-xs text-slate-300">
            <div className="font-bold text-white">iPhone / iPad (Safari)</div>
            <ol className="mt-2 list-decimal space-y-1 pl-4">
              <li>Open LogicGalaxy in Safari.</li>
              <li>Tap the Share icon at the bottom of Safari.</li>
              <li>Tap &quot;Add to Home Screen&quot; and confirm.</li>
            </ol>
          </div>
        </div>
      </div>

      <div className="glass-panel rounded-2xl p-6">
        <div className="flex items-center gap-2">
          <Smartphone className="h-5 w-5 text-violet-300" />
          <h2 className="font-bold text-white">Android APK Packaging (Trusted Web Activity)</h2>
        </div>
        <p className="mt-2 text-xs leading-relaxed text-slate-300">
          LogicGalaxy includes a ready-to-use TWA manifest at{' '}
          <code className="text-cyan-300">android/twa-manifest.json</code> and Digital Asset Links template at{' '}
          <code className="text-cyan-300">public/.well-known/assetlinks.json.example</code>. Once you deploy to HTTPS and have JDK 17 + Android SDK + Bubblewrap CLI installed, run{' '}
          <code className="text-cyan-300">bubblewrap build</code> to generate a signed APK/AAB. Full steps are in{' '}
          <code className="text-cyan-300">docs/ANDROID_APK.md</code>.
        </p>
      </div>
    </div>
  );
}
