# Interactive Daily Rosary – Full Data & Content Spec

**Roman Catholic expert spec** for the URCA app. Use this document for backend API design, seed data, and frontend implementation. No API or UI code here—only Catholic content, data models, and copy.

---

## 1. Feature name and summary

**Interactive Daily Rosary** — A guided, bead-by-bead Rosary experience keyed to the day’s suggested set of mysteries (Joyful, Sorrowful, Glorious, Luminous). The user sees one mystery and one decade at a time, with meditation art, a short scripture quote, progress (Hail Marys per decade and decades per set), and the full text of the current prayer. Actions include advancing to the next bead and viewing extended meditation text. Prayers use approved English texts (USCCB/ICEL). Latin rite custom: weekday suggests which set to pray (e.g. Mon/Sat → Joyful).

---

## 2. Data model

Enough for the backend to implement APIs and seed data. All IDs are assumed to be stable string or integer identifiers.

### 2.1 MysterySet

| Field | Type | Required | Notes |
|-------|------|----------|--------|
| id | string | yes | e.g. `joyful`, `sorrowful`, `glorious`, `luminous` |
| name | string | yes | e.g. "The Joyful Mysteries" |
| nameSubtitle | string | no | Optional short subtitle for the set (e.g. for header) |
| weekdaySuggestions | string[] or enum | yes | Days when this set is suggested: see Liturgical rules |
| order | integer | yes | Display order (e.g. 1–4) |

**Relationships:** One MysterySet has many Mysteries (exactly 5).

### 2.2 Mystery

| Field | Type | Required | Notes |
|-------|------|----------|--------|
| id | string | yes | Stable id (e.g. `joyful-annunciation`) |
| mysterySetId | string | yes | FK to MysterySet |
| order | integer | yes | 1–5 within the set |
| name | string | yes | e.g. "The Annunciation" |
| scriptureRef | string | no | Short reference, e.g. "Lk 1:26-38" |
| scriptureQuote | string | no | Short quote for meditation card, e.g. "Behold, I am the servant of the Lord." (Lk 1:38) |
| fruitOfMystery | string | no | Traditional “fruit” (e.g. "Humility") for meditation text |
| meditationParagraph | string | no | Optional 1–2 sentence meditation for "View Meditation Text" |

**Relationships:** One Mystery has one Decade (1:1 in practice: one decade per mystery).

### 2.3 Decade

| Field | Type | Required | Notes |
|-------|------|----------|--------|
| id | string | yes | e.g. `joyful-decade-1` |
| mysteryId | string | yes | FK to Mystery; one decade per mystery |
| order | integer | yes | 1–5 within the set (matches mystery order) |

**Relationships:** Decade is tied to Mystery. Structure of prayers within a decade is fixed in rules (1 Our Father, 10 Hail Marys, 1 Glory Be, optional Fatima).

### 2.4 Prayer

| Field | Type | Required | Notes |
|-------|------|----------|--------|
| id | string | yes | e.g. `our_father`, `hail_mary`, `glory_be` |
| name | string | yes | Display name, e.g. "Our Father", "Hail Mary" |
| text | string | yes | Full prayer text (locale-specific if needed) |
| type | enum | yes | `opening` \| `decade` \| `closing` |
| locale | string | no | e.g. `en`; omit if single locale |
| order | integer | no | For ordering within opening/decade/closing sequence |

**Types:**
- **opening:** Sign of the Cross, Apostles' Creed, Our Father (intro), 3× Hail Mary, Glory Be (intro).
- **decade:** Our Father (once per decade), Hail Mary (×10 per decade), Glory Be (once per decade), optional Fatima.
- **closing:** Hail Holy Queen, dialogue (V/R), Concluding Prayer, optional Sign of the Cross.

### 2.5 Optional: RosarySession or Progress

If the app tracks progress (e.g. which bead the user is on), the backend may define a session or progress entity (e.g. `userId`, `mysterySetId`, `currentDecadeOrder`, `currentBeadIndex`, `completedAt`). Not required for the content spec; include only if the API needs to persist state.

