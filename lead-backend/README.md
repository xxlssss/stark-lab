# STARK LAB — server-side enquiry receiver

This source is NOT activated by GitHub Pages. Deploy lead.php to a separate HTTPS PHP 8.1+ server with pdo_sqlite, mbstring and curl. Use a private database directory outside web root (chmod 700, file 600), encrypted backups, limited administrator access and appropriate retention/deletion procedures. Disable request-body and credential logging. Configure reverse-proxy rate limits if used; the app limits five accepted submissions per remote address per 15 minutes.

Before going live:
- Set server-side environment variables LEAD_DB_PATH (absolute private database path), LEAD_RATE_SECRET (random 32+ characters), TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID. Never commit secret values. Open @stark_lab_admin_bot as the owner and send /start; use Bot API getUpdates privately to find the owner's numeric chat ID, then verify the bot's identity and test delivery. Do not change credentials of unrelated bots.
- Default Telegram messages contain only the opaque enquiry ID. Review customer data processing and any transfer requirements, host location, storage, access, retention, notification recipients and legal texts before activation. Full-message mode LEAD_NOTIFY_FULL=1 is optional and must be separately approved.
- Update privacy.html and finalize the project consent section in consent.html for the real processing setup. Keep analytics consent separate.
- Set LEAD_ACTIVE=1 only after configuration and review.
- Set index.html form data-endpoint to the real HTTPS URL. Add its exact origin to the existing CSP connect-src directive; do not loosen the remaining directives. Update the status text and verify desktop/mobile UI, input validation, successful save and Telegram delivery using synthetic data.
- Database leads.notified=0 marks unsuccessful notifications. Monitor these entries, arrange retries and secure operator access to saved enquiries before launch. No web admin is provided by this package.
- Configure optional email notifications separately; no email recipient or SMTP configuration was provided.
- Create the project_enquiry_sent goal in Yandex Metrica and verify only consented successful events are sent.
