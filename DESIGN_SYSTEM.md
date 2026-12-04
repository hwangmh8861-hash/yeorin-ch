# Yeorin UI v4

- Keep all data, navigation, and mutations intact. UI changes only.
- Pretendard 400 body, 500 labels/actions, 600 headings. Page titles (성경·교회·나) use Noto Serif KR 700 in Forest, loaded as a glyph subset. Base 15px; section 18px; page title 28px. Avoid 800–900 for interface text.
- Canvas #F3F4F0 / white panels #FFFFFF / Forest #244C3A / soft sage #E6EDE5 / ink #202D25. Green is an accent, not a surface. Reserve gold for achievements.
- 18px gutters, 16px between sections, 14px panel radius, 10px controls, 18px panel padding. Group related rows in one white panel with thin horizontal separators, not nested cards.
- No decorative left-side colored bars, illustrations, gradients, arbitrary English labels or gratuitous shadows. Use actual photos and existing brand assets.
- Home: scripture, daily steps, activity. Bible: one progress summary, reader, tabs, challenges. Nanum: continuous feed. Church: 일정 · 공지 · 주소록 as three pages under one tab row. Me: one summary card, flat settings.
- Test narrow phones, safe-area devices, desktop, dialogs, form entry, navigation, Bible completion, challenge reminders, posting/comments, and real account data before production release.
- design-v4.css is one layer: change a value where it is defined, never append an override block. It is inlined by build.mjs; legacy CSS remains for compatibility. New components should follow this document, not add ad hoc styling.