### 2.6 Optional: MysteryImage / Art

If meditation images are stored in the backend:

| Field | Type | Required | Notes |
|-------|------|----------|--------|
| mysteryId | string | yes | FK to Mystery |
| imageUrl | string | yes | URL or path to image |
| altText | string | yes | Accessibility, e.g. "Classical painting of the Annunciation of Mary" |

Otherwise, the frontend can map `mysteryId` to a local asset or use a single placeholder.

---

## 3. Prayers — Full approved English text

Use these for seed data and display. Source: **USCCB** (United States Conference of Catholic Bishops) and common liturgical use. Where two forms exist (traditional “thee/thy” vs contemporary “you/your”), the **primary** form below is contemporary (USCCB style); note traditional variant only where the template or piety prefers it.

### 3.1 Opening prayers

**Sign of the Cross** (type: `opening`)  
*In the name of the Father, and of the Son, and of the Holy Spirit. Amen.*

**Apostles' Creed** (type: `opening`)  
*I believe in God, the Father almighty, Creator of heaven and earth, and in Jesus Christ, his only Son, our Lord, who was conceived by the Holy Spirit, born of the Virgin Mary, suffered under Pontius Pilate, was crucified, died and was buried; he descended into hell; on the third day he rose again from the dead; he ascended into heaven, and is seated at the right hand of God the Father almighty; from there he will come to judge the living and the dead. I believe in the Holy Spirit, the holy catholic Church, the communion of saints, the forgiveness of sins, the resurrection of the body, and life everlasting. Amen.*  
— USCCB

**Our Father** (type: `opening` for intro; also `decade` for each decade)  
*Our Father, who art in heaven, hallowed be thy name; thy kingdom come, thy will be done on earth as it is in heaven. Give us this day our daily bread, and forgive us our trespasses, as we forgive those who trespass against us; and lead us not into temptation, but deliver us from evil. Amen.*  
— USCCB (traditional form). Contemporary alternative: "you/your" instead of "thy/thee" where applicable.

**Hail Mary** (type: `opening` for intro 3 beads; `decade` for 10 per decade)  
*Hail Mary, full of grace, the Lord is with thee; blessed art thou among women, and blessed is the fruit of thy womb, Jesus. Holy Mary, Mother of God, pray for us sinners, now and at the hour of our death. Amen.*  
— Traditional (thee/thy). USCCB contemporary: "the Lord is with you"; "blessed are you among women"; "your womb."

**Glory Be** (type: `opening` after intro 3 Hail Marys; `decade` after each set of 10 Hail Marys)  
*Glory be to the Father, and to the Son, and to the Holy Spirit. As it was in the beginning, is now, and ever shall be, world without end. Amen.*

### 3.2 Decade prayers (repeated per decade)

- **Our Father** — once at the start of each decade (same text as above).
- **Hail Mary** — ten times per decade (same text as above).
- **Glory Be** — once at the end of each decade (same text as above).
- **Fatima Prayer** (optional; type: `decade`)  
  *O my Jesus, forgive us our sins, save us from the fires of hell; lead all souls to Heaven, especially those who have most need of thy mercy.*  
  — Requested by Our Lady at Fatima; often recited after each decade. App may make this optional (setting or inclusion in “closing” block).

### 3.3 Closing prayers

**Hail Holy Queen (Salve Regina)** (type: `closing`)  
*Hail, holy Queen, mother of mercy, our life, our sweetness, and our hope. To you we cry, poor banished children of Eve; to you we send up our sighs, mourning and weeping in this valley of tears. Turn, then, most gracious advocate, your eyes of mercy toward us; and after this, our exile, show unto us the blessed fruit of your womb, Jesus. O clement, O loving, O sweet Virgin Mary.*  
— USCCB

**Dialogue after Hail Holy Queen** (type: `closing`)  
*V. Pray for us, O holy Mother of God.*  
*R. That we may be made worthy of the promises of Christ.*

