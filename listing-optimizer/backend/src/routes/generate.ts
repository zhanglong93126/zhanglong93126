import { Request, Response } from 'express';
import OpenAI from 'openai';
import { GenerateRequest, GenerateResponse } from '../types.js';
import { buildPrompt, parseAIResponse } from '../prompts/listingPrompt.js';

const DAILY_LIMIT = 100;
const dailyUsage = new Map<string, { date: string; count: number }>();

function getDailyCount(apiKey: string): number {
  const today = new Date().toISOString().split('T')[0];
  const usage = dailyUsage.get(apiKey);

  if (!usage || usage.date !== today) {
    dailyUsage.set(apiKey, { date: today, count: 0 });
    return 0;
  }
  return usage.count;
}

function incrementDailyCount(apiKey: string): number {
  const today = new Date().toISOString().split('T')[0];
  const usage = dailyUsage.get(apiKey) || { date: today, count: 0 };

  usage.date = today;
  usage.count += 1;
  dailyUsage.set(apiKey, usage);

  return usage.count;
}

async function callOpenAIWithRetry(client: OpenAI, prompt: string, maxRetries = 3): Promise<string> {
  let lastError: Error | null = null;

  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      const delay = Math.pow(2, attempt) * 1000;
      if (attempt > 0) await new Promise(resolve => setTimeout(resolve, delay));

      const response = await client.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [
          { role: 'system', content: '你是一位跨境电商文案专家。请输出纯JSON格式。' },
          { role: 'user', content: prompt }
        ],
        temperature: 0.7,
        max_tokens: 2000,
        timeout: 30000
      });

      return response.choices[0]?.message?.content || '';
    } catch (error: any) {
      lastError = error;

      if (error.status === 429 || error.status >= 500) {
        continue;
      }
      throw error;
    }
  }

  throw lastError || new Error('AI服务繁忙，请稍后重试');
}

export async function generateHandler(req: Request<{}, {}, GenerateRequest>, res: Response<GenerateResponse | { error: string }>) {
  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    res.status(500).json({ error: '服务器配置错误' });
    return;
  }

  const currentCount = getDailyCount(apiKey);
  if (currentCount >= DAILY_LIMIT) {
    res.status(429).json({ error: '今日调用次数已达上限，请明天再试' });
    return;
  }

  const { productName, features, platform, language, tone, keywordCount } = req.body;

  if (!productName || !features || !platform || !language || !tone || !keywordCount) {
    res.status(400).json({ error: '缺少必要参数' });
    return;
  }

  try {
    const client = new OpenAI({ apiKey });
    const prompt = buildPrompt(req.body);
    const content = await callOpenAIWithRetry(client, prompt);

    const result = parseAIResponse(content);

    if (!result) {
      res.status(502).json({ error: 'AI响应解析失败，请重试' });
      return;
    }

    incrementDailyCount(apiKey);
    const remaining = DAILY_LIMIT - getDailyCount(apiKey);

    res.json({
      ...result,
      remaining
    });
  } catch (error: any) {
    console.error('Generate error:', error.message);

    if (error.status === 429 || error.status >= 500) {
      res.status(503).json({ error: 'AI服务繁忙，请稍后重试' });
      return;
    }

    res.status(500).json({ error: '生成失败，请稍后重试' });
  }
}