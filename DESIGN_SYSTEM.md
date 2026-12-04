# Yeorin UI v4

- Keep all data, navigation, and mutations intact. UI changes only.
- Pretendard 400 body, 500 labels/actions, 600 headings. Base 15px; section 18px; page 24px. Avoid 800–900 for interface text.
- Ivory #FDFCFA / Forest #2F654C / soft sage #EAF0E9 / ink #29342D. Reserve gold for achievements.
- 20px gutters, 28px sections, 12px panels, 8px controls. Use open sections and thin neutral horizontal separators, not nested cards.
- No decorative left-side colored bars, illustrations, gradients, arbitrary English labels or gratuitous shadows. Use actual photos and existing brand assets.
- Home: scripture, daily steps, activity. Bible: one progress summary, reader, tabs, challenges. Nanum: continuous feed. Church: calendar and address book. Me: one summary card, flat settings.
- Test narrow phones, safe-area devices, desktop, dialogs, form entry, navigation, Bible completion, challenge reminders, posting/comments, and real account data before production release.
- design-v4.css is inlined by build.mjs; legacy CSS remains for compatibility. New components should follow this document, not add ad hoc styling.
