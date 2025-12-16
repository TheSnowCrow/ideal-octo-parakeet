import React from 'react';
import {
  BookOpen,
  Shield,
  Cpu,
  Database,
  Wifi,
  WifiOff,
  Github,
  Heart,
  ExternalLink
} from 'lucide-react';

function About() {
  return (
    <div className="max-w-3xl mx-auto space-y-8">
      {/* Header */}
      <div className="text-center space-y-4">
        <div className="w-20 h-20 bg-primary-100 dark:bg-primary-900/50 rounded-2xl flex items-center justify-center mx-auto">
          <BookOpen className="w-10 h-10 text-primary-600 dark:text-primary-400" />
        </div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
          Sermon Analysis PWA
        </h1>
        <p className="text-lg text-slate-600 dark:text-slate-300">
          AI-powered sermon analysis that runs entirely on your device
        </p>
      </div>

      {/* Features */}
      <section className="card p-6 space-y-6">
        <h2 className="text-xl font-semibold text-slate-900 dark:text-white">How It Works</h2>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="flex gap-4">
            <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900/50 rounded-lg flex items-center justify-center flex-shrink-0">
              <Cpu className="w-5 h-5 text-primary-600 dark:text-primary-400" />
            </div>
            <div>
              <h3 className="font-semibold text-slate-900 dark:text-white">On-Device AI</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                Uses WebLLM to run Llama 3.2 directly in your browser. No data is sent to external servers.
              </p>
            </div>
          </div>

          <div className="flex gap-4">
            <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900/50 rounded-lg flex items-center justify-center flex-shrink-0">
              <Database className="w-5 h-5 text-primary-600 dark:text-primary-400" />
            </div>
            <div>
              <h3 className="font-semibold text-slate-900 dark:text-white">Local Storage</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                All sermons and Bible data are stored in IndexedDB on your device.
              </p>
            </div>
          </div>

          <div className="flex gap-4">
            <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900/50 rounded-lg flex items-center justify-center flex-shrink-0">
              <WifiOff className="w-5 h-5 text-primary-600 dark:text-primary-400" />
            </div>
            <div>
              <h3 className="font-semibold text-slate-900 dark:text-white">Works Offline</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                After initial setup, analyze pasted transcripts and view saved sermons without internet.
              </p>
            </div>
          </div>

          <div className="flex gap-4">
            <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900/50 rounded-lg flex items-center justify-center flex-shrink-0">
              <Shield className="w-5 h-5 text-primary-600 dark:text-primary-400" />
            </div>
            <div>
              <h3 className="font-semibold text-slate-900 dark:text-white">Privacy First</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                Your sermon data never leaves your device. No accounts, no tracking, no cloud storage.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Bible Translation */}
      <section className="card p-6 space-y-4">
        <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Bible Translation</h2>
        <p className="text-slate-600 dark:text-slate-300">
          This app uses the <strong>World English Bible (WEB)</strong>, a modern English translation
          that is in the public domain. The WEB is based on the American Standard Version (1901)
          and provides clear, readable text while maintaining accuracy to the original languages.
        </p>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          The WEB uses "Yahweh" for the divine name and maintains a formal but accessible style
          suitable for study and devotional reading.
        </p>
      </section>

      {/* System Requirements */}
      <section className="card p-6 space-y-4">
        <h2 className="text-xl font-semibold text-slate-900 dark:text-white">System Requirements</h2>

        <div className="space-y-3">
          <div className="flex items-start gap-3">
            <div className="w-1.5 h-1.5 bg-primary-500 rounded-full mt-2"></div>
            <div>
              <p className="font-medium text-slate-900 dark:text-white">WebGPU Support</p>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Chrome 113+, Edge 113+, or other browsers with WebGPU enabled
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-1.5 h-1.5 bg-primary-500 rounded-full mt-2"></div>
            <div>
              <p className="font-medium text-slate-900 dark:text-white">Memory</p>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                4GB+ RAM recommended (8GB+ for larger models)
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-1.5 h-1.5 bg-primary-500 rounded-full mt-2"></div>
            <div>
              <p className="font-medium text-slate-900 dark:text-white">Storage</p>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                ~1GB for model weights + Bible data
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-1.5 h-1.5 bg-primary-500 rounded-full mt-2"></div>
            <div>
              <p className="font-medium text-slate-900 dark:text-white">GPU</p>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Dedicated or integrated GPU with WebGPU support
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Usage Tips */}
      <section className="card p-6 space-y-4">
        <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Tips for Best Results</h2>

        <ul className="space-y-3 text-slate-600 dark:text-slate-300">
          <li className="flex items-start gap-2">
            <span className="text-primary-600 dark:text-primary-400 font-bold">1.</span>
            <span>Use sermon transcripts with clear theological content for the most relevant Bible passage suggestions.</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-primary-600 dark:text-primary-400 font-bold">2.</span>
            <span>The first analysis will take longer as the AI model downloads and initializes (~600MB).</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-primary-600 dark:text-primary-400 font-bold">3.</span>
            <span>For YouTube videos, ensure captions are available (auto-generated captions work too).</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-primary-600 dark:text-primary-400 font-bold">4.</span>
            <span>Save important analyses - they're stored locally and available offline.</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-primary-600 dark:text-primary-400 font-bold">5.</span>
            <span>Export your sermons regularly as a backup.</span>
          </li>
        </ul>
      </section>

      {/* Privacy */}
      <section className="card p-6 space-y-4">
        <h2 className="text-xl font-semibold text-slate-900 dark:text-white flex items-center gap-2">
          <Shield className="w-5 h-5 text-green-500" />
          Privacy Statement
        </h2>

        <div className="space-y-3 text-slate-600 dark:text-slate-300">
          <p>
            <strong>No data collection:</strong> This app does not collect, store, or transmit any personal data
            to external servers.
          </p>
          <p>
            <strong>Local processing:</strong> All AI analysis happens on your device using WebGPU. Your sermon
            transcripts are never sent anywhere.
          </p>
          <p>
            <strong>No accounts:</strong> No registration or login required. All data stays in your browser's
            local storage (IndexedDB).
          </p>
          <p>
            <strong>Open source:</strong> The code is transparent and can be audited. What you see is what you get.
          </p>
        </div>
      </section>

      {/* Credits */}
      <section className="card p-6 space-y-4">
        <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Credits</h2>

        <div className="space-y-3 text-sm text-slate-600 dark:text-slate-300">
          <p>
            <strong>AI Model:</strong> Llama 3.2 by Meta AI, running via{' '}
            <a
              href="https://webllm.mlc.ai/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary-600 dark:text-primary-400 hover:underline"
            >
              WebLLM (MLC-AI)
            </a>
          </p>
          <p>
            <strong>Bible Text:</strong> World English Bible (Public Domain)
          </p>
          <p>
            <strong>Icons:</strong>{' '}
            <a
              href="https://lucide.dev/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary-600 dark:text-primary-400 hover:underline"
            >
              Lucide Icons
            </a>
          </p>
          <p>
            <strong>Framework:</strong> React + Vite + Tailwind CSS
          </p>
        </div>
      </section>

      {/* Footer */}
      <div className="text-center py-4 text-sm text-slate-500 dark:text-slate-400">
        <p className="flex items-center justify-center gap-1">
          Made with <Heart className="w-4 h-4 text-red-500" /> for Bible study
        </p>
        <p className="mt-2">
          Version 1.0.0
        </p>
      </div>
    </div>
  );
}

export default About;
