/**
 * YouTube Transcript Extractor
 * Client-side implementation that extracts transcripts from YouTube videos
 * Uses public CORS proxies to fetch data without API keys
 */

// CORS proxy options (in order of preference)
const CORS_PROXIES = [
  'https://corsproxy.io/?',
  'https://api.allorigins.win/raw?url=',
];

/**
 * Extract video ID from YouTube URL
 */
export function extractVideoId(url) {
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/v\/)([a-zA-Z0-9_-]{11})/,
    /^([a-zA-Z0-9_-]{11})$/ // Direct video ID
  ];

  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) {
      return match[1];
    }
  }

  return null;
}

/**
 * Fetch with CORS proxy fallback
 */
async function fetchWithCORS(url) {
  // Try direct fetch first (might work in some contexts)
  try {
    const response = await fetch(url);
    if (response.ok) {
      return await response.text();
    }
  } catch (e) {
    // Direct fetch failed, try proxies
  }

  // Try each CORS proxy
  for (const proxy of CORS_PROXIES) {
    try {
      const proxyUrl = `${proxy}${encodeURIComponent(url)}`;
      const response = await fetch(proxyUrl);
      if (response.ok) {
        return await response.text();
      }
    } catch (e) {
      continue;
    }
  }

  throw new Error('Failed to fetch URL through all proxies');
}

/**
 * Parse caption tracks from YouTube page HTML
 */
function parseCaptionTracks(html) {
  try {
    // Find the ytInitialPlayerResponse object
    const playerResponseMatch = html.match(/ytInitialPlayerResponse\s*=\s*({.+?})\s*;/);
    if (!playerResponseMatch) {
      // Try alternate format
      const altMatch = html.match(/"captions":\s*({.+?"captionTracks".+?})\s*,\s*"/);
      if (altMatch) {
        const captionsData = JSON.parse(`{${altMatch[0].slice(0, -2)}}`);
        return captionsData.captions?.playerCaptionsTracklistRenderer?.captionTracks || [];
      }
      return [];
    }

    const playerResponse = JSON.parse(playerResponseMatch[1]);
    const captionTracks = playerResponse?.captions?.playerCaptionsTracklistRenderer?.captionTracks;

    return captionTracks || [];
  } catch (e) {
    console.error('Error parsing caption tracks:', e);
    return [];
  }
}

/**
 * Parse transcript XML into text
 */
function parseTranscriptXML(xml) {
  const parser = new DOMParser();
  const doc = parser.parseFromString(xml, 'text/xml');
  const textElements = doc.querySelectorAll('text');

  const segments = [];
  textElements.forEach(element => {
    const start = parseFloat(element.getAttribute('start'));
    const duration = parseFloat(element.getAttribute('dur') || '0');
    const text = element.textContent
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/\n/g, ' ')
      .trim();

    if (text) {
      segments.push({
        start,
        duration,
        text
      });
    }
  });

  return segments;
}

/**
 * Extract video title from page HTML
 */
function extractVideoTitle(html) {
  // Try multiple patterns to find the title
  const patterns = [
    /<title>(.+?)\s*-\s*YouTube<\/title>/,
    /"title":\s*"([^"]+)"/,
    /og:title"\s+content="([^"]+)"/
  ];

  for (const pattern of patterns) {
    const match = html.match(pattern);
    if (match) {
      return match[1]
        .replace(/\\u0026/g, '&')
        .replace(/\\"/g, '"')
        .trim();
    }
  }

  return 'Untitled Video';
}

/**
 * Get transcript for a YouTube video
 * @param {string} urlOrId - YouTube URL or video ID
 * @param {function} onProgress - Progress callback
 * @returns {Promise<{title: string, transcript: string, segments: Array}>}
 */
export async function getYouTubeTranscript(urlOrId, onProgress) {
  const videoId = extractVideoId(urlOrId);

  if (!videoId) {
    throw new Error('Invalid YouTube URL or video ID');
  }

  onProgress?.({ phase: 'fetching', message: 'Fetching video page...' });

  // Fetch the YouTube video page
  const videoUrl = `https://www.youtube.com/watch?v=${videoId}`;
  const html = await fetchWithCORS(videoUrl);

  // Extract video title
  const title = extractVideoTitle(html);
  onProgress?.({ phase: 'parsing', message: 'Parsing video information...' });

  // Find caption tracks
  const captionTracks = parseCaptionTracks(html);

  if (captionTracks.length === 0) {
    throw new Error('No captions available for this video. Please paste the transcript manually.');
  }

  // Prefer English captions, fall back to auto-generated, then first available
  let selectedTrack = captionTracks.find(t => t.languageCode === 'en' && !t.kind);
  if (!selectedTrack) {
    selectedTrack = captionTracks.find(t => t.languageCode === 'en');
  }
  if (!selectedTrack) {
    selectedTrack = captionTracks[0];
  }

  onProgress?.({ phase: 'downloading', message: 'Downloading transcript...' });

  // Fetch the transcript
  const transcriptUrl = selectedTrack.baseUrl;
  const transcriptXML = await fetchWithCORS(transcriptUrl);

  onProgress?.({ phase: 'processing', message: 'Processing transcript...' });

  // Parse the transcript
  const segments = parseTranscriptXML(transcriptXML);

  if (segments.length === 0) {
    throw new Error('Failed to parse transcript. Please paste the transcript manually.');
  }

  // Combine into full transcript text
  const transcript = segments.map(s => s.text).join(' ');

  onProgress?.({ phase: 'complete', message: 'Transcript extracted successfully!' });

  return {
    videoId,
    title,
    url: videoUrl,
    transcript,
    segments,
    language: selectedTrack.languageCode,
    isAutoGenerated: selectedTrack.kind === 'asr'
  };
}

/**
 * Format transcript segments with timestamps
 */
export function formatTranscriptWithTimestamps(segments) {
  return segments.map(segment => {
    const minutes = Math.floor(segment.start / 60);
    const seconds = Math.floor(segment.start % 60);
    const timestamp = `${minutes}:${seconds.toString().padStart(2, '0')}`;
    return `[${timestamp}] ${segment.text}`;
  }).join('\n');
}

/**
 * Validate if a string looks like a transcript
 */
export function validateTranscript(text) {
  if (!text || typeof text !== 'string') {
    return { valid: false, error: 'No text provided' };
  }

  const trimmed = text.trim();

  if (trimmed.length < 100) {
    return { valid: false, error: 'Transcript seems too short (minimum 100 characters)' };
  }

  if (trimmed.length > 500000) {
    return { valid: false, error: 'Transcript is too long (maximum 500,000 characters)' };
  }

  // Check if it looks like actual text content
  const wordCount = trimmed.split(/\s+/).length;
  if (wordCount < 20) {
    return { valid: false, error: 'Transcript needs at least 20 words' };
  }

  return { valid: true, wordCount, charCount: trimmed.length };
}
