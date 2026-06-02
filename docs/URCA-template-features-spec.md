# URCA – Master data & content spec (all template features)

Roman Catholic expert spec for every screen in `template/`. Use this for backend and frontend one feature at a time.

---

## Template feature list

| # | Feature | Template path | Summary |
|---|--------|----------------|---------|
| 1 | Catholic Home Dashboard | `catholic_home_dashboard_1`, `_2` | Home hub: verse of day, season, rosary CTA, today’s gospel, saint, quote, nav |
| 2 | Interactive Daily Rosary | `interactive_daily_rosary_2` | Mysteries, decades, beads, prayers (Our Father, Hail Mary, Glory Be) |
| 3 | The Holy Bible Reader | `the_holy_bible_reader_1`, `_2` | Book/chapter/verse, reading progress, serif text |
| 4 | Evening Examination of Conscience | `evening_examination_of_conscience_1` | Examen steps and questions |
| 5 | Inspiring Faith Stories | `inspiring_faith_stories_1` | Faith Journeys: categories and story cards |
| 6 | Catholic Q&A & Apologetics | `catholic_q&a_&_apologetics_1`, `_2` | Questions, answers, Learn section |

---

## 1. Catholic Home Dashboard

**Purpose:** Main home screen: liturgical context, verse of the day, quick access to Rosary, today’s gospel, saint of the day, and a spiritual quote.

### Data model (suggested)

- **LiturgicalSeason** – `id`, `name` (e.g. "Ordinary Time", "Advent"), `startDate`, `endDate` (or calendar rules).
- **VerseOfTheDay** – `id`, `date`, `reference` (e.g. "John 14:6"), `text`, `citation` (e.g. "— John 14:6").
- **TodaysGospel** – `date`, `reference` (e.g. "Mark 10:17-27"), `snippet`, `fullReadingUrl` or `readingId`.
- **SaintOfTheDay** – `date`, `name`, `patronage` (e.g. "Patron Saint of Animals & Environment"), `bioUrl` or `slug`, `imageUrl` (optional).
- **SpiritualQuote** – `id`, `text`, `attribution` (e.g. "— St. Padre Pio").
- **RosaryMysteryForDay** – Which set of mysteries (Joyful, Sorrowful, Glorious, Luminous) and optional “decade of the day” for the CTA label.

### Content rules

- Verse of the day: one per calendar day; use a recognized source (e.g. USCCB, Vatican) or licensed daily verse.
- Liturgical season: from the proper calendar (Roman rite, optionally locale-specific).
- Today’s Gospel: from the weekday Lectionary (or Sunday when applicable).
- Saint of the day: from the Roman Martyrology / proper calendar (optional memorials by locale).
- Spiritual quote: from saints or Church teaching; keep attributions accurate.

### Copy / labels (from template)

- "Ordinary Time", "Catholic Home", "Verse of the Day", "Start Daily Rosary", "Today's Gospel", "Read Full", "Listen", "Reflect", "Feast Day", "LEARN HIS STORY", bottom nav: "Home", "Bible", "Prayers", "Learn", "Profile".

---

## 2. Interactive Daily Rosary

**Purpose:** Pray the Rosary by mystery set and decade, with full prayers and optional audio.

### Data model

- **MysterySet** – `id`, `name` (Joyful, Sorrowful, Glorious, Luminous), `nameSubtitle` (e.g. "The First Decade"), `weekdayOrder` (which day to suggest).
- **Mystery** – `mysterySetId`, `order`, `name` (e.g. "The Annunciation"), `scriptureRef` (optional).
- **Decade** – One Our Father + 10 Hail Marys + one Glory Be; `mysteryId`, `order`.
- **Prayer** – `id`, `name` (Our Father, Hail Mary, Glory Be, Hail Holy Queen, Apostles’ Creed, etc.), `text` (full Latin/English or per locale), `type` (opening, decade, closing).

### Content rules

- Use approved texts (e.g. ICEL, USCCB) for Our Father, Hail Mary, Glory Be, Hail Holy Queen, Apostles’ Creed.
- Joyful = Mon/Sat; Sorrowful = Tue/Fri; Glorious = Wed/Sun; Luminous = Thu (Latin rite custom).
- Five decades per set; five mysteries per set; order fixed by tradition.

### Copy

- "The Joyful Mysteries", "The First Decade", bead labels, "Our Father", "Hail Mary", "Glory Be", "Hail Holy Queen", mystery names per set.

