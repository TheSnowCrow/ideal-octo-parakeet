import React, { createContext, useContext, useState, useCallback, useRef } from 'react';
import * as webllm from '@mlc-ai/web-llm';

const ModelContext = createContext();

// Available models (smaller models for faster loading)
const AVAILABLE_MODELS = [
  {
    id: 'Llama-3.2-1B-Instruct-q4f16_1-MLC',
    name: 'Llama 3.2 1B (Recommended)',
    size: '~600MB',
    description: 'Fast and efficient, good for most sermons'
  },
  {
    id: 'Llama-3.2-3B-Instruct-q4f16_1-MLC',
    name: 'Llama 3.2 3B',
    size: '~1.8GB',
    description: 'More capable but slower to load'
  },
  {
    id: 'Qwen2.5-1.5B-Instruct-q4f16_1-MLC',
    name: 'Qwen 2.5 1.5B',
    size: '~900MB',
    description: 'Alternative model with good performance'
  }
];

const DEFAULT_MODEL = AVAILABLE_MODELS[0].id;

export function ModelProvider({ children }) {
  const [modelState, setModelState] = useState({
    isLoaded: false,
    isLoading: false,
    loadProgress: 0,
    loadingMessage: '',
    selectedModel: DEFAULT_MODEL,
    error: null
  });

  const engineRef = useRef(null);

  const loadModel = useCallback(async (modelId = DEFAULT_MODEL) => {
    if (engineRef.current && modelState.selectedModel === modelId && modelState.isLoaded) {
      return engineRef.current;
    }

    setModelState(prev => ({
      ...prev,
      isLoading: true,
      loadProgress: 0,
      loadingMessage: 'Initializing...',
      error: null,
      selectedModel: modelId
    }));

    try {
      // Check WebGPU support
      if (!navigator.gpu) {
        throw new Error('WebGPU is not supported in this browser. Please use Chrome 113+ or Edge 113+.');
      }

      const initProgressCallback = (progress) => {
        const percent = Math.round(progress.progress * 100);
        setModelState(prev => ({
          ...prev,
          loadProgress: percent,
          loadingMessage: progress.text || `Loading model... ${percent}%`
        }));
      };

      // Create new engine
      const engine = await webllm.CreateMLCEngine(modelId, {
        initProgressCallback,
        logLevel: 'SILENT'
      });

      engineRef.current = engine;

      setModelState(prev => ({
        ...prev,
        isLoaded: true,
        isLoading: false,
        loadProgress: 100,
        loadingMessage: 'Model loaded successfully!'
      }));

      return engine;
    } catch (error) {
      console.error('Failed to load model:', error);
      setModelState(prev => ({
        ...prev,
        isLoading: false,
        loadProgress: 0,
        loadingMessage: '',
        error: error.message
      }));
      throw error;
    }
  }, [modelState.selectedModel, modelState.isLoaded]);

  const analyzeSermon = useCallback(async (transcript, onProgress) => {
    onProgress?.({ phase: 'model', message: 'Preparing AI model...' });

    // Load model if not loaded
    let engine = engineRef.current;
    if (!engine || !modelState.isLoaded) {
      engine = await loadModel(modelState.selectedModel);
    }

    onProgress?.({ phase: 'analyzing', message: 'Analyzing sermon content...' });

    const systemPrompt = `You are a biblical scholar and theological expert. Your task is to analyze sermon transcripts and identify key themes, theological concepts, and biblical teachings. For each major theme you identify, suggest relevant Bible passages that relate to or expand on these ideas.

IMPORTANT: You must respond with ONLY valid JSON, no other text. Use this exact structure:
[
  {
    "theme": "Theme name",
    "description": "Brief description of how this theme appears in the sermon",
    "passages": [
      {
        "reference": "Book Chapter:Verse",
        "reason": "Why this passage is relevant"
      }
    ]
  }
]

Guidelines:
- Identify 3-6 major themes
- For each theme, suggest 2-4 relevant Bible passages
- Use standard Bible reference format (e.g., "John 3:16", "Romans 8:28-30")
- Focus on theological accuracy and pastoral relevance
- Consider both Old and New Testament passages when appropriate`;

    const userPrompt = `Analyze this sermon transcript and identify key themes with relevant Bible passages:

${transcript.substring(0, 12000)}

${transcript.length > 12000 ? '\n[Transcript truncated for analysis]' : ''}

Remember: Respond with ONLY valid JSON array, no additional text.`;

    try {
      const response = await engine.chat.completions.create({
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        temperature: 0.7,
        max_tokens: 2000,
        stream: true
      });

      let fullResponse = '';

      for await (const chunk of response) {
        const content = chunk.choices[0]?.delta?.content || '';
        fullResponse += content;
        onProgress?.({
          phase: 'generating',
          message: 'Generating analysis...',
          partial: fullResponse
        });
      }

      onProgress?.({ phase: 'parsing', message: 'Processing results...' });

      // Try to parse the response as JSON
      let analysis;
      try {
        // Clean up the response - remove any markdown code blocks
        let cleanResponse = fullResponse.trim();
        if (cleanResponse.startsWith('```json')) {
          cleanResponse = cleanResponse.slice(7);
        } else if (cleanResponse.startsWith('```')) {
          cleanResponse = cleanResponse.slice(3);
        }
        if (cleanResponse.endsWith('```')) {
          cleanResponse = cleanResponse.slice(0, -3);
        }
        cleanResponse = cleanResponse.trim();

        // Find the JSON array in the response
        const jsonMatch = cleanResponse.match(/\[[\s\S]*\]/);
        if (jsonMatch) {
          analysis = JSON.parse(jsonMatch[0]);
        } else {
          throw new Error('No JSON array found in response');
        }
      } catch (parseError) {
        console.error('Failed to parse AI response:', parseError);
        console.log('Raw response:', fullResponse);

        // Attempt to extract themes manually as fallback
        analysis = extractThemesFallback(fullResponse);
      }

      // Validate and normalize the analysis
      if (!Array.isArray(analysis)) {
        throw new Error('Invalid analysis format');
      }

      const normalizedAnalysis = analysis.map(theme => ({
        theme: theme.theme || 'Unnamed Theme',
        description: theme.description || '',
        passages: (theme.passages || []).map(p => ({
          reference: p.reference || '',
          reason: p.reason || ''
        })).filter(p => p.reference)
      })).filter(t => t.theme && t.passages.length > 0);

      if (normalizedAnalysis.length === 0) {
        throw new Error('No valid themes extracted from analysis');
      }

      onProgress?.({ phase: 'complete', message: 'Analysis complete!' });

      return normalizedAnalysis;
    } catch (error) {
      console.error('Analysis failed:', error);
      throw error;
    }
  }, [modelState.isLoaded, modelState.selectedModel, loadModel]);

  const unloadModel = useCallback(() => {
    if (engineRef.current) {
      engineRef.current = null;
      setModelState(prev => ({
        ...prev,
        isLoaded: false,
        loadProgress: 0,
        loadingMessage: ''
      }));
    }
  }, []);

  const value = {
    ...modelState,
    availableModels: AVAILABLE_MODELS,
    loadModel,
    analyzeSermon,
    unloadModel
  };

  return (
    <ModelContext.Provider value={value}>
      {children}
    </ModelContext.Provider>
  );
}