**Concluding Prayer (Rosary)** (type: `closing`)  
*Let us pray: O God, whose Only Begotten Son, by his life, Death, and Resurrection, has purchased for us the rewards of eternal life, grant, we beseech thee, that while meditating on these mysteries of the most holy Rosary of the Blessed Virgin Mary, we may imitate what they contain and obtain what they promise, through the same Christ our Lord. Amen.*  
— USCCB

**Sign of the Cross** (type: `closing`) — same as opening.

---

## 4. Mystery sets and mysteries

### 4.1 Joyful Mysteries

- **Set:** id `joyful`, name "The Joyful Mysteries", weekdaySuggestions: Monday, Saturday (and Sundays in Advent per custom).
- **Order:** 1–5.

| Order | Name | Scripture ref | Short quote (for card) |
|-------|------|----------------|------------------------|
| 1 | The Annunciation | Lk 1:26-38 | "Behold, I am the servant of the Lord." (Lk 1:38) |
| 2 | The Visitation | Lk 1:39-56 | "Most blessed are you among women, and blessed is the fruit of your womb." (Lk 1:42) |
| 3 | The Nativity | Lk 2:1-7 | "She gave birth to her firstborn son... and laid him in a manger." (Lk 2:7) |
| 4 | The Presentation in the Temple | Lk 2:22-24 | "Every male that opens the womb shall be consecrated to the Lord." (Lk 2:23) |
| 5 | The Finding in the Temple | Lk 2:41-52 | "Did you not know that I must be in my Father's house?" (Lk 2:49) |

**Fruits (optional for meditation):** Humility; Love of Neighbor; Poverty; Purity of Heart and Body; Devotion to Jesus.

### 4.2 Sorrowful Mysteries

- **Set:** id `sorrowful`, name "The Sorrowful Mysteries", weekdaySuggestions: Tuesday, Friday (and Sundays in Lent).

| Order | Name | Scripture ref | Short quote (for card) |
|-------|------|----------------|------------------------|
| 1 | The Agony in the Garden | Mt 26:36-46 | "Not as I will, but as you will." (Mt 26:39) |
| 2 | The Scourging at the Pillar | Mt 27:26; Jn 19:1 | "He had Jesus scourged." (Mt 27:26) |
| 3 | The Crowning with Thorns | Mt 27:27-31 | "Hail, King of the Jews!" (Mt 27:29) |
| 4 | The Carrying of the Cross | Jn 19:17; Lk 23:26-32 | "They pressed into service a passer-by, Simon of Cyrene, to carry his cross." (Mk 15:21) |
| 5 | The Crucifixion and Death | Jn 19:18-30; Lk 23:33-46 | "Father, into your hands I commend my spirit." (Lk 23:46) |

**Fruits:** Obedience to God's Will; Mortification; Courage; Patience; Sorrow for Our Sins.

### 4.3 Glorious Mysteries

- **Set:** id `glorious`, name "The Glorious Mysteries", weekdaySuggestions: Wednesday, Sunday (outside Advent and Lent).

| Order | Name | Scripture ref | Short quote (for card) |
|-------|------|----------------|------------------------|
| 1 | The Resurrection | Lk 24:1-12; Jn 20:1-18 | "He is not here, but he has been raised." (Lk 24:6) |
| 2 | The Ascension | Acts 1:6-11; Mk 16:19 | "He was taken up into heaven and took his seat at the right hand of God." (Mk 16:19) |
| 3 | The Descent of the Holy Spirit | Acts 2:1-4 | "They were all filled with the holy Spirit." (Acts 2:4) |
| 4 | The Assumption of Mary | (Tradition; cf. Lk 1:48-49; Rev 12) | "From now on will all ages call me blessed." (Lk 1:48) |
| 5 | The Coronation of Mary | Rev 12:1 | "A woman clothed with the sun, with the moon under her feet." (Rev 12:1) |

**Fruits:** Faith; Hope; Wisdom; Devotion to Mary; Grace of a Happy Death.

### 4.4 Luminous Mysteries

- **Set:** id `luminous`, name "The Luminous Mysteries", weekdaySuggestions: Thursday. (Added by St. John Paul II, 2002.)

