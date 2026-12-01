/**
 * Service to connect directly to Google Gemini API from the browser.
 * Key is stored 100% locally in user's browser localStorage and sent
 * directly to Google's official endpoint.
 */

const STORAGE_KEY = 'interviewpocket_gemini_key';
const STORAGE_MODEL = 'interviewpocket_gemini_model';
const STORAGE_VERSION = 'interviewpocket_gemini_apiversion';

export const getStoredGeminiKey = () => {
  try {
    return localStorage.getItem(STORAGE_KEY) || '';
  } catch (e) {
    return '';
  }
};

export const getStoredGeminiModel = () => {
  try {
    return localStorage.getItem(STORAGE_MODEL) || 'gemini-2.5-flash';
  } catch (e) {
    return 'gemini-2.5-flash';
  }
};

export const getStoredGeminiVersion = () => {
  try {
    return localStorage.getItem(STORAGE_VERSION) || 'v1beta';
  } catch (e) {
    return 'v1beta';
  }
};

export const saveGeminiKey = (key) => {
  try {
    const cleanKey = (key || '').trim();
    if (cleanKey) {
      localStorage.setItem(STORAGE_KEY, cleanKey);
    } else {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(STORAGE_MODEL);
      localStorage.removeItem(STORAGE_VERSION);
    }
    return cleanKey;
  } catch (e) {
    console.error('Error saving Gemini key to localStorage:', e);
    return '';
  }
};

export const removeGeminiKey = () => {
  try {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(STORAGE_MODEL);
    localStorage.removeItem(STORAGE_VERSION);
  } catch (e) {}
};

// Candidate models in prioritized order to discover working endpoints
const CANDIDATE_ENDPOINTS = [
  { version: 'v1beta', model: 'gemini-2.5-flash' },
  { version: 'v1beta', model: 'gemini-2.0-flash' },
  { version: 'v1beta', model: 'gemini-1.5-flash' },
  { version: 'v1beta', model: 'gemini-1.5-flash-latest' },
  { version: 'v1beta', model: 'gemini-1.5-flash-001' },
  { version: 'v1beta', model: 'gemini-1.5-flash-002' },
  { version: 'v1', model: 'gemini-2.5-flash' },
  { version: 'v1', model: 'gemini-2.0-flash' },
  { version: 'v1', model: 'gemini-1.5-flash' },
  { version: 'v1beta', model: 'gemini-1.5-pro' },
  { version: 'v1', model: 'gemini-pro' }
];

/**
 * Intelligent self-healing model discovery & key verification.
 * 1. Checks ModelService.ListModels to detect active models for this specific key.
 * 2. Tries candidate models across v1beta and v1.
 * 3. Handles both legacy (AIzaSy...) and new Authorization keys (AQ...).
 */
export const verifyGeminiKey = async (apiKey) => {
  const cleanKey = (apiKey || '').trim();
  if (!cleanKey) {
    throw new Error('API key cannot be empty.');
  }

  const baseHeaders = {
    'Content-Type': 'application/json',
    'x-goog-api-key': cleanKey
  };

  // Step 1: Attempt to list models directly from Google ModelService
  let modelsFromList = [];
  let listApiVersion = 'v1beta';

  for (const ver of ['v1beta', 'v1']) {
    try {
      const listUrl = `https://generativelanguage.googleapis.com/${ver}/models?key=${encodeURIComponent(cleanKey)}`;
      const listResp = await fetch(listUrl, {
        method: 'GET',
        headers: baseHeaders
      });

      if (listResp.ok) {
        const listData = await listResp.json();
        if (Array.isArray(listData.models) && listData.models.length > 0) {
          const supported = listData.models.filter((m) =>
            m.supportedGenerationMethods?.includes('generateContent')
          );
          if (supported.length > 0) {
            modelsFromList = supported.map((m) => m.name.replace(/^models\//, ''));
            listApiVersion = ver;
            break;
          }
        }
      }
    } catch (e) {
      // Continue to next version or fallback candidates
    }
  }

  // Build candidate list prioritizing flash models
  let candidateList = [];
  if (modelsFromList.length > 0) {
    const flashModels = modelsFromList.filter((m) => m.includes('flash'));
    const otherGemini = modelsFromList.filter((m) => !m.includes('flash') && m.includes('gemini'));
    const remaining = modelsFromList.filter((m) => !m.includes('flash') && !m.includes('gemini'));
    const sorted = [...flashModels, ...otherGemini, ...remaining];
    candidateList = sorted.map((m) => ({ version: listApiVersion, model: m }));
  } else {
    candidateList = CANDIDATE_ENDPOINTS;
  }

  // Step 2: Test pinging candidates to confirm generateContent works
  let lastError = null;

  for (const cand of candidateList) {
    const pingEndpoint = `https://generativelanguage.googleapis.com/${cand.version}/models/${cand.model}:generateContent?key=${encodeURIComponent(cleanKey)}`;

    try {
      const resp = await fetch(pingEndpoint, {
        method: 'POST',
        headers: baseHeaders,
        body: JSON.stringify({
          contents: [{ parts: [{ text: 'Ping test' }] }]
        })
      });

      const data = await resp.json();

      if (resp.ok) {
        localStorage.setItem(STORAGE_MODEL, cand.model);
        localStorage.setItem(STORAGE_VERSION, cand.version);
        return {
          valid: true,
          version: cand.version,
          model: cand.model
        };
      }

      const errorObj = data.error || {};
      const errorMsg = errorObj.message || `Error ${resp.status}`;
      const reason = errorObj.details?.[0]?.reason || '';

      // Check for authentication / key restriction errors
      if (resp.status === 401 || resp.status === 403 || reason === 'ACCESS_TOKEN_TYPE_UNSUPPORTED') {
        if (reason === 'ACCESS_TOKEN_TYPE_UNSUPPORTED' || errorMsg.includes('ACCESS_TOKEN_TYPE_UNSUPPORTED')) {
          throw new Error(
            `Google rejected key with 'ACCESS_TOKEN_TYPE_UNSUPPORTED'. In Google Cloud Console > Credentials, ensure API restrictions are set to 'Generative Language API' (not 'Gemini API'). Alternatively, generate a clean key in Google AI Studio under 'Create key in new project'.`
          );
        }
        if (errorMsg.includes('API key not valid') || errorMsg.includes('API_KEY_INVALID')) {
          throw new Error('Invalid API key. Please copy the complete key from Google AI Studio.');
        }
        throw new Error(errorMsg);
      }

      // If quota reached (429), the key is authenticated!
      if (resp.status === 429 || errorMsg.includes('RESOURCE_EXHAUSTED')) {
        localStorage.setItem(STORAGE_MODEL, cand.model);
        localStorage.setItem(STORAGE_VERSION, cand.version);
        return {
          valid: true,
          version: cand.version,
          model: cand.model,
          warning: 'Quota temporarily reached, but key is authenticated.'
        };
      }

      // If model not found (404), try next candidate model
      if (resp.status === 404 || errorMsg.includes('is not found') || errorMsg.includes('not supported')) {
        lastError = errorMsg;
        continue;
      }

      lastError = errorMsg;
    } catch (fetchErr) {
      if (fetchErr.message && !fetchErr.message.includes('not found')) {
        throw fetchErr;
      }
      lastError = fetchErr.message;
    }
  }

  throw new Error(
    lastError || 'Unable to connect to Google Gemini API. Please check your key or generate a key in Google AI Studio.'
  );
};

/**
 * Generate AI interview questions for a specific topic using Gemini
 */
export const generateGeminiQuiz = async ({ topicTitle, subjectTitle, count = 10 }) => {
  const apiKey = getStoredGeminiKey();
  if (!apiKey) {
    throw new Error('No Gemini API key found in browser storage.');
  }

  const prompt = `You are a Principal Software Engineer and technical interview bar-raiser.
Generate ${count} high-quality, authentic multiple choice interview questions (MCQs) for the topic: "${topicTitle}" in the subject "${subjectTitle || 'Software Engineering'}".

Requirements:
1. Questions must test internal runtime mechanics, memory models, concurrency, syntax nuances, and tricky interview traps.
2. Avoid trivial or generic questions. Focus on real technical interview scenarios.
3. Each question must have:
   - questionText: clear, specific problem statement
   - codeSnippet: optional short code block or null if not needed
   - difficulty: one of "BEGINNER", "INTERMEDIATE", "ADVANCED", "TRICKY"
   - hint: helpful conceptual clue without giving away the direct answer
   - explanation: deep, crystal-clear explanation why the correct answer is right and why each of the distractors is wrong
   - options: array of exactly 4 options. Each option must have "optionLabel" ("A", "B", "C", "D"), "optionText", and "isCorrect" (boolean). Exactly ONE option must be true.

STRICT FORMAT: Respond with ONLY a valid JSON array of question objects. Do not write introductory or concluding prose.
Example format:
[
  {
    "questionText": "What happens when...",
    "codeSnippet": null,
    "difficulty": "ADVANCED",
    "hint": "Consider object references and garbage collection roots.",
    "explanation": "In JVM specifications...",
    "options": [
      { "optionLabel": "A", "optionText": "Option 1", "isCorrect": true },
      { "optionLabel": "B", "optionText": "Option 2", "isCorrect": false },
      { "optionLabel": "C", "optionText": "Option 3", "isCorrect": false },
      { "optionLabel": "D", "optionText": "Option 4", "isCorrect": false }
    ]
  }
]`;

  const preferredModel = getStoredGeminiModel();
  const preferredVersion = getStoredGeminiVersion();

  // Candidates to attempt if the preferred model encounters a 404
  const attemptCandidates = [
    { version: preferredVersion, model: preferredModel },
    ...CANDIDATE_ENDPOINTS.filter((c) => c.model !== preferredModel)
  ];

  let rawText = '';
  let activeModelUsed = preferredModel;
  let lastError = null;

  for (const cand of attemptCandidates) {
    const endpoint = `https://generativelanguage.googleapis.com/${cand.version}/models/${cand.model}:generateContent?key=${encodeURIComponent(apiKey)}`;

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey
        },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.3,
            topP: 0.95
          }
        })
      });

      const data = await response.json();

      if (!response.ok) {
        const errorMsg = data.error?.message || `Google API error: ${response.status}`;
        if (response.status === 404 || errorMsg.includes('not found')) {
          lastError = errorMsg;
          continue; // Try next candidate
        }
        throw new Error(errorMsg);
      }

      rawText = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
      if (rawText.trim()) {
        activeModelUsed = cand.model;
        localStorage.setItem(STORAGE_MODEL, cand.model);
        localStorage.setItem(STORAGE_VERSION, cand.version);
        break;
      }
    } catch (e) {
      if (e.message && !e.message.includes('not found')) {
        throw e;
      }
      lastError = e.message;
    }
  }

  if (!rawText.trim()) {
    throw new Error(lastError || 'Gemini returned an empty response.');
  }

  // Clean code fences if present (e.g. ```json ... ```)
  let cleanJson = rawText.trim();
  if (cleanJson.startsWith('```json')) {
    cleanJson = cleanJson.replace(/^```json\s*/i, '').replace(/\s*```$/, '');
  } else if (cleanJson.startsWith('```')) {
    cleanJson = cleanJson.replace(/^```\s*/, '').replace(/\s*```$/, '');
  }

  let questionsArray;
  try {
    questionsArray = JSON.parse(cleanJson);
  } catch (parseErr) {
    console.error('Failed to parse Gemini JSON:', cleanJson);
    throw new Error('Gemini response could not be parsed into valid question format.');
  }

  if (!Array.isArray(questionsArray) || questionsArray.length === 0) {
    throw new Error('Gemini did not return any valid question items.');
  }

  // Format into standard QuizSessionDto structure
  const formattedQuestions = questionsArray.map((q, qIndex) => {
    const qId = 900000 + qIndex + 1;
    return {
      id: qId,
      questionText: q.questionText || q.question || '',
      codeSnippet: q.codeSnippet || q.code || null,
      difficulty: q.difficulty || 'INTERMEDIATE',
      hint: q.hint || '',
      explanation: q.explanation || q.rationale || '',
      options: (q.options || []).map((opt, optIndex) => {
        const fallbackLabel = ['A', 'B', 'C', 'D'][optIndex];
        const optLabel = opt.label || opt.optionLabel || fallbackLabel;
        const optText = opt.text || opt.optionText || opt.choice || opt.value || opt.answer || (typeof opt === 'string' ? opt : '');
        const isCorr = Boolean(opt.isCorrect ?? opt.correct ?? opt.is_correct);

        return {
          id: qId * 10 + (optIndex + 1),
          label: optLabel,
          optionLabel: optLabel,
          text: optText,
          optionText: optText,
          isCorrect: isCorr
        };
      })
    };
  });

  return {
    quizId: 99999,
    title: `${topicTitle} (AI Gemini Session)`,
    category: subjectTitle || 'Interview Preparation',
    difficulty: 'AI_DYNAMIC',
    totalQuestions: formattedQuestions.length,
    questions: formattedQuestions,
    isAiGenerated: true,
    model: activeModelUsed,
    generatedAt: new Date().toISOString()
  };
};
