import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useModel } from '../contexts/ModelContext';
import { getYouTubeTranscript, extractVideoId, validateTranscript } from '../utils/youtubeTranscript';
import { loadBibleData, isBibleLoaded } from '../utils/bibleLoader';
import { saveSermon } from '../utils/database';
import {
  Youtube,
  FileText,
  ArrowRight,
  Loader2,
  AlertCircle,
  CheckCircle,
  Download,
  Sparkles
} from 'lucide-react';

function Home() {
  const navigate = useNavigate();
  const { isLoaded: modelLoaded, isLoading: modelLoading, loadProgress, loadingMessage, loadModel, analyzeSermon, error: modelError } = useModel();

  const [inputMode, setInputMode] = useState('youtube'); // 'youtube' or 'paste'
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [pastedTranscript, setPastedTranscript] = useState('');
  const [sermonTitle, setSermonTitle] = useState('');

  const [isExtracting, setIsExtracting] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [extractionStatus, setExtractionStatus] = useState('');
  const [analysisStatus, setAnalysisStatus] = useState('');
  const [error, setError] = useState('');

  const [bibleLoaded, setBibleLoaded] = useState(false);
  const [bibleLoading, setBibleLoading] = useState(false);
  const [bibleProgress, setBibleProgress] = useState({ progress: 0, message: '' });

  // Check Bible data on mount
  useEffect(() => {
    const checkBible = async () => {
      const loaded = await isBibleLoaded();
      setBibleLoaded(loaded);
    };
    checkBible();
  }, []);

  const handleLoadBible = async () => {
    setBibleLoading(true);
    try {
      await loadBibleData((progress) => {
        setBibleProgress(progress);
      });
      setBibleLoaded(true);
    } catch (err) {
      setError('Failed to load Bible data: ' + err.message);
    } finally {
      setBibleLoading(false);
    }
  };

  const handleLoadModel = async () => {
    try {
      await loadModel();
    } catch (err) {
      setError('Failed to load AI model: ' + err.message);
    }
  };

  const handleExtractAndAnalyze = async () => {
    setError('');
    let transcript = '';
    let title = '';
    let url = '';

    // Step 1: Get the transcript
    if (inputMode === 'youtube') {
      if (!youtubeUrl.trim()) {
        setError('Please enter a YouTube URL');
        return;
      }

      const videoId = extractVideoId(youtubeUrl);
      if (!videoId) {
        setError('Invalid YouTube URL. Please check and try again.');
        return;
      }

      setIsExtracting(true);
      try {
        const result = await getYouTubeTranscript(youtubeUrl, (progress) => {
          setExtractionStatus(progress.message);
        });
        transcript = result.transcript;
        title = result.title;
        url = result.url;
      } catch (err) {
        setError('Failed to extract transcript: ' + err.message);
        setIsExtracting(false);
        return;
      }
      setIsExtracting(false);
    } else {
      // Using pasted transcript
      const validation = validateTranscript(pastedTranscript);
      if (!validation.valid) {
        setError(validation.error);
        return;
      }
      transcript = pastedTranscript.trim();
      title = sermonTitle.trim() || 'Manual Transcript';
    }

    // Step 2: Analyze the transcript
    setIsAnalyzing(true);
    setAnalysisStatus('Preparing analysis...');

    try {
      const analysis = await analyzeSermon(transcript, (progress) => {
        setAnalysisStatus(progress.message);
      });

      // Step 3: Save the sermon
      const sermon = await saveSermon({
        title,
        url,
        transcript,
        analysis,
        inputMode,
        date: new Date().toISOString()
      });

      // Navigate to results
      navigate('/results', { state: { sermon } });
    } catch (err) {
      setError('Analysis failed: ' + err.message);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const isProcessing = isExtracting || isAnalyzing;
  const canAnalyze = modelLoaded && !isProcessing;

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      {/* Hero */}
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold text-slate-900 dark:text-white">
          Analyze Sermons with AI
        </h1>
        <p className="text-lg text-slate-600 dark:text-slate-300">
          Extract transcripts from YouTube or paste text to discover relevant Bible passages
        </p>
      </div>

      {/* Setup Status */}
      <div className="card p-6 space-y-4">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Setup Status</h2>

        {/* Bible Data */}
        <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
          <div className="flex items-center gap-3">
            {bibleLoaded ? (
              <CheckCircle className="w-5 h-5 text-green-500" />
            ) : bibleLoading ? (
              <Loader2 className="w-5 h-5 text-primary-500 animate-spin" />
            ) : (
              <Download className="w-5 h-5 text-slate-400" />
            )}
            <div>
              <p className="font-medium text-slate-900 dark:text-white">Bible Data</p>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {bibleLoaded
                  ? 'World English Bible loaded'
                  : bibleLoading
                  ? bibleProgress.message || 'Loading...'
                  : 'Required for passage lookup'}
              </p>
            </div>
          </div>
          {!bibleLoaded && !bibleLoading && (
            <button onClick={handleLoadBible} className="btn-secondary text-sm">
              Load Bible
            </button>
          )}
        </div>

        {/* AI Model */}
        <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
          <div className="flex items-center gap-3">
            {modelLoaded ? (
              <CheckCircle className="w-5 h-5 text-green-500" />
            ) : modelLoading ? (
              <Loader2 className="w-5 h-5 text-primary-500 animate-spin" />
            ) : (
              <Sparkles className="w-5 h-5 text-slate-400" />
            )}
            <div>
              <p className="font-medium text-slate-900 dark:text-white">AI Model</p>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {modelLoaded
                  ? 'Llama 3.2 ready'
                  : modelLoading
                  ? `${loadingMessage} (${loadProgress}%)`
                  : 'Required for analysis (~600MB download)'}
              </p>
            </div>
          </div>
          {!modelLoaded && !modelLoading && (
            <button onClick={handleLoadModel} className="btn-secondary text-sm">
              Load Model
            </button>
          )}
        </div>

        {modelError && (
          <div className="flex items-start gap-2 p-3 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 rounded-lg text-sm">
            <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
            <p>{modelError}</p>
          </div>
        )}
      </div>

      {/* Input Methods */}
      <div className="card overflow-hidden">
        {/* Tab Switcher */}
        <div className="flex border-b border-slate-200 dark:border-slate-700">
          <button
            onClick={() => setInputMode('youtube')}
            className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium transition-colors duration-200 ${
              inputMode === 'youtube'
                ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 border-b-2 border-primary-500'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700/50'
            }`}
          >
            <Youtube className="w-4 h-4" />
            YouTube URL
          </button>
          <button
            onClick={() => setInputMode('paste')}
            className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium transition-colors duration-200 ${
              inputMode === 'paste'
                ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 border-b-2 border-primary-500'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700/50'
            }`}
          >
            <FileText className="w-4 h-4" />
            Paste Transcript
          </button>
        </div>

        {/* Input Content */}
        <div className="p-6 space-y-4">
          {inputMode === 'youtube' ? (
            <>
              <label className="block">
                <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  YouTube Video URL
                </span>
                <input
                  type="url"
                  value={youtubeUrl}
                  onChange={(e) => setYoutubeUrl(e.target.value)}
                  placeholder="https://www.youtube.com/watch?v=..."
                  className="input-field mt-1"
                  disabled={isProcessing}
                />
              </label>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                The video must have captions/subtitles available. Auto-generated captions work too.
              </p>
            </>
          ) : (
            <>
              <label className="block">
                <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  Sermon Title (optional)
                </span>
                <input
                  type="text"
                  value={sermonTitle}
                  onChange={(e) => setSermonTitle(e.target.value)}
                  placeholder="Enter a title for this sermon"
                  className="input-field mt-1"
                  disabled={isProcessing}
                />
              </label>
              <label className="block">
                <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  Sermon Transcript
                </span>
                <textarea
                  value={pastedTranscript}
                  onChange={(e) => setPastedTranscript(e.target.value)}
                  placeholder="Paste the sermon transcript here..."
                  rows={10}
                  className="input-field mt-1 resize-y"
                  disabled={isProcessing}
                />
              </label>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Paste the full transcript text. Longer transcripts will be truncated for analysis.
              </p>
            </>
          )}

          {/* Error Display */}
          {error && (
            <div className="flex items-start gap-2 p-3 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 rounded-lg text-sm">
              <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
              <p>{error}</p>
            </div>
          )}

          {/* Processing Status */}
          {isProcessing && (
            <div className="flex items-center gap-3 p-4 bg-primary-50 dark:bg-primary-900/20 rounded-lg">
              <Loader2 className="w-5 h-5 text-primary-600 dark:text-primary-400 animate-spin" />
              <div>
                <p className="font-medium text-primary-900 dark:text-primary-100">
                  {isExtracting ? 'Extracting Transcript...' : 'Analyzing Sermon...'}
                </p>
                <p className="text-sm text-primary-700 dark:text-primary-300">
                  {isExtracting ? extractionStatus : analysisStatus}
                </p>
              </div>
            </div>
          )}

          {/* Analyze Button */}
          <button
            onClick={handleExtractAndAnalyze}
            disabled={!canAnalyze}
            className="w-full btn-primary py-3 flex items-center justify-center gap-2"
          >
            {isProcessing ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Processing...
              </>
            ) : (
              <>
                Analyze Sermon
                <ArrowRight className="w-5 h-5" />
              </>
            )}
          </button>

          {!modelLoaded && !modelLoading && (
            <p className="text-center text-sm text-slate-500 dark:text-slate-400">
              Load the AI model above to enable analysis
            </p>
          )}
        </div>
      </div>

      {/* Features */}
      <div className="grid md:grid-cols-3 gap-4">
        <div className="card p-4 text-center">
          <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900/50 rounded-lg flex items-center justify-center mx-auto mb-3">
            <Youtube className="w-6 h-6 text-primary-600 dark:text-primary-400" />
          </div>
          <h3 className="font-semibold text-slate-900 dark:text-white">Auto-Extract</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Automatically pull transcripts from YouTube videos
          </p>
        </div>
        <div className="card p-4 text-center">
          <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900/50 rounded-lg flex items-center justify-center mx-auto mb-3">
            <Sparkles className="w-6 h-6 text-primary-600 dark:text-primary-400" />
          </div>
          <h3 className="font-semibold text-slate-900 dark:text-white">AI Analysis</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Identify themes and discover relevant passages
          </p>
        </div>
        <div className="card p-4 text-center">
          <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900/50 rounded-lg flex items-center justify-center mx-auto mb-3">
            <Download className="w-6 h-6 text-primary-600 dark:text-primary-400" />
          </div>
          <h3 className="font-semibold text-slate-900 dark:text-white">Works Offline</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            All data stays on your device, works without internet
          </p>
        </div>
      </div>
    </div>
  );
}

export default Home;
