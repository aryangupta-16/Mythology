# Question service

Answers questions from the Ask tab. For each question it:

1. shows Indian helplines first if the person may be in danger, even when OpenAI is down or a limit is reached
2. turns the question into one English search line, so that Hindi, Hinglish and "tell me more" all find the right pages
3. finds the closest pages in `../content`, by meaning, or by words if that is not available
4. streams an answer in the language and script of the question, with links to the pages it used

## Endpoints

| | |
| --- | --- |
| `POST /chat` | `{"lang": "en" or "hi", "messages": [{"role": "user", "content": "..."}]}`. Streams `delta` events, then `done` with sources, or `error`. |
| `POST /report` | A reader's complaint about an answer. It is written to the log as a line starting with `REPORT`. |
| `GET /health` | `{"ok": true, "answers": true, "search": "meaning"}` when everything works. |

## Settings

Put these in `.env` locally, or in the host's settings. The full list is in `app/config.py`.

| Name | Meaning |
| --- | --- |
| `OPENAI_API_KEY` | Needed for answers. |
| `TRUSTED_PROXIES` | How many proxies the host puts in front, usually `1`. If it is wrong, all readers share one limit. |
| `CLIENT_IP_HEADER` | Used instead of the above when the host sends the reader's address in its own header. On Render: `cf-connecting-ip`. |
| `QUESTIONS_PER_DAY` | A cap for the whole service, 2000 by default. |
| `CORS_ORIGINS` | Only for a web version of the app. |

## Deploy

**Render:** choose New > Blueprint, pick this repository and paste the OpenAI key when asked. Everything else is in `render.yaml`.

Any other host that runs a Docker image will do. Build from the repository root, because the image includes `content/`:

```sh
docker build -f backend/Dockerfile -t punyakatha .
docker run -p 8000:8000 -e OPENAI_API_KEY=... -e TRUSTED_PROXIES=1 punyakatha
```

- Run **one** instance. The limits are counted in memory, so two instances would allow twice as much.
- Set a monthly spending limit in the OpenAI dashboard. The daily cap here is the second guard.
- Read the `REPORT` lines in the log every week, and fix the content or the prompt.
