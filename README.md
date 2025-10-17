# LunaMind Pro – Big (Vercel-ready)

**Ziel:** Online laufen, größer, ohne API‑Key im Browser. Der Schlüssel liegt sicher auf dem Server (_Environment Variable_).

## Schnellstart (lokal)

```bash
npm i
npm run dev
# öffne http://localhost:5173
```

> Der Chat ruft lokal `/api/chat` auf – diese Route gibt es nur **nach Deployment** bei Vercel. Für lokalen End‑zu‑End‑Test kannst du vorübergehend in `src/App.jsx` den Fetch auf `https://api.openai.com` umstellen **und** im Code `apiKey: "hier dein schlüssel"` setzen (nur kurzfristig!).

## 1‑Klick‑Deployment auf **Vercel**

1. Erstelle ein neues GitHub‑Repo und lade die Projektdateien hoch.
2. Gehe zu **vercel.com** → *New Project* → Importiere dein Repo.
3. Unter **Settings → Environment Variables** füge hinzu:
   - `OPENAI_KEY` = **dein geheimer OpenAI‑API‑Key**
4. Deploy starten. Nach dem Deployment bekommst du eine URL wie:
   `https://dein-projekt.vercel.app`

### Was passiert serverseitig?

- Die Route **`/api/chat`** (siehe `api/chat.js`) erhält Chat‑Payload vom Browser, ruft **OpenAI** mit `OPENAI_KEY` auf und gibt das Ergebnis zurück.  
- So bleibt dein API‑Key **geheim**; der Browser sieht ihn nie.

## Struktur

- `index.html` – Einstieg für Vite
- `src/App.jsx` – Großes UI mit Tabs (Chat, History, Settings, About)
- `api/chat.js` – Vercel Serverless Proxy (kein Streaming für Stabilität)
- `vercel.json` – Routen + Builds

## Optional
- Streaming lässt sich später nachrüsten (SSE Weiterleitung).  
- Theme/Branding lässt sich in `src/App.jsx`/CSS anpassen.

Viel Spaß mit **LunaMind Pro – Big**!
