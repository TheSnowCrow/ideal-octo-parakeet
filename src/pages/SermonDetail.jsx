import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { getSermon, getPassage } from '../utils/database';
import { parseReference } from '../utils/bibleLoader';
import {
  BookOpen,
  ChevronDown,
  ChevronUp,
  Copy,
  Check,
  Share2,
  ArrowLeft,
  ExternalLink,
  FileText,
  Bookmark,
  Loader2
} from 'lucide-react';

function SermonDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [sermon, setSermon] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const [expandedThemes, setExpandedThemes] = useState({});
  const [expandedPassages, setExpandedPassages] = useState({});
  const [passageTexts, setPassageTexts] = useState({});
  const [loadingPassages, setLoadingPassages] = useState({});
  const [showTranscript, setShowTranscript] = useState(false);
  const [copiedRef, setCopiedRef] = useState(null);

  useEffect(() => {
    loadSermon();
  }, [id]);

  const loadSermon = async () => {
    setIsLoading(true);
    try {
      const data = await getSermon(id);
      if (!data) {
        setError('Sermon not found');
      } else {
        setSermon(data);
        // Auto-expand first theme
        setExpandedThemes({ 0: true });
      }
    } catch (err) {
      setError('Failed to load sermon: ' + err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleTheme = (index) => {
    setExpandedThemes(prev => ({
      ...prev,
      [index]: !prev[index]
    }));
  };

  const loadPassageText = async (reference) => {
    if (passageTexts[reference] || loadingPassages[reference]) return;

    setLoadingPassages(prev => ({ ...prev, [reference]: true }));

    try {
      const parsed = parseReference(reference);
      if (!parsed) {
        setPassageTexts(prev => ({
          ...prev,
          [reference]: { error: 'Could not parse reference' }
        }));
        return;
      }

      const verses = await getPassage(
        parsed.book,
        parsed.chapter,
        parsed.startVerse,
        parsed.endVerse
      );

      if (verses.length === 0) {
        setPassageTexts(prev => ({
          ...prev,
          [reference]: { error: 'Passage not found in database' }
        }));
      } else {
        setPassageTexts(prev => ({
          ...prev,
          [reference]: { verses }
        }));
      }
    } catch (err) {
      setPassageTexts(prev => ({
        ...prev,
        [reference]: { error: err.message }
      }));
    } finally {
      setLoadingPassages(prev => ({ ...prev, [reference]: false }));
    }
  };

  const togglePassage = async (reference) => {
    const isExpanding = !expandedPassages[reference];
    setExpandedPassages(prev => ({
      ...prev,
      [reference]: isExpanding
    }));

    if (isExpanding) {
      await loadPassageText(reference);
    }
  };

  const copyToClipboard = async (text, ref) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedRef(ref);
      setTimeout(() => setCopiedRef(null), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const shareAnalysis = async () => {
    if (!sermon) return;

    const shareText = `Sermon Analysis: ${sermon.title}\n\nKey Themes:\n${sermon.analysis.map(t => `- ${t.theme}`).join('\n')}\n\nAnalyzed with Sermon Analysis PWA`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: `Sermon Analysis: ${sermon.title}`,
          text: shareText
        });
      } catch (err) {
        // User cancelled or error
      }
    } else {
      copyToClipboard(shareText, 'share');
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="w-8 h-8 text-primary-600 animate-spin" />
      </div>
    );
  }

  if (error || !sermon) {
    return (
      <div className="max-w-md mx-auto text-center py-12">
        <BookOpen className="w-16 h-16 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
        <h2 className="text-xl font-semibold text-slate-900 dark:text-white mb-2">
          {error || 'Sermon not found'}
        </h2>
        <p className="text-slate-500 dark:text-slate-400 mb-4">
          This sermon may have been deleted or doesn't exist.
        </p>
        <Link to="/history" className="btn-primary inline-flex">
          Back to History
        </Link>
      </div>
    );
  }

  const { title, url, transcript, analysis, date } = sermon;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <Link
            to="/history"
            className="inline-flex items-center gap-1 text-sm text-slate-500 dark:text-slate-400 hover:text-primary-600 dark:hover:text-primary-400 mb-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to History
          </Link>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{title}</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Analyzed on {formatDate(date)}
          </p>
        </div>
        <button
          onClick={shareAnalysis}
          className="btn-secondary flex items-center gap-2"
        >
          {copiedRef === 'share' ? (
            <>
              <Check className="w-4 h-4" />
              Copied
            </>
          ) : (
            <>
              <Share2 className="w-4 h-4" />
              Share
            </>
          )}
        </button>
      </div>

      {/* YouTube Link */}
      {url && (
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 text-primary-600 dark:text-primary-400 hover:underline"
        >
          <ExternalLink className="w-4 h-4" />
          Watch on YouTube
        </a>
      )}

      {/* Transcript Toggle */}
      <div className="card overflow-hidden">
        <button
          onClick={() => setShowTranscript(!showTranscript)}
          className="w-full flex items-center justify-between p-4 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors"
        >
          <div className="flex items-center gap-3">
            <FileText className="w-5 h-5 text-slate-500" />
            <span className="font-medium text-slate-900 dark:text-white">Original Transcript</span>
          </div>
          {showTranscript ? (
            <ChevronUp className="w-5 h-5 text-slate-400" />
          ) : (
            <ChevronDown className="w-5 h-5 text-slate-400" />
          )}
        </button>
        {showTranscript && (
          <div className="px-4 pb-4">
            <div className="bg-slate-50 dark:bg-slate-700/50 rounded-lg p-4 max-h-96 overflow-y-auto">
              <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap">
                {transcript}
              </p>
            </div>
            <button
              onClick={() => copyToClipboard(transcript, 'transcript')}
              className="mt-2 text-sm text-slate-500 dark:text-slate-400 hover:text-primary-600 dark:hover:text-primary-400 flex items-center gap-1"
            >
              {copiedRef === 'transcript' ? (
                <>
                  <Check className="w-4 h-4" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  Copy transcript
                </>
              )}
            </button>
          </div>
        )}
      </div>

      {/* Analysis Results */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold text-slate-900 dark:text-white flex items-center gap-2">
          <Bookmark className="w-5 h-5 text-primary-600 dark:text-primary-400" />
          Key Themes & Passages
        </h2>

        {analysis.map((theme, themeIndex) => (
          <div key={themeIndex} className="card overflow-hidden">
            {/* Theme Header */}
            <button
              onClick={() => toggleTheme(themeIndex)}
              className="w-full flex items-start justify-between p-4 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors text-left"
            >
              <div className="flex-1">
                <h3 className="font-semibold text-lg text-slate-900 dark:text-white">
                  {theme.theme}
                </h3>
                {theme.description && (
                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                    {theme.description}
                  </p>
                )}
                <p className="text-xs text-slate-500 dark:text-slate-500 mt-2">
                  {theme.passages.length} passage{theme.passages.length !== 1 ? 's' : ''}
                </p>
              </div>
              {expandedThemes[themeIndex] ? (
                <ChevronUp className="w-5 h-5 text-slate-400 mt-1" />
              ) : (
                <ChevronDown className="w-5 h-5 text-slate-400 mt-1" />
              )}
            </button>

            {/* Theme Content */}
            {expandedThemes[themeIndex] && (
              <div className="border-t border-slate-200 dark:border-slate-700">
                {theme.passages.map((passage, passageIndex) => {
                  const passageKey = `${themeIndex}-${passageIndex}`;
                  const isExpanded = expandedPassages[passage.reference];
                  const passageData = passageTexts[passage.reference];
                  const isLoading = loadingPassages[passage.reference];

                  return (
                    <div
                      key={passageKey}
                      className="border-b border-slate-100 dark:border-slate-700/50 last:border-b-0"
                    >
                      {/* Passage Header */}
                      <button
                        onClick={() => togglePassage(passage.reference)}
                        className="w-full flex items-start justify-between p-4 hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors text-left"
                      >
                        <div className="flex items-start gap-3">
                          <BookOpen className="w-5 h-5 text-primary-600 dark:text-primary-400 mt-0.5" />
                          <div>
                            <p className="font-medium text-primary-700 dark:text-primary-300">
                              {passage.reference}
                            </p>
                            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                              {passage.reason}
                            </p>
                          </div>
                        </div>
                        {isExpanded ? (
                          <ChevronUp className="w-5 h-5 text-slate-400" />
                        ) : (
                          <ChevronDown className="w-5 h-5 text-slate-400" />
                        )}
                      </button>

                      {/* Passage Text */}
                      {isExpanded && (
                        <div className="px-4 pb-4 ml-8">
                          {isLoading ? (
                            <div className="bg-slate-50 dark:bg-slate-700/50 rounded-lg p-4">
                              <p className="text-sm text-slate-500 dark:text-slate-400 animate-pulse">
                                Loading passage...
                              </p>
                            </div>
                          ) : passageData?.error ? (
                            <div className="bg-amber-50 dark:bg-amber-900/20 rounded-lg p-4">
                              <p className="text-sm text-amber-700 dark:text-amber-400">
                                {passageData.error}
                              </p>
                            </div>
                          ) : passageData?.verses ? (
                            <div className="bg-slate-50 dark:bg-slate-700/50 rounded-lg p-4">
                              <p className="prose-bible text-slate-800 dark:text-slate-200">
                                {passageData.verses.map((verse, i) => (
                                  <span key={i}>
                                    <span className="verse-num">{verse.verse}</span>
                                    {verse.text}{' '}
                                  </span>
                                ))}
                              </p>
                              <button
                                onClick={() => {
                                  const fullText = passageData.verses.map(v => `${v.verse} ${v.text}`).join(' ');
                                  copyToClipboard(`${passage.reference}\n\n${fullText}`, passage.reference);
                                }}
                                className="mt-3 text-sm text-slate-500 dark:text-slate-400 hover:text-primary-600 dark:hover:text-primary-400 flex items-center gap-1"
                              >
                                {copiedRef === passage.reference ? (
                                  <>
                                    <Check className="w-4 h-4" />
                                    Copied
                                  </>
                                ) : (
                                  <>
                                    <Copy className="w-4 h-4" />
                                    Copy passage
                                  </>
                                )}
                              </button>
                            </div>
                          ) : (
                            <div className="bg-slate-50 dark:bg-slate-700/50 rounded-lg p-4">
                              <p className="text-sm text-slate-500 dark:text-slate-400">
                                Click to load passage text
                              </p>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row gap-4 pt-4">
        <Link to="/" className="btn-primary flex-1 flex items-center justify-center gap-2">
          Analyze Another Sermon
        </Link>
        <Link to="/history" className="btn-secondary flex-1 flex items-center justify-center gap-2">
          Back to History
        </Link>
      </div>
    </div>
  );
}

export default SermonDetail;
