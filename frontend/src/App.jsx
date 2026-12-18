
import { useState } from 'react'
import {
  Download,
  Link as LinkIcon,
  ShieldCheck,
  Zap,
  Smartphone,
  CheckCircle,
  AlertCircle,
  X,
} from 'lucide-react'

function App() {
  const [url, setUrl] = useState('')
  const [message, setMessage] = useState('')
  const [status, setStatus] = useState('')
  const [loading, setLoading] = useState(false)


  const handleDownload = async () => {
    setMessage('')
    setStatus('')

    if (!url.trim()) {
      setStatus('error')
      setMessage('Please paste an Instagram video URL first.')
      return
    }

    try {
      const parsedUrl = new URL(url.trim())

      if (
        !['instagram.com', 'www.instagram.com'].includes(
          parsedUrl.hostname
        ) ||
        !['/reel/', '/reels/', '/p/', '/tv/'].some(
          (prefix) => parsedUrl.pathname.includes(prefix)
        )
      ) {
        setStatus('error')
        setMessage('Please enter a valid Instagram video URL.')
        return
      }
    } catch {
      setStatus('error')
      setMessage('Please enter a valid URL.')
      return
    }

    setLoading(true)

    try {
      const response = await fetch(
        'https://reelsave-api-ue5o.onrender.com/api/download',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            url: url.trim(),
          }),
        }
      )

      if (!response.ok) {
        const result = await response.json()
        throw new Error(result.error || 'Download failed.')
      }

      const blob = await response.blob()
      const downloadUrl = window.URL.createObjectURL(blob)

      const link = document.createElement('a')
      link.href = downloadUrl
      link.download = 'reelsave-video.mp4'

      document.body.appendChild(link)
      link.click()
      link.remove()

      window.URL.revokeObjectURL(downloadUrl)

      setStatus('success')
      setMessage('Video download completed!')
    } catch (error) {
      setStatus('error')
      setMessage(error.message || 'Unable to download video.')
    } finally {
      setLoading(false)
    }
  }


  return (
    <div className="min-h-screen bg-[#0b0b12] text-white">

      {/* Navbar */}
      <nav className="flex items-center justify-between px-6 md:px-12 py-5 border-b border-white/10">

        <div className="flex items-center gap-3">
          <div className="bg-gradient-to-br from-purple-500 to-pink-500 p-2 rounded-xl">
            <Zap size={24} />
          </div>

          <span className="text-xl font-bold">
            ReelSave
          </span>
        </div>

        <a
          href="#how-it-works"
          className="text-gray-400 hover:text-white transition"
        >
          How it works
        </a>
      </nav>

      {/* Main */}
      <main className="max-w-5xl mx-auto px-6 py-20 md:py-28 text-center">

        {/* Badge */}
        <div className="inline-flex items-center gap-2 rounded-full border border-purple-500/30 bg-purple-500/10 px-4 py-2 text-sm text-purple-300">
          <Zap size={16} />
          Simple & Fast Video Downloader
        </div>

        {/* Heading */}
        <h1 className="mt-8 text-4xl md:text-6xl font-bold leading-tight">
          Download Instagram

          <span className="block bg-gradient-to-r from-purple-400 to-pink-500 bg-clip-text text-transparent">
            Reels & Videos
          </span>
        </h1>

        {/* Description */}
        <p className="mt-6 text-gray-400 text-lg max-w-2xl mx-auto">
          Paste a video link and get started.
          A clean, simple interface for accessing
          videos you own or have permission to download.
        </p>

        {/* Input Box */}
        <div className="mt-12 max-w-2xl mx-auto rounded-2xl border border-white/10 bg-white/5 p-3 flex flex-col sm:flex-row gap-3">

          <div className="flex items-center gap-3 flex-1 px-4">

            <LinkIcon
              className="text-gray-500 shrink-0"
              size={20}
            />

            <input
              type="url"
              value={url}
              onChange={(e) => {
                setUrl(e.target.value)
                setMessage('')
                setStatus('')
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  handleDownload()
                }
              }}
              placeholder="Paste Instagram video URL here..."
              className="bg-transparent w-full outline-none py-4 text-white placeholder:text-gray-500"
            />

            {url && (
              <button
                onClick={() => {
                  setUrl('')
                  setMessage('')
                  setStatus('')
                }}
                className="text-gray-400 hover:text-white"
                aria-label="Clear URL"
              >
                <X size={18} />
              </button>
            )}
          </div>

          {/* Download Button */}
          <button
            onClick={handleDownload}
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-pink-500 px-7 py-4 font-semibold hover:opacity-90 transition disabled:opacity-50"
          >
            <Download size={20} />

            {loading ? 'Processing...' : 'Download'}
          </button>
        </div>

        {/* Message */}
        {message && (
          <div
            className={`mt-5 flex items-center justify-center gap-2 text-sm ${
              status === 'success'
                ? 'text-green-400'
                : 'text-red-400'
            }`}
          >
            {status === 'success' ? (
              <CheckCircle size={18} />
            ) : (
              <AlertCircle size={18} />
            )}

            {message}
          </div>
        )}

        {/* Privacy */}
        <p className="mt-4 text-sm text-gray-500">
          Only download content you own or have permission to use.
        </p>

        {/* Features */}
        <div className="grid md:grid-cols-3 gap-6 mt-24">

          {[
            {
              icon: Zap,
              title: 'Fast & Simple',
              text: 'Easy URL-based workflow.',
            },
            {
              icon: ShieldCheck,
              title: 'Privacy Focused',
              text: 'No Instagram passwords required.',
            },
            {
              icon: Smartphone,
              title: 'Mobile Friendly',
              text: 'Responsive design on every screen.',
            },
          ].map((feature, index) => (
            <div
              key={index}
              className="rounded-2xl border border-white/10 bg-white/5 p-8 hover:border-purple-500/30 transition"
            >
              <feature.icon
                className="mx-auto text-purple-400"
                size={32}
              />

              <h3 className="mt-5 text-xl font-semibold">
                {feature.title}
              </h3>

              <p className="mt-3 text-gray-400">
                {feature.text}
              </p>
            </div>
          ))}
        </div>

        {/* How it works */}
        <section id="how-it-works" className="mt-24">

          <h2 className="text-3xl font-bold">
            How it works
          </h2>

          <p className="mt-4 text-gray-400">
            Copy a permitted video URL, paste it above,
            and submit it for processing.
          </p>

        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/10 py-8 text-center text-gray-500 text-sm">
        ReelSave © 2026 · Independent project, not affiliated with Instagram.
      </footer>

    </div>
  )
}

export default App
