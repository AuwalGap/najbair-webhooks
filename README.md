# Najbair webhook server (test)
Deploy free on Render as a Web Service. Start command: `npm start`.
Health: `/health`. Al Kiswah webhook URL: `https://<your-render-domain>/webhooks/alkiswah`.
Set env `ALKISWAH_WEBHOOK_SECRET` to the whsec_ secret Al Kiswah gives (never in code/chat).
Without the secret it accepts test messages and logs event type/booking ref/status only.
Production version must save events to Najbair database and update the trip automatically.
