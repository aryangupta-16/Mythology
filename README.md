# Punyakatha · पुण्यकथा

Stories, prayers, festivals and temples of Sanatan Dharma, in Hindi and English.

| Folder | What it holds |
| --- | --- |
| `content/` | All text, as JSON, in both languages. The app and the backend read the same files. |
| `frontend/` | The app (Expo, React Native). Everything except Ask works offline. |
| `backend/` | A small service that answers questions in Ask. It has no database and stores no conversations. |
| `docs/` | Release checklist, privacy policy for the Play Store, and older planning notes in `archive/`. |

## Run it

You need Node 22+, Python 3.12 and [uv](https://docs.astral.sh/uv/).

```sh
# 1. Question service, on port 8000
cd backend
cp .env.example .env        # then add OPENAI_API_KEY
uv run uvicorn app.main:app --reload --host 0.0.0.0

# 2. App, in another terminal
cd frontend
npm install
npx expo start              # press i, a or w, or scan the code with Expo Go
```

On a real phone, tell the app where your computer is:
`EXPO_PUBLIC_API_URL=http://YOUR-COMPUTER-IP:8000 npx expo start`

## Check it

```sh
cd frontend && npm run typecheck && npm test
cd backend && uv run pytest
```

## Change the content

Edit the JSON in `content/`. Every piece of text is a pair: `["English", "हिन्दी"]`. Then run the app's tests. They catch
missing translations, broken links between pages, missing photographs or credits, and festival dates that do not match the
lunar calendar.

- **Festival dates** are in `content/festivals.json` and run to the end of 2028. Add the next year's dates before then.
- **A new photograph** goes in `frontend/assets/images`, gets one line in `frontend/lib/images.ts`, and one entry in
  `content/credits.json`. Several licences require that credit, so do not remove the Photographs page.
- The backend reads the content when it starts, so deploy it again after a change.