export function useModel() {
  const context = useContext(ModelContext);
  if (context === undefined) {
    throw new Error('useModel must be used within a ModelProvider');
  }
  return context;
}

/**
 * Fallback theme extraction when JSON parsing fails
 */
function extractThemesFallback(text) {
  const themes = [];

  // Try to find theme-like patterns in the text
  const themePatterns = [
    /(?:Theme|Topic):\s*(.+?)(?:\n|$)/gi,
    /\d+\.\s*\*\*(.+?)\*\*/g,
    /#{1,3}\s*(.+?)(?:\n|$)/g
  ];

  const bibleRefPattern = /(\d?\s*[A-Za-z]+\s+\d+:\d+(?:-\d+)?)/g;

  // Extract any Bible references found
  const references = text.match(bibleRefPattern) || [];

  if (references.length > 0) {
    themes.push({
      theme: 'Key Biblical References',
      description: 'Bible passages mentioned or relevant to this sermon',
      passages: references.slice(0, 10).map(ref => ({
        reference: ref.trim(),
        reason: 'Referenced in sermon analysis'
      }))
    });
  }

  // If we couldn't extract anything meaningful, return a default
  if (themes.length === 0) {
    themes.push({
      theme: 'Sermon Analysis',
      description: 'The AI was unable to extract structured themes. Please review the transcript manually.',
      passages: [
        { reference: 'John 1:1', reason: 'Consider the foundational truths of Scripture' },
        { reference: 'Romans 8:28', reason: 'God works all things for good' }
      ]
    });
  }

  return themes;
}
