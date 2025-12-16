# Sermon Analysis PWA

A Progressive Web App that analyzes sermon transcripts and suggests relevant Bible passages using on-device AI. All processing happens locally in your browser - no data is ever sent to external servers.

## Features

- **YouTube Transcript Extraction**: Automatically extract transcripts from YouTube videos with captions
- **Manual Transcript Input**: Paste sermon transcripts directly for analysis
- **AI-Powered Analysis**: Uses Llama 3.2 running locally via WebLLM to identify themes and suggest Bible passages
- **Bible Integration**: Includes the World English Bible (WEB) translation for passage lookup
- **Offline Support**: Works offline after initial setup - analyze saved sermons without internet
- **Dark Mode**: Full dark mode support for comfortable reading
- **Local Storage**: All data stored in IndexedDB - completely private

## Live Demo

Visit the live app: [https://thesnowcrow.github.io/ideal-octo-parakeet/](https://thesnowcrow.github.io/ideal-octo-parakeet/)

## System Requirements

- **Browser**: Chrome 113+, Edge 113+, or other browsers with WebGPU support
- **Memory**: 4GB+ RAM (8GB+ recommended for larger models)
- **Storage**: ~1GB for model weights + Bible data
- **GPU**: Integrated or dedicated GPU with WebGPU support

## Getting Started

### Online Use

1. Visit the live demo link above
2. Click "Load Bible" to download the World English Bible data (~100 verses embedded, full version available)
3. Click "Load Model" to download the AI model (~600MB, one-time download)
4. Enter a YouTube URL or paste a transcript
5. Click "Analyze Sermon" to discover relevant Bible passages

### Local Development

```bash
# Clone the repository
git clone https://github.com/TheSnowCrow/ideal-octo-parakeet.git
cd ideal-octo-parakeet

# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Deployment to GitHub Pages

### Automatic Deployment

The repository includes a GitHub Actions workflow that automatically deploys to GitHub Pages when you push to the main branch.

1. Go to your repository settings
2. Navigate to Pages > Build and deployment
3. Select "GitHub Actions" as the source
4. Push to the main branch - deployment will happen automatically

### Manual Deployment

```bash
# Build and deploy
npm run build
npm run deploy
```

## Tech Stack

- **React 18** - UI framework
- **Vite** - Build tool with PWA plugin
- **Tailwind CSS** - Styling
- **WebLLM** - On-device AI inference (Llama 3.2)
- **IndexedDB** (via idb) - Local storage
- **React Router** - Client-side routing
- **Lucide React** - Icons

## Project Structure

```
sermon-analysis-pwa/
├── src/
│   ├── components/       # Reusable UI components
│   │   └── Layout.jsx
│   ├── contexts/         # React contexts
│   │   ├── ThemeContext.jsx
│   │   └── ModelContext.jsx
│   ├── pages/            # Page components
│   │   ├── Home.jsx
│   │   ├── Results.jsx
│   │   ├── History.jsx
│   │   ├── SermonDetail.jsx
│   │   ├── Settings.jsx
│   │   └── About.jsx
│   ├── utils/            # Utility functions
│   │   ├── database.js
│   │   ├── bibleLoader.js
│   │   └── youtubeTranscript.js
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── public/               # Static assets
│   ├── favicon.svg
│   └── pwa-*.svg
├── .github/workflows/    # GitHub Actions
│   └── deploy.yml
├── vite.config.js
├── tailwind.config.js
└── package.json
```

## How It Works

### AI Analysis

1. The app uses WebLLM to run Llama 3.2 (1B or 3B parameters) directly in your browser
2. The model is downloaded once and cached for future use
3. Sermon transcripts are analyzed locally - no data leaves your device
4. The AI identifies key themes and suggests relevant Bible passages

### YouTube Transcript Extraction

1. Enter a YouTube URL with available captions (auto-generated captions work too)
2. The app fetches the video page through a CORS proxy
3. Caption data is extracted and parsed
4. Falls back to manual paste if extraction fails

### Bible Data

- Uses the World English Bible (WEB) - a modern, public domain translation
- Essential verses are embedded for immediate use
- Full Bible can be loaded for complete coverage
- Stored in IndexedDB for offline access

## Privacy

This app is designed with privacy as a core principle:

- **No data collection**: No analytics, tracking, or telemetry
- **Local processing**: All AI analysis happens on your device
- **No accounts**: No registration or login required
- **No cloud storage**: All data stays in your browser's local storage
- **Open source**: Full transparency of what the code does

## Browser Compatibility

| Browser | Version | WebGPU | Status |
|---------|---------|--------|--------|
| Chrome | 113+ | Yes | Fully supported |
| Edge | 113+ | Yes | Fully supported |
| Firefox | Nightly | Flag | Experimental |
| Safari | 18+ | Partial | Limited support |

## Troubleshooting

### "WebGPU not supported"

- Ensure you're using Chrome 113+ or Edge 113+
- Check that WebGPU is enabled in chrome://flags
- Some older GPUs may not support WebGPU

### Model fails to load

- Ensure you have enough RAM (4GB+ recommended)
- Try closing other tabs/applications
- Check browser console for specific errors

### YouTube transcript not extracting

- Ensure the video has captions available
- Try a different video with manual captions
- Use the manual paste option as a fallback

### App not working offline

- Ensure Service Worker is registered (check DevTools > Application)
- The AI model must be loaded at least once while online
- Bible data must be loaded for passage lookup

## Contributing

Contributions are welcome! Please feel free to submit issues and pull requests.

## License

MIT License - see LICENSE file for details.

## Credits

- **AI Model**: [Llama 3.2](https://ai.meta.com/llama/) by Meta AI
- **WebLLM**: [MLC-AI](https://webllm.mlc.ai/)
- **Bible Text**: World English Bible (Public Domain)
- **Icons**: [Lucide](https://lucide.dev/)

---

Made with care for Bible study and sermon preparation.
