# Topical Plugin

Official agent plugin for **[Topical](https://usetopical.com/)** — a newsletter design, memory, and publishing studio for AI assistants (Claude, ChatGPT, and MCP-compatible clients).

Connect your Topical workspace to create and style newsletters, draft rich editorial issues with automatic article and YouTube enrichment, review live desktop and mobile previews inline, export email-ready HTML, and prepare Brevo, Mailchimp, Kit, or Slack deliveries.

## What's included

- **Remote MCP server:** Streamable HTTP endpoint at `https://app.usetopical.com/api/mcp` with OAuth 2.1 + PKCE authentication (`.mcp.json` for Claude and `mcp.json` for Agent Plugins / ChatGPT).
- **Editorial skill (`skills/topical-newsletters/SKILL.md`):** Guides your AI assistant through creating newsletters, drafting structured blocks (`spotlight`, `article`, `video`, `listing`, `cta`, `callout`, `image`), uploading chat photos to your Topical Image Library, applying incremental edits and visual styles, exporting HTML, and following safe delivery guardrails.
- **Interactive Issue Studio widget:** Inline desktop/mobile preview and copy editor served via MCP Apps (`ui://topical/issue-editor-v4.html`), with a fallback link to your Topical workspace portal.

## Data handling and permissions

- **Remote-only execution:** This plugin runs no local scripts, shell commands, or package installs on your machine. All tool calls go over HTTPS to `https://app.usetopical.com/api/mcp` using your OAuth-authenticated Topical account, scoped strictly to your own workspace.
- **What is sent and fetched:** Newsletter settings, editorial guidance, templates, issue drafts and edits, and any chat photos you ask the assistant to upload to your Topical Image Library. When you add article or YouTube blocks, Topical fetches public page metadata (Open Graph images, publication names, favicons, and YouTube thumbnails) for those URLs.
- **User-initiated exports and deliveries:** Standalone HTML exports return a short-lived signed HTTPS download link. Sending a `[TEST]` email to your signed-in address, creating or sending a Brevo, Mailchimp, or Kit campaign/broadcast, or posting to a connected Slack channel only happens when you explicitly ask for that specific action and have connected that integration in your Topical workspace.

## Links

- **Website:** https://usetopical.com/
- **Documentation:** https://usetopical.com/docs/
- **Privacy Policy:** https://usetopical.com/info/privacy-policy/
- **Terms of Service:** https://usetopical.com/info/terms-of-service/
- **Support:** https://usetopical.com/docs/support/ (or support@usetopical.com)

Published by **Train To Code Ltd**, trading as **Topical**.
