
const express = require('express')
const cors = require('cors')
const { execFile } = require('child_process')
const fs = require('fs')
const path = require('path')
const os = require('os')
const crypto = require('crypto')

const app = express()
const PORT = 5000

app.use(cors({
  origin: 'http://localhost:5173',
}))

app.use(express.json({ limit: '10kb' }))

app.get('/', (req, res) => {
  res.json({
    message: 'ReelSave API is running!',
  })
})

app.post('/api/download', async (req, res) => {
  const { url } = req.body

  if (!url) {
    return res.status(400).json({
      error: 'Please provide a video URL.',
    })
  }

  let parsedUrl

  try {
    parsedUrl = new URL(url)
  } catch {
    return res.status(400).json({
      error: 'Invalid URL.',
    })
  }

  if (
    !['instagram.com', 'www.instagram.com'].includes(
      parsedUrl.hostname
    ) ||
    parsedUrl.protocol !== 'https:'
  ) {
    return res.status(400).json({
      error: 'Only HTTPS Instagram URLs are supported.',
    })
  }

  if (
    !['/reel/', '/reels/', '/p/', '/tv/'].some(
      (prefix) => parsedUrl.pathname.includes(prefix)
    )
  ) {
    return res.status(400).json({
      error: 'Please provide an Instagram Reel or video post URL.',
    })
  }

  const tempDir = path.join(
    os.tmpdir(),
    'reelsave-' + crypto.randomUUID()
  )

  fs.mkdirSync(tempDir, { recursive: true })

  const outputTemplate = path.join(
    tempDir,
    'video.%(ext)s'
  )

  const args = [
    '--no-playlist',
    '--no-warnings',
    '--format',
    'best[ext=mp4]/best',
    '--output',
    outputTemplate,
    '--print',
    'after_move:filepath',
    url,
  ]

  const executable = process.platform === 'win32'
    ? 'py'
    : 'python3'

  const executableArgs = process.platform === 'win32'
    ? ['-m', 'yt_dlp', ...args]
    : ['-m', 'yt_dlp', ...args]

  execFile(
    executable,
    executableArgs,
    {
      timeout: 120000,
      maxBuffer: 5 * 1024 * 1024,
    },
    async (error, stdout, stderr) => {
      if (error) {
        fs.rmSync(tempDir, {
          recursive: true,
          force: true,
        })

        console.error('Download error:', stderr)

        return res.status(500).json({
          error:
            'Unable to retrieve this video. It may be private, unavailable, or blocked by Instagram.',
        })
      }

      const filePath = stdout
        .trim()
        .split(/\r?\n/)
        .pop()

      if (!filePath || !fs.existsSync(filePath)) {
        fs.rmSync(tempDir, {
          recursive: true,
          force: true,
        })

        return res.status(500).json({
          error: 'Video file was not generated.',
        })
      }

      res.download(
        filePath,
        'reelsave-video.mp4',
        (downloadError) => {
          fs.rmSync(tempDir, {
            recursive: true,
            force: true,
          })

          if (downloadError) {
            console.error(downloadError)
          }
        }
      )
    }
  )
})

app.listen(PORT, () => {
  console.log(`ReelSave backend running on http://localhost:${PORT}`)
})