| Order | Name | Scripture ref | Short quote (for card) |
|-------|------|----------------|------------------------|
| 1 | The Baptism of Christ in the Jordan | Mt 3:13-17; Mk 1:9-11 | "This is my beloved Son, with whom I am well pleased." (Mt 3:17) |
| 2 | The Wedding Feast at Cana | Jn 2:1-12 | "Do whatever he tells you." (Jn 2:5) |
| 3 | The Proclamation of the Kingdom of God | Mk 1:14-15 | "The kingdom of God is at hand. Repent, and believe in the gospel." (Mk 1:15) |
| 4 | The Transfiguration | Mt 17:1-8; Lk 9:28-36 | "His face shone like the sun and his clothes became white as light." (Mt 17:2) |
| 5 | The Institution of the Eucharist | Mt 26:26-29; 1 Cor 11:23-26 | "Take and eat; this is my body." (Mt 26:26) |

**Fruits:** Openness to the Holy Spirit; To Jesus through Mary; Conversion; Desire for Holiness; Adoration.

---

## 5. Liturgical / devotional rules

- **Weekday suggestion (Latin rite custom):**
  - **Monday & Saturday:** Joyful (Sundays in Advent often Joyful).
  - **Tuesday & Friday:** Sorrowful (Sundays in Lent often Sorrowful).
  - **Wednesday & Sunday (outside Advent/Lent):** Glorious.
  - **Thursday:** Luminous.
- **Structure per decade:** 1 Our Father → 10 Hail Marys → 1 Glory Be. Optional: Fatima Prayer after each Glory Be.
- **Order within a set:** Five mysteries in fixed order; each mystery has one decade. Full Rosary = opening (cross, creed, 1 Our Father, 3 Hail Marys, 1 Glory Be) + 5 decades (each: 1 Our Father, 10 Hail Marys, 1 Glory Be [, Fatima]) + closing (Hail Holy Queen, V/R, Concluding Prayer, Sign of the Cross).
- **Locale:** This spec is for the Latin Church custom (four sets, weekday assignment as above). Other rites may differ; app may allow user to choose set regardless of day.
- **Optional parts:** Fatima prayer; extended meditation text; opening/closing Sign of the Cross. Backend can expose prayers with an `optional` flag if the app offers toggles.

---

## 6. API-oriented summary (optional — app can be fully in-app)

**URCA decision:** The Rosary can be **fully in-app**: weekday logic and all content (mystery sets, mysteries, prayers) live in the mobile app; no Rosary API is required. See `mobile/src/data/rosaryData.js` and `getRosaryForToday(date)`.

If a backend were used, it could expose at least the following in plain language (no code here):

1. **List mystery sets**  
   Returns all four sets (id, name, nameSubtitle, weekdaySuggestions, order). Used for picker or “today’s set.”

2. **Get “rosary for today”**  
   Input: date (or weekday). Output: suggested MysterySet for that day (and optionally the full set with mysteries/decades). Optional: adjust by liturgical season (Advent/Lent) for Sunday.

3. **Get one mystery set with mysteries and decades**  
   Input: mysterySetId. Output: MysterySet plus ordered list of Mysteries, each with its Decade; each Mystery includes name, scriptureRef, scriptureQuote, optional fruitOfMystery and meditationParagraph. Enough for the app to render the full flow (e.g. "The First Decade" = first mystery’s decade).

4. **Get all prayers**  
   Returns all Prayer records (id, name, text, type, order). Frontend maps current “bead” or step to the correct prayer.

5. **Get single prayer by id**  
   Optional; useful if the app loads prayer text on demand.

6. **Optional: Mystery images**  
   If images are stored server-side: endpoint(s) to get image URL (and altText) per mysteryId.

**Response shape (plain language):**
- MysterySet: id, name, nameSubtitle, weekdaySuggestions, order.
- Mystery: id, mysterySetId, order, name, scriptureRef, scriptureQuote, fruitOfMystery, meditationParagraph.
- Decade: id, mysteryId, order.
- Prayer: id, name, text, type, order.
- “Rosary for today”: suggested MysterySet (or full set + mysteries + decades) for the given date/weekday.