---

## 3. The Holy Bible Reader

**Purpose:** Read Scripture by book, chapter, and verse with progress and clear typography.

### Data model

- **Book** – `id`, `name` (e.g. "John"), `testament` (OT/NT), `genre` (e.g. Gospel, Epistle), `order`, `chaptersCount`.
- **Chapter** – `bookId`, `number`, `versesCount`.
- **Verse** – `bookId`, `chapterNumber`, `verseNumber`, `text`.
- **ReadingProgress** – `userId`, `bookId`, `chapterNumber`, `verseNumber` or `percent` (optional for “continue reading”).

### Content rules

- Use a single approved translation (e.g. NABRE, RSV-2CE) with a clear license.
- Verse numbering and text must match that edition; indicate translation in UI (e.g. "Gospel – John 1").
- No doctrinal commentary in the base text; links to notes/commentary can be separate.

### Copy

- Book and chapter picker labels, "Gospel", "The Word Became Flesh" (chapter title), verse numbers (superscript), font: serif for body (e.g. Lora per template).

---

## 4. Evening Examination of Conscience

**Purpose:** Structured examen (steps and questions) for evening prayer.

### Data model

- **ExamenStep** – `id`, `order`, `title`, `description` (short instruction), `questions` (array or relation).
- **ExamenQuestion** – `examenStepId`, `order`, `text` (e.g. "Where did I see God today?").

### Content rules

- Follow the traditional Ignatian examen structure (gratitude, review, sorrow, resolve, hope) or a simplified variant; label steps clearly.
- Questions should be consistent with Church teaching and suitable for general use.
- Optional: link to Act of Contrition and sacramental confession guidance (text only).

### Copy

- "Evening Examination", step titles, question text, "Begin", "Next", gold accent for emphasis (per template).

---

## 5. Inspiring Faith Stories

**Purpose:** “Faith Journeys” – categories and story cards (testimonies, saints, etc.).

### Data model

- **StoryCategory** – `id`, `name`, `slug`, `order`, `imageUrl` (optional).
- **Story** – `id`, `categoryId`, `title`, `summary`, `body` or `bodyUrl`, `author` or `attribution`, `imageUrl`, `publishedAt`, `slug`.

### Content rules

- Stories should be reverent and consistent with the Faith; prefer attributed sources (e.g. saint, diocese, approved apostolate).
- Categories are editorial (e.g. "Conversion", "Saints", "Family").

### Copy

- "Faith Journeys", category names, story titles and summaries, "Read more"-style CTAs.

---

## 6. Catholic Q&A & Apologetics

**Purpose:** Questions and answers about the Faith; “Learn” section with share.

### Data model

- **Topic** – `id`, `name`, `slug`, `order`.
- **Question** – `id`, `topicId`, `question`, `answer` (rich text or markdown), `order`, `slug`.
- Optional: **CatechismRef** – link to CCC paragraph(s) for answers.

### Content rules

- Answers should align with the Catechism of the Catholic Church and official teaching.
- Prefer citing CCC or Church documents where applicable.
- Label as “Catholic Q&A” or “Apologetics” as in the template.

### Copy

- "Catholic Q&A", "Learn", topic names, question/answer text, share button label.

---

## Implementation order (recommended)

1. **Catholic Home Dashboard** – Central hub; references verse, gospel, saint, rosary. Build first so the app has a real home after login.
2. **Interactive Daily Rosary** – High value, self-contained prayers and structure.
3. **The Holy Bible Reader** – Core content; can start with a few books (e.g. Gospels).
4. **Evening Examination of Conscience** – Single flow, fixed steps/questions.
5. **Inspiring Faith Stories** – Categories + list/detail; can seed with a few stories.
6. **Catholic Q&A & Apologetics** – Topics + Q&A; can seed with a small set.

For each feature: use this spec → **backend-dev** (API + tests) → **backend-reviewer** → **frontend-dev** (template as design system) → **frontend-reviewer** → **frontend-dev** (e2e tests).

---

## General rules (all features)

- **Sources:** Prefer liturgical books, CCC, Vatican and bishops’ conference texts; note when content is abbreviated or adapted.
- **Locale:** Specify when something is Latin Church only or varies by country (e.g. calendar, patron saints).
- **Copy:** Clear, reverent, and suitable for an app; no doctrine in UI that isn’t backed by the data spec.
