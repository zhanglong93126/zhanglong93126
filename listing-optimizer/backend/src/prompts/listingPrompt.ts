import { GenerateRequest } from '../types.js';

const platformNotes: Record<string, string> = {
  Amazon: '强调技术参数、数据化卖点、实用性',
  Shopify: '强调生活化场景、情感价值、生活方式',
  Etsy: '强调手作情感、手工匠心、独特故事'
};

const toneNotes: Record<string, string> = {
  professional: '专业：事实清晰、数据准确、技术术语恰当',
  friendly: '亲切：温暖对话、口语化、友好热情',
  urgent: '紧迫：行动导向、强调稀缺、催促购买'
};

const systemPrompt = `你是一位跨境电商文案专家，专门为跨境卖家生成优化的产品Listing。

要求：
1. 输出纯JSON格式，不要有其他文字
2. JSON包含三个字段：title（SEO标题）、bullet_points（五点描述数组，5条）、keywords（关键词数组）
3. 根据不同平台调整文案风格`;

export function buildPrompt(data: GenerateRequest): string {
  const features = data.features
    .split(/[,，\n]/)
    .map(f => f.trim())
    .filter(f => f)
    .join('、');

  const userPrompt = `
产品名称：${data.productName}
产品特性：${features}
目标平台：${data.platform}（${platformNotes[data.platform]}）
目标语言：${data.language}
语气风格：${data.tone}（${toneNotes[data.tone]}）
关键词数量：${data.keywordCount}

请生成符合以下要求的JSON：
{
  "title": "SEO标题，包含核心关键词，长度不超过200字符",
  "bullet_points": ["要点1", "要点2", "要点3", "要点4", "要点5"],
  "keywords": ["关键词1", "关键词2", ...共${data.keywordCount}个]
}

确保输出的JSON可以被解析。`;

  return `${systemPrompt}\n${userPrompt}`;
}

export function parseAIResponse(content: string): { title: string; bullet_points: string[]; keywords: string[] } | null {
  try {
    const jsonMatch = content.match(/```json\s*([\s\S]*?)\s*```/) || content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) return null;

    const jsonStr = jsonMatch[1] || jsonMatch[0];
    const parsed = JSON.parse(jsonStr);

    if (!parsed.title || !Array.isArray(parsed.bullet_points) || !Array.isArray(parsed.keywords)) {
      return null;
    }

    return {
      title: parsed.title,
      bullet_points: parsed.bullet_points.slice(0, 5),
      keywords: parsed.keywords.slice(0, 15)
    };
  } catch {
    return null;
  }
}