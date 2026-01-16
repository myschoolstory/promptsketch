# Cloudflare AI Chat Agent

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/myschoolstory/promptsketch)

A production-ready AI chat application built on Cloudflare Workers with Durable Objects for stateful multi-session conversations. Features streaming responses, tool calling (web search, weather), model switching (Gemini via Cloudflare AI Gateway), and a modern React UI.

## ✨ Features

- **Multi-Session Chat**: Persistent conversations per user session using Durable Objects
- **Streaming Responses**: Real-time AI responses with low latency
- **Tool Calling**: Built-in tools for web search (SerpAPI), weather, and extensible MCP integration
- **Model Support**: Switch between Gemini 2.5 Flash/Pro via Cloudflare AI Gateway
- **Session Management**: Create, list, update, and delete chat sessions via REST API
- **Modern UI**: Responsive React app with shadcn/ui, Tailwind CSS, dark mode, and theme toggle
- **Type-Safe**: Full TypeScript with proper types for Workers and frontend
- **Production-Ready**: CORS, error handling, logging, and Cloudflare observability

## 🛠️ Tech Stack

- **Backend**: Cloudflare Workers, Hono, Durable Objects (Agents SDK), OpenAI SDK (CF AI Gateway)
- **Frontend**: React 18, Vite, TypeScript, Tailwind CSS, shadcn/ui, Tanstack Query, React Router
- **State**: Immer, Zustand (via shadcn patterns)
- **Tools**: SerpAPI (web search), MCP (Model Context Protocol)
- **DevOps**: Wrangler, Bun, Cloudflare Pages integration

## 🚀 Quick Start

### Prerequisites

- [Bun](https://bun.sh/) v1.0+
- [Wrangler CLI](https://developers.cloudflare.com/workers/wrangler/install-and-update/)
- Cloudflare account with AI Gateway configured
- SerpAPI key (optional, for web search)

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   bun install
   ```
3. Configure environment variables (see [Configuration](#configuration)):
   ```bash
   wrangler secret put CF_AI_API_KEY
   wrangler secret put SERPAPI_KEY  # Optional
   ```

### Development

1. Start local development:
   ```bash
   bun dev
   ```
   Opens at `http://localhost:3000` (or `${PORT:-3000}`)

2. In another terminal, watch worker changes:
   ```bash
   wrangler dev
   ```

### Build and Preview

```bash
bun build
bun preview
```

## 📖 Usage

### Chat Interface

- Create new sessions via `/api/sessions` (auto-handled by UI)
- Send messages to `/api/chat/:sessionId/chat`
- List sessions: `GET /api/sessions`
- Delete session: `DELETE /api/sessions/:sessionId`
- Update title: `PUT /api/sessions/:sessionId/title`

### Example API Usage

```bash
# List sessions
curl https://your-worker.your-subdomain.workers.dev/api/sessions

# Create session
curl -X POST https://your-worker.your-subdomain.workers.dev/api/sessions \
  -H "Content-Type: application/json" \
  -d '{"firstMessage": "Hello"}'

# Chat (streaming)
curl -X POST https://your-worker.your-subdomain.workers.dev/api/chat/session-123/chat \
  -H "Content-Type: application/json" \
  -d '{"message": "What is the weather in NYC?", "stream": true}'
```

The UI provides a full chat experience with model selector, session switcher, and clear conversation.

## ⚙️ Configuration

Update `wrangler.jsonc`:

```jsonc
{
  "vars": {
    "CF_AI_BASE_URL": "https://gateway.ai.cloudflare.com/v1/{account_id}/{gateway_id}/openai",
    "CF_AI_API_KEY": "your-gateway-token",
    "SERPAPI_KEY": "your-serpapi-key",  // Optional
    "OPENROUTER_API_KEY": "optional-openrouter-key"  // For future models
  }
}
```

Set secrets for production:
```bash
wrangler secret put CF_AI_API_KEY
wrangler secret put SERPAPI_KEY
```

Generate types:
```bash
bun cf-typegen  # or wrangler types
```

## 🚀 Deployment

1. Build the app:
   ```bash
   bun build
   ```

2. Deploy to Cloudflare Workers:
   ```bash
   bun run deploy  # or wrangler deploy
   ```

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/myschoolstory/promptsketch)

The app deploys as a single Worker with Pages assets. Static assets are served automatically via `assets` config.

**Custom Domain**: 
```bash
wrangler pages deploy build -n your-project
```

## 🧪 Testing Tools

- Weather: "What's the weather in London?"
- Web Search: "Latest news on AI"
- MCP: Extend via `worker/mcp-client.ts` (add servers)

## 🔧 Extending the Agent

1. **Add Tools**: Edit `worker/tools.ts` → `customTools` and `executeTool`
2. **Custom Routes**: `worker/userRoutes.ts`
3. **UI Components**: `src/components/` + shadcn add
4. **Chat Logic**: `worker/chat.ts` or `worker/agent.ts`
5. **Models**: Update `src/lib/chat.ts` → `MODELS`

## 🤝 Contributing

1. Fork and clone
2. Install: `bun install`
3. Develop: `bun dev`
4. PR to `main`

## 📄 License

MIT License. See [LICENSE](LICENSE) for details.

## 🙌 Support

- [Cloudflare Workers Docs](https://developers.cloudflare.com/workers/)
- [Cloudflare AI Gateway](https://developers.cloudflare.com/ai-gateway/)
- Questions? Open an issue.

Built with ❤️ for Cloudflare Developers