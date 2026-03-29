import OpenAI from 'openai';
import { GoogleGenerativeAI } from 'google-generativeai';

const defaultPrompt = ({ classId, subject, chapterId, markType, chapterText }) => `
You are an exam-paper assistant.
Generate ALL possible ${markType} questions from this chapter.

Rules:
1. Use only chapter content.
2. Return as a JSON array of strings. No markdown.
3. Keep language simple for school students.
4. If the chapter text is too small, still generate best possible questions.

Class: ${classId}
Subject: ${subject}
Chapter: ${chapterId}

Chapter text:
${chapterText}
`;

async function askOpenAI({ apiKey, baseURL, model, prompt }) {
  if (!apiKey) throw new Error('Missing API key for OpenAI-compatible provider.');
  const client = new OpenAI({ apiKey, baseURL: baseURL || undefined });

  const response = await client.chat.completions.create({
    model: model || 'gpt-4o-mini',
    temperature: 0.2,
    messages: [{ role: 'user', content: prompt }]
  });

  return response.choices?.[0]?.message?.content || '[]';
}

async function askGemini({ apiKey, model, prompt }) {
  if (!apiKey) throw new Error('Missing Gemini API key.');
  const genAI = new GoogleGenerativeAI(apiKey);
  const geminiModel = genAI.getGenerativeModel({ model: model || 'gemini-1.5-flash' });

  const result = await geminiModel.generateContent(prompt);
  return result.response.text();
}

export async function generateQuestions(payload) {
  const { provider, apiKey, model, baseURL, classId, subject, chapterId, markType, chapterText } = payload;

  const prompt = defaultPrompt({ classId, subject, chapterId, markType, chapterText });

  if (provider === 'gemini') {
    return askGemini({ apiKey, model, prompt });
  }

  if (provider === 'ollama') {
    return askOpenAI({
      apiKey: apiKey || 'ollama',
      baseURL: baseURL || 'http://localhost:11434/v1',
      model: model || 'llama3.1',
      prompt
    });
  }

  if (provider === 'custom-openai') {
    return askOpenAI({ apiKey, baseURL, model, prompt });
  }

  return askOpenAI({ apiKey, model, prompt });
}
