# Dear Jyo, With Love — task checklist

The site already existed when this checklist was requested. The items below track the final review and any changes made during it.

## Documentation and privacy

- [x] Write and review the implementation plan.
- [x] Confirm local secrets, sample configuration, and Git exclusions.
- [x] Keep personal photographs as labeled placeholders and identify the temporary soundtrack.
- [x] Confirm protected routes, media behavior, and Vercel packaging.

## Chapter review

- [x] 1. Unlock My Heart
- [x] 2. Happy Birthday, Jyo!
- [x] 3. Birthday Gift
- [x] 4. Make a Wish
- [x] 5. My Favourite Gallery
- [x] 6. Antharvedhi
- [x] 7. The Smile Department
- [x] 8. Reasons You Are Special
- [x] 9. A Letter for You
- [x] 10. A Little Promise
- [x] 11. The Grand Finale

## Release checks

- [x] Inspect desktop and mobile layouts and test keyboard controls and reduced motion.
- [x] Exercise interactions and fix observed issues.
- [x] Run TypeScript, build for production, and verify the production server.
- [x] Review the installation, replacement, and deployment instructions.

## Verification record

- Chrome passed the complete journey at 1440 × 900 and 390 × 844. Checks covered PIN entry, keyboard controls, chapter history, music settings and continuity, gallery viewing, all games, all six reason cards, both letter-opening options, montage navigation, and replay. The phone pass used reduced motion.
- The visual review found that the music dock partly covered the mobile Next button. The dock now sits between the chapter buttons, and the final browser run verified their bounds do not intersect.
- TypeScript and the production build passed. A local production smoke test confirmed the cookie flags, rejection of a modified cookie, protected media, chapter redirects, and no-index headers.
- Git ignore rules were checked in a temporary repository. The browser photo fixture was removed. The final personal photographs and soundtrack are pending delivery.