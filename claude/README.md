# Topical Plugin for Claude

Official Claude plugin for [Topical](https://usetopical.com/) — a newsletter design, memory, and publishing studio.

Connect your Topical workspace to create and style newsletters, draft rich editorial issues with automatic article and YouTube enrichment, review live desktop and mobile previews inline, export email-ready HTML, and prepare Brevo, Mailchimp, Kit, or Slack deliveries.

## What is included

- **Remote Topical connector:** Hosted Streamable HTTP server authenticated with OAuth 2.1 and PKCE.
- **Editorial workflow skill:** Guides Claude through creating newsletters, drafting structured blocks (`spotlight`, `article`, `video`, `listing`, `cta`, `callout`, `image`), uploading chat photos to your Topical Image Library, applying incremental edits and visual styles, exporting HTML, and following safe delivery guardrails.
- **Interactive Issue Studio preview:** Inline desktop and mobile preview and copy editor, with a direct link to your Topical workspace portal.

## Data handling and permissions

- **Remote-only execution:** All actions run remotely on Topical's hosted service using your OAuth-authenticated Topical account, scoped strictly to your own workspace.
- **What is sent and fetched:** Newsletter settings, editorial guidance, templates, issue drafts and edits, and any chat photos you ask Claude to upload to your Topical Image Library. When you add article or YouTube blocks, Topical fetches public page metadata (Open Graph images, publication names, favicons, and YouTube thumbnails) for those links.
- **User-initiated exports and deliveries:** Standalone HTML exports return a short-lived signed HTTPS link. Sending a `[TEST]` email to your signed-in address, creating or sending a Brevo, Mailchimp, or Kit campaign or broadcast, or posting to a connected Slack channel only happens when you explicitly ask for that specific action and have connected that integration in your Topical workspace.

## Links

- [Topical Website](https://usetopical.com/)
- [Claude Documentation](https://usetopical.com/docs/claude/)
- [Privacy Policy](https://usetopical.com/info/privacy-policy/)
- [Terms of Service](https://usetopical.com/info/terms-of-service/)
- [Support & Contact](https://usetopical.com/docs/support/)

Published by **Train To Code Ltd**, trading as **Topical**.
