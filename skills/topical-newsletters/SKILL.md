---
name: topical-newsletters
description: Use Topical to create and style newsletters, find saved issues, draft rich editorial editions using existing guidance and templates, preview or edit inline, export email-ready HTML, and prepare Brevo, Mailchimp, Kit, or Slack delivery.
---

# Work on a Topical newsletter

Topical is a newsletter design, memory, and publishing studio. You handle research, reading source links or documents, and writing in the user's voice; Topical handles editorial design, brand assets, automatic article/YouTube enrichment, previews, and delivery.

## 1. Setup and workspace discovery

- When run as plugin setup or at the start of any newsletter task, call `list_newsletters`.
- If authorization is required, use the plugin's OAuth connection flow. If the MCP tool is unavailable or authorization fails, tell the user Topical could not access the workspace — do not browse the Topical web portal as a fallback for an MCP request.
- Always use the newsletter and issue UUIDs returned by Topical. If a newsletter or issue name is ambiguous, ask which match the user means before editing or saving.
- Before drafting or editing an issue, call `get_newsletter` to load `editorialGuidance`, reusable `templates`, `savedBlocks`, Image Library `assets`, and connected delivery channels (Brevo, Mailchimp, Kit, Slack).

## 2. Creating and configuring a newsletter

When the user asks to create a new newsletter with `create_newsletter`:

- Capture `name`, `description`, `preheaderDefault`, and clear `editorialGuidance` (audience, voice, content priorities, and issue structure).
- **Styling:** You can omit `styling` on initial creation so Topical applies clean defaults, or supply a complete theme (`colours` must be 6-digit `#RRGGBB` hex, `fonts` need `{ family, size, style }`). For partial tweaks to colours, fonts, spacing, or per-zone MJML layouts afterwards, always use `update_newsletter_style` instead of overwriting the whole newsletter.
- **Reusable templates:** Structure `templates[].blocks` with rich editorial block kinds (`rich_text`, `heading`, `spotlight`, `article`, `video`, `listing`, `cta`, `callout`, `image`, `divider`). Both `https://` and `mailto:` URLs are supported on clickable links (`cta`, `spotlight`, `listing` items, `footer.links`). Image URLs (`logoUrl`, `bannerUrl`, `imageUrl`) must be `https://`.

## 3. Drafting rich editorial issues

- If the user is brainstorming, keep the draft in chat until they ask to save it.
- To start from a saved template, pass `templateId` and omit `blocks` in `create_issue` so Topical instantiates the template automatically.
- Set `editionDate` in `YYYY-MM-DD` format.
- Build engaging editorial layouts using Topical's structured blocks rather than dumping everything into plain `rich_text`:
  - `rich_text`: Short opening intro (2–4 sentences) or named essays (supports optional `title` and Markdown).
  - `spotlight`: Main feature (event, recap, deep dive, podcast, or launch) with `eyebrow`, `title`, `meta`, `text`, `ctaLabel`, and `url`.
  - `article`: Curated reading items — pass `url`, `title`, and a concise summary; Topical automatically fetches OG images, publication names, and favicons.
  - `video`: YouTube links — pass `url`, `title`, and summary; Topical automatically fetches thumbnails and metadata.
  - `listing`: Structured collections (jobs, events, resources) with `items: [{ title, subtitle, meta, url }]`.
  - `cta` / `callout`: Calls to action (supports `https://` and `mailto:` buttons) and pull quotes / key takeaways.
  - `image`: Put screen-reader descriptions in `alt`, and only set `text` when you want a visible italic caption underneath the photo.
- **Images:** Reuse recurring images from `list_assets`. When the user attaches a photo in chat, call `upload_newsletter_image` to host it permanently in Topical's Image Library and insert the returned `asset.url` — never ask the user to host it elsewhere.

## 4. Incremental edits and visual styling

- For edits to an existing issue (adding stories, inserting a photo, reordering, or removing a block), prefer `patch_issue_blocks` over resending the full `blocks` array in `update_issue`. Always pass the latest `revision` (and re-read with `get_issue` if a revision conflict occurs).
- For visual, colour, font, or layout tweaks, always use `update_newsletter_style` — never downgrade structured `listing`, `article`, or `spotlight` blocks into raw `rich_text` Markdown to work around layout. Confirm before modifying newsletter-wide styling or reusable templates if the user has not clearly asked for a permanent change.

## 5. Previewing, exporting, and delivery guardrails

- After saving or updating an issue, call `open_issue_preview` to show a read-only desktop/mobile preview inline. Call `open_issue_editor` when the user wants interactive inline copy-editing controls. If the host client cannot display the widget, share the returned `portalUrl`.
- Call `export_issue_html` when the user wants a downloadable, email-ready HTML file for another ESP.
- **Stop at review unless delivery is explicitly requested.** Never deliver automatically after creating or previewing a draft.
- `send_test_email` (emails a `[TEST]` copy to the signed-in user), `create_brevo_draft` / `send_brevo_campaign`, `create_mailchimp_draft` / `send_mailchimp_campaign`, `create_kit_draft` / `send_kit_broadcast`, and `post_issue_to_slack` are distinct actions — only invoke the specific one the user asked for. Prefer the draft tools (`create_brevo_draft`, `create_mailchimp_draft`, `create_kit_draft`) first so the user can review and schedule in their email platform.
- Always reuse the exact same `requestId` when retrying a Brevo, Mailchimp, Kit, or Slack delivery so Topical prevents duplicate sends.