---

## 7. Copy and labels

Every UI string from the template and any additional labels needed for implementation.

### 7.1 Header and navigation

| Key / context | Copy |
|---------------|------|
| Mystery set title (header) | "The Joyful Mysteries" (or Sorrowful, Glorious, Luminous) |
| Decade label (header subtitle) | "The First Decade", "The Second Decade", "The Third Decade", "The Fourth Decade", "The Fifth Decade" |
| Close button | (icon only: close) — no text required; aria-label: "Close" |
| Volume button | (icon only: volume_up) — aria-label: "Volume" or "Toggle audio" |

### 7.2 Main content (meditation card)

| Key / context | Copy |
|---------------|------|
| Mystery name (on image) | e.g. "The Annunciation" (from Mystery.name) |
| Scripture quote (on image) | e.g. "Behold, I am the servant of the Lord." (from Mystery.scriptureQuote) |
| Image alt text | e.g. "Classical painting of the Annunciation of Mary" (from asset or MysteryImage.altText) |

### 7.3 Bead / progress

| Key / context | Copy |
|---------------|------|
| Bead count (Hail Marys) | "1/10", "2/10", … "10/10" (numeric; label below) |
| Label for Hail Mary count | "Hail Marys" |
| Decade count | "1/5", "2/5", … "5/5" (numeric; label below) |
| Label for decade count | "Decades" |

### 7.4 Bottom panel — step indicators

| Key / context | Copy |
|---------------|------|
| Step bars | Visual only (e.g. 3 segments: filled = current step). No mandatory text; optional aria "Step 1 of 3" or "Opening prayers", "Decade prayers", "Closing prayers". |

### 7.5 Bottom panel — current prayer

| Key / context | Copy |
|---------------|------|
| Current prayer title | "Hail Mary", "Our Father", "Glory Be", "Apostles' Creed", "Hail Holy Queen", "Sign of the Cross", "Fatima Prayer", "Concluding Prayer", etc. (from Prayer.name) |
| Prayer body | Full text from Prayer.text (scrollable area). |

### 7.6 Actions

| Key / context | Copy |
|---------------|------|
| Primary action (advance) | "Next Bead" |
| Secondary action (meditation) | "View Meditation Text" |
| Back / previous bead | (icon: chevron_left) — aria-label: "Previous bead" or "Back" |

### 7.7 Optional / extended

| Key / context | Copy |
|---------------|------|
| Screen title (document / nav) | "Interactive Daily Rosary" or "Daily Rosary" |
| Start or resume | "Start Rosary", "Continue", "Begin" (if entry screen) |
| Completion | "You have completed the Rosary." or "Rosary complete." |
| Meditation modal/sheet title | "Meditation: The Annunciation" (Mystery.name) |
| Fruit of the mystery label | "Fruit of the mystery: Humility" (optional) |

### 7.8 Prayer names (for display and steps)

- "Sign of the Cross"
- "Apostles' Creed"
- "Our Father"
- "Hail Mary"
- "Glory Be"
- "Hail Holy Queen"
- "Fatima Prayer" (or "O My Jesus")
- "Concluding Prayer" (or "Prayer after the Rosary")

---

## Summary

This spec gives:

- **Data model:** MysterySet, Mystery, Decade, Prayer (and optional MysteryImage / progress).
- **Prayers:** Full English texts for opening, decade, and closing prayers, with type and source.
- **Four mystery sets:** Joyful, Sorrowful, Glorious, Luminous, each with five mysteries, scripture ref, short quote, and optional fruit.
- **Rules:** Weekday suggestion, order of prayers per decade, optional Fatima and Signs of the Cross.
- **API summary:** List sets, “rosary for today,” get set with mysteries/decades, get prayers (and optional images).
- **Copy and labels:** All UI strings from the template plus any needed for implementation.

Backend-dev and frontend-dev can implement the feature from this document without adding new Catholic content; only technical implementation remains.
