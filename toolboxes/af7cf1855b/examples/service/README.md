# Democracy Labs example submissions

GitHub Pages hosts the form and lists approved cases from the Worker. D1 holds cases, revision history and sign-in records. R2 holds submitted images. Keep the bucket private. The Worker serves the image attached to the current approved version through its public route and checks access to draft images.

## Connect the service

1. Create a D1 database and a private R2 bucket in the project’s Cloudflare account. Copy `wrangler.example.jsonc` to a local deployment config, fill in the binding values and apply `schema.sql` to D1.
2. Run `npm ci` in this directory before bundling the Worker. Create the dedicated Zone mailbox `examples@democracylabs.info`. In Zone webmail, generate an application password for the Worker and add it as the Cloudflare Worker secret `ZONE_SMTP_PASSWORD`. The Worker uses Zone’s TLS SMTP endpoint on port 465. `EMAIL_FROM` is the mailbox address and `EMAIL_REPLY_TO` is the public reply address. The secret enables contributor sign-in, so add it when ready to test intake.
3. Register a GitHub OAuth app with the Worker’s `/auth/moderator/callback` URL. Set the same URL in the Worker config. Use the moderator’s numeric GitHub account ID.
4. Configure `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`, `MODERATOR_GITHUB_ID` and `RATE_SECRET` as Worker secrets. Use a random value for `RATE_SECRET`. Keep the credentials in Cloudflare and the OAuth app’s settings.
5. Deploy the Worker with the local config. Confirm that `GET /published` returns an empty list and an anonymous `GET /cases` returns 401. Check contributor and moderator sign-in on test accounts and publish and withdraw a test submission.
6. Set `serviceUrl` in `../config.js` to the verified Worker origin and deploy the GitHub Pages changes. An empty value leaves the editor, preview and JSON export available with intake closed.

For local Wrangler testing, set `FRONTEND_URL` to the local management page and configure `send_email: [{ "name": "EMAIL" }]` to inspect messages through the locally simulated Cloudflare binding. Keep test accounts and their data separate from production.
