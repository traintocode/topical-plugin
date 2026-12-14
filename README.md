# Topical Plugin

Official agent plugin for **[Topical](https://usetopical.com/)** — a newsletter design, memory, and publishing studio for AI assistants (Claude, ChatGPT, and MCP-compatible clients).

Connect your Topical workspace to create and style newsletters, draft rich editorial issues with automatic article/YouTube enrichment, review live desktop and mobile previews inline, and prepare Brevo or Slack deliveries.

## What's included

- **Remote MCP server:** Streamable HTTP endpoint at `https://app.usetopical.com/api/mcp` with OAuth 2.1 + PKCE authentication (`.mcp.json` for Claude and `mcp.json` for Agent Plugins / ChatGPT).
- **Editorial skill (`skills/topical-newsletters/SKILL.md`):** Guides your AI assistant through creating newsletters, drafting structured blocks (`spotlight`, `article`, `video`, `listing`, `cta`, `callout`, `image`), uploading chat photos, applying incremental edits/styles, and following safe delivery guardrails.
- **Interactive Issue Studio widget:** Inline desktop/mobile preview and copy editor served via MCP Apps (`ui://topical/issue-editor-v4.html`).

## Links

- **Website:** https://usetopical.com/
- **Privacy Policy:** https://usetopical.com/info/privacy-policy/
- **Terms of Service:** https://usetopical.com/info/terms-of-service/
- **Support:** support@usetopical.com
