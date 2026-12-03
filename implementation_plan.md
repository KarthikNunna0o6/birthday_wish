# Dear Jyo, With Love

## Scope and sequence

This plan records the implementation sequence and governs the remaining review of the existing Next.js site. The gift is an anonymous, eleven-chapter experience for Jyothika's 21st birthday. The recipient enters a four-digit PIN and then moves through the chapters at her own pace. The launch can use labeled photo placeholders and a temporary original instrumental until the personal files are available.

## Architecture

- Use a dynamic App Router page to check the session before rendering a chapter or sending the birthday copy to the browser. Deep links pass through the same check.
- Verify the PIN in the server route and issue a signed, time-limited, HTTP-only cookie. Read the PIN and signing secret from `.env.local` locally and Vercel environment settings in production. Apply HTTPS-only cookies in production and throttle failed PIN attempts.
- Keep the birthday copy, color palette, captions, and music defaults in the server-only birthday configuration. Keep private files in `private/media` and serve them only through an authenticated media route with private, no-store responses.
- Keep the audio element mounted while chapters change. Require a deliberate Play action and expose pause, mute, and volume. Serve the temporary music-box track through the same authenticated route as uploaded music.
- Build with Next.js, TypeScript, Tailwind CSS, Motion for React, CSS and SVG artwork, Lucide, and Canvas Confetti. Use Vercel output tracing to package private media for both the chapter renderer and the media handler.

## Chapter delivery

| Chapter | Visual and emotional direction | Acceptance check |
| --- | --- | --- |
| Unlock My Heart | Blush invitation, botanical border, gold and pink heart lock | Pointer and keyboard PIN entry, deletion, playful invalid feedback, and animated success all work. |
| Happy Birthday, Jyo! | Large serif greeting, a birthday Polaroid, balloons, and a playful news card | Welcome appears only after authentication. The portrait is labeled until supplied and the CTA advances. |
| Birthday Gift | Satin ribbon, illustrated pink box, and an affectionate handwritten note | Opening the box reveals the note and the next chapter button. |
| Make a Wish | Layered frosted cake, candles, and a soft smoke effect | The blow button extinguishes the candles, shows both wishes, and respects the sound settings. |
| My Favourite Gallery | Warm paper, handwritten captions, and tilted Polaroids | Photo slots are labeled, full images retain their proportions, and the keyboard can browse or close the viewer. |
| Antharvedhi | Quiet sunset hues, ocean movement, and slowly revealed copy | All supplied memories appear in order, with a space for the original photograph. |
| The Smile Department | Lavender game cards and playful feedback | The test reaches 999%, all three answers respond, and ten hearts complete a round. |
| Reasons You Are Special | Six rose paper cards | Each card flips and can be read and restored with pointer or keyboard. |
| A Letter for You | Sealed envelope and handwritten cream paper | Opening the envelope reveals the letter. The instant option reveals it without waiting. |
| A Little Promise | A calm lavender background and simple typography | Both lines remain readable and the CTA reaches the finale. |
| The Grand Finale | Warm gold lighting, recurring fireworks, and a photo montage | Montage navigation and replay function, with replay preserving the authenticated session and audio state. |

## Visual and interaction review

Use the botanical invitation, paper grain, warm serif typography, and handwritten accents as the shared design language. Reserve stronger movement for unlock, the gift, the candle blowout, and the finale. Check legibility, focus, control placement, photo framing, and overflow in desktop and phone viewports. Check reduced motion separately so every message and action remains usable.

## Deployment verification

Run the development app, exercise every chapter, and confirm the Chrome console is free of application errors. Verify direct chapter and media requests both with and without a session. Run TypeScript and a production build, then smoke-test the production server. Confirm the repository ignore rules cover private assets, test files, and local secrets. Document Vercel setup and placeholder replacement in the README.
