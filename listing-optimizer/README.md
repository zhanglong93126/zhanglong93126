# 跨境 Listing AI 优化师

AI 驱动的跨境电商产品 Listing 生成工具。

## 技术栈

- **前端**: Vue 3 + TypeScript + Vite + Tailwind CSS
- **后端**: Node.js + Express + TypeScript + OpenAI SDK

## 本地开发

### 1. 克隆项目

```bash
git clone <your-repo>
cd listing-optimizer
```

### 2. 安装依赖

```bash
cd backend && npm install
cd ../frontend && npm install
```

### 3. 配置后端

```bash
cd backend
cp .env.example .env
# 编辑 .env，填入你的 OPENAI_API_KEY
```

### 4. 启动服务

**终端1 - 后端** (端口 3001):
```bash
cd backend
npm run dev
```

**终端2 - 前端** (端口 5173):
```bash
cd frontend
npm run dev
```

### 5. 访问

打开 http://localhost:5173

## 功能

- 输入产品名称、特性、选择平台和语言
- AI 自动生成 SEO 标题、五点描述、关键词
- 每日 5 次免费额度（前端限制）
- 历史记录保存

## 部署

- 前端: Vercel / Netlify
- 后端: Render / Railway

设置环境变量 `OPENAI_API_KEY`。

## 目录结构

```
listing-optimizer/
├── backend/          # 后端代码
│   ├── src/
│   │   ├── index.ts
│   │   ├── routes/generate.ts
│   │   ├── types.ts
│   │   └── prompts/listingPrompt.ts
│   └── .env.example
├── frontend/         # 前端代码
│   ├── src/
│   │   ├── App.vue
│   │   ├── components/
│   │   └── composables/
│   └── package.json
└── README.md
```