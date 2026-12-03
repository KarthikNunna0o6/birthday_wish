# Dear Jyo, With Love

A private, eleven-chapter birthday surprise for Jyothika. The gift uses Next.js, TypeScript, Tailwind CSS, Motion for React, Canvas Confetti, and Lucide.

The [implementation plan](implementation_plan.md) describes each chapter. The [task checklist](task.md) records release verification.

## Project layout

- `app/[[...chapter]]/page.tsx` checks the session before rendering any chapter.
- `app/lock.tsx` handles the keypad. `app/story.tsx` manages the chapters, transitions, and persistent audio player.
- `app/api/unlock` issues signed session cookies. `app/api/media` checks the session before serving photos or audio.
- `lib/birthday.ts` holds the private story content and personalization settings.

## Run it locally

1. Use Node.js 22 and run `npm install`.
2. Copy `.env.example` to `.env.local`. Set `BIRTHDAY_PIN` to the four-digit code from the brief. Generate a signing secret with `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"` and set it as `SESSION_SECRET`.
3. Run `npm run dev` and visit `http://localhost:3000`.
4. Run `npm run check` for the TypeScript check and `npm run build` for a production build.

## Personalize the gift

Edit `lib/birthday.ts` for the celebration details, colors, captions, music volume, Antharvedhi memories, and letter. Keep initials or names of the sender out of the copy and any photograph metadata.

Put these files in `private/media`. The application serves them through a session-checked route. Keep them out of `public`.

| File base name | Purpose |
| --- | --- |
| `birthday` | Welcome portrait. The first gallery photo is the fallback. |
| `photo-1` through `photo-9` | Numbered gallery photos. The first six spaces are shown by default. |
| `finale` | The single finale photo. Falls back to the first available gallery photo, then the welcome portrait. |
| `antharvedhi` | Original photograph for the Antharvedhi chapter. |
| `birthday.mp3`, `birthday.wav`, `birthday.ogg` or `birthday.m4a` | Optional licensed or user-provided soundtrack. |

For photos, use lowercase `.jpg`, `.jpeg`, `.webp`, `.avif`, or `.png`. Resize large originals before adding them and remove location metadata where applicable. Photo frames preserve the full image. An original music-box instrumental plays as the temporary soundtrack while you wait for the final track. Music starts when the recipient presses Play.

## Deploy on Vercel

1. Create a Vercel project using the Next.js preset. Import the source or deploy the workspace using the Vercel CLI. Use Node.js 22.
2. Set `BIRTHDAY_PIN` and `SESSION_SECRET` in the Vercel project settings for each deployment environment you use. Deploy after updating them. Production cookies require HTTPS.
3. For a deployment with photos or replacement music, include `private/media` in the deployment input. Local CLI deployments include these assets through `.vercelignore` and Next.js output tracing. For Git-based deployments, stage the media from private storage in your CI job before building. Keep the files and local environment file out of Git.
4. In a signed-out browser, verify that a chapter URL returns to the lock and a direct media URL returns 401. Sign in and verify the gallery and audio with the actual files.

Sessions expire after twelve hours. Wrong PIN attempts are throttled per client address in each running instance. For deployments that need a limit shared across serverless instances, configure an edge rate limit on `POST /api/unlock`. This gift uses a four-digit code, so share its URL and code privately.
