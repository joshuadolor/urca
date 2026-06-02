# Catholic Q&A & Apologetics – Data and Content Spec

**Feature:** FAQ module (Catholic Q&A & Apologetics)  
**Template:** `template/catholic_q&a_&_apologetics_1/code.html`  
**Purpose:** Backend holds static seed data and exposes an API; frontend consumes it. No database required initially.

---

## 1. Feature Name and Summary

**Feature name:** Catholic Q&A (or Apologetics)

**Summary:** A Learn-section module that presents topics and expandable Q&A cards for apologetics and catechesis. Users can browse by topic, search, expand questions to read answers, and use optional Scripture and Catechism references. Each answer may include a reference block (Scripture and/or CCC) with “Copy Reference” and “Share Answer” actions. The screen includes a CTA to “Deepen Your Study” / “Ask a Question.” Content aligns with the Catechism of the Catholic Church and official teaching; labels may be “Catholic Q&A” or “Apologetics” as in the template.

---

## 2. Data Model

### Topic

| Field   | Type     | Description |
|--------|----------|-------------|
| `id`   | string   | Unique identifier (e.g. UUID or slug-based). |
| `name` | string   | Display name (e.g. "The Eucharist", "Mary & Saints"). |
| `slug` | string   | URL-safe identifier (e.g. `the-eucharist`, `mary-saints`). |
| `order`| number   | Sort order for display (lower = earlier). |

### Question

| Field          | Type     | Description |
|----------------|----------|-------------|
| `id`           | string   | Unique identifier. |
| `topicId`      | string   | References `Topic.id`. |
| `question`     | string   | Question text (plain). |
| `answer`       | string   | Answer body; plain text or short Markdown (paragraphs, emphasis). |
| `order`        | number   | Sort order within topic (lower = earlier). |
| `slug`         | string   | URL-safe identifier for deep link or “get one” API. |
| `scriptureRef` | string?  | Optional. Single reference (e.g. "Hebrews 12:1") or comma-separated (e.g. "Matthew 16:18–19; John 21:15–17"). |
| `scriptureQuote`| string? | Optional. Short quote from Scripture to show in the reference block (e.g. excerpt from the verse). |
| `catechismRef` | string?  | Optional. CCC reference (e.g. "CCC 1374", "CCC 1376, 1380"). |
| `catechismQuote`| string? | Optional. Short quote from the Catechism for the reference block. |

**Note:** Either or both of Scripture and Catechism reference blocks can be present per answer. The API response shape should allow `scriptureRef` + `scriptureQuote` and/or `catechismRef` + `catechismQuote` so the frontend can render “Scripture Reference” and/or “Catechism Reference” blocks and “Copy Reference” / “Share Answer” using that data.

### Optional: CatechismRef as separate entity

If the backend prefers a normalized model, a **CatechismRef** (or **AnswerReference**) entity can hold:

- `questionId`, `type` ("scripture" | "catechism"), `reference` (e.g. "CCC 1374" or "Hebrews 12:1"), `quote` (optional).

For the initial static seed, embedding `scriptureRef`, `scriptureQuote`, `catechismRef`, and `catechismQuote` on **Question** is sufficient and keeps the API response simple (one question object with all reference data).

---

## 3. Topics (Static Seed)

At least these four topics. Backend may add more later.

| id       | name           | slug          | order |
|----------|----------------|---------------|-------|
| `topic-1`| All Topics     | all           | 0     |
| `topic-2`| The Eucharist  | the-eucharist | 1     |
| `topic-3`| Mary & Saints   | mary-saints   | 2     |
| `topic-4`| The Papacy     | the-papacy    | 3     |
| `topic-5`| Sacraments     | sacraments    | 4     |

**Note:** “All Topics” is a virtual/filter topic (slug `all`) used for “show everything” in the UI; the list of questions may be unfiltered when this chip is selected. Other topics correspond to `Topic` records with distinct `topicId` for filtering.

---

## 4. Sample Q&As (Static Seed)

Below are 6 questions with full answers, optional Scripture and CCC references, and topic assignments. Text is suitable for in-app display and aligns with the Catechism and official teaching.

---

### Q1. Why do Catholics pray to Saints?  
**topicId:** `topic-3` (Mary & Saints)

**Answer:**  
We ask the Saints to intercede for us, just as we ask friends on earth to pray for us. They are alive in Christ and part of the “cloud of witnesses” (Hebrews 12:1). The Church does not worship Saints; we honor them and ask their prayers, while worship (latria) is due to God alone. The communion of saints means we remain in fellowship with the faithful in heaven, who can pray for us before the throne of God.

**scriptureRef:** Hebrews 12:1  
**scriptureQuote:** “Therefore, since we are surrounded by so great a cloud of witnesses, let us rid ourselves of every burden and sin that clings to us and persevere in running the race that lies before us.” — Hebrews 12:1  
**catechismRef:** CCC 956, 2677  
**catechismQuote:** (Optional) “Being more closely united to Christ, those who dwell in heaven fix the whole Church more firmly in holiness… they do not cease to intercede with the Father for us.” — CCC 956

---

### Q2. Is the Eucharist truly Jesus?  
**topicId:** `topic-2` (The Eucharist)

**Answer:**  
Yes. The Catholic Church teaches that in the Eucharist the bread and wine become the Body and Blood of Christ—his Real Presence—while the appearances of bread and wine remain. This is called transubstantiation. Christ is present whole and entire in each species and in each part of each species. We receive the same Jesus who was born of Mary, died on the Cross, and rose from the dead.

**scriptureRef:** John 6:53–56; Matthew 26:26–28  
**scriptureQuote:** “Amen, amen, I say to you, unless you eat the flesh of the Son of Man and drink his blood, you do not have life within you. Whoever eats my flesh and drinks my blood has eternal life.” — John 6:53–54  
**catechismRef:** CCC 1374, 1376  
**catechismQuote:** “In the most blessed sacrament of the Eucharist ‘the body and blood, together with the soul and divinity, of our Lord Jesus Christ and, therefore, the whole Christ is truly, really, and substantially contained.’” — CCC 1374

---

### Q3. Is the Papacy in the Bible?  
**topicId:** `topic-4` (The Papacy)

**Answer:**  
Yes. Jesus gave Simon the new name “Peter” (Rock) and said, “You are Peter, and upon this rock I will build my church” (Matthew 16:18). He gave Peter the keys of the kingdom and the power to bind and loose. After the Resurrection, Jesus charged Peter to “feed my lambs” and “tend my sheep” (John 21:15–17). The bishops of Rome succeed Peter as the visible head of the Church on earth; this ministry of unity and teaching is rooted in Scripture and apostolic tradition.

**scriptureRef:** Matthew 16:18–19; John 21:15–17  
**scriptureQuote:** “And so I say to you, you are Peter, and upon this rock I will build my church, and the gates of the netherworld shall not prevail against it. I will give you the keys to the kingdom of heaven.” — Matthew 16:18–19  
**catechismRef:** CCC 881–882  
**catechismQuote:** “The Pope, Bishop of Rome and Peter’s successor, ‘is the perpetual and visible source and foundation of the unity both of the bishops and of the whole company of the faithful.’” — CCC 882

---

### Q4. Why confess to a priest?  
**topicId:** `topic-5` (Sacraments)

**Answer:**  
Jesus gave his apostles the power to forgive sins in his name: “Whose sins you forgive are forgiven them” (John 20:23). The Sacrament of Penance and Reconciliation continues that mission. The priest acts *in persona Christi*—in the person of Christ—so that we hear Christ’s mercy and receive sacramental absolution. Confessing to a priest also helps us name our sins clearly and receive pastoral guidance, and it expresses the ecclesial dimension of sin and forgiveness.

**scriptureRef:** John 20:22–23; Matthew 18:18  
**scriptureQuote:** “Receive the holy Spirit. Whose sins you forgive are forgiven them, and whose sins you retain are retained.” — John 20:22–23  
**catechismRef:** CCC 1461, 1448  
**catechismQuote:** “Indeed, the sacrament of Reconciliation with God brings about a true ‘spiritual resurrection.’” — CCC 1465 (or 1448 for the minister’s role)

---

### Q5. Why does the Church honor Mary so highly?  
**topicId:** `topic-3` (Mary & Saints)

**Answer:**  
Mary is honored because she is the Mother of God (Theotokos), full of grace, and the perfect model of faith and obedience. She said “yes” to God at the Annunciation and shared in her Son’s mission from the Cross. The Church does not worship Mary; we give her hyperdulia—a special veneration above other saints—and ask her intercession. Honoring Mary always points us to Christ and to the dignity of every human life.

**scriptureRef:** Luke 1:28, 38; John 19:26–27  
**scriptureQuote:** “Hail, favored one! The Lord is with you.” — Luke 1:28; “Behold, I am the handmaid of the Lord. May it be done to me according to your word.” — Luke 1:38  
**catechismRef:** CCC 967, 971  
**catechismQuote:** “Taken up to heaven she did not lay aside this saving office but by her manifold intercession continues to bring us the gifts of eternal salvation.” — CCC 969

---

### Q6. Why do we need the Church? Can’t I follow Jesus on my own?  
**topicId:** `topic-4` (The Papacy) — or could be a fifth topic “The Church” if added later.

**Answer:**  
Jesus founded the Church on the apostles, with Peter as head, and sent the Church to baptize and teach all nations (Matthew 28:19–20). He promised to be with the Church until the end of the age. The Church is the Body of Christ and the “pillar and bulwark of the truth” (1 Timothy 3:15). We need the community, the sacraments, and the teaching authority (Magisterium) to live the Faith fully and to know what Christ taught. Following Jesus “on our own” apart from the Church he founded risks error and loses the grace of the sacraments.

**scriptureRef:** Matthew 16:18; 28:19–20; 1 Timothy 3:15  
**scriptureQuote:** “And so I say to you, you are Peter, and upon this rock I will build my church.” — Matthew 16:18; “The church of the living God, the pillar and foundation of truth.” — 1 Timothy 3:15  
**catechismRef:** CCC 846–848, 869  
**catechismQuote:** “The Church is the place where humanity must rediscover its unity and salvation.” — CCC 845

---

### Seed data summary (for backend)

| Question (short)              | topicId  | order | slug (suggestion)           |
|------------------------------|----------|-------|-----------------------------|
| Why do Catholics pray to Saints? | topic-3 | 1     | why-pray-to-saints          |
| Is the Eucharist truly Jesus?   | topic-2 | 1     | eucharist-truly-jesus       |
| Is the Papacy in the Bible?     | topic-4 | 1     | papacy-in-the-bible         |
| Why confess to a priest?        | topic-5 | 1     | why-confess-to-priest       |
| Why does the Church honor Mary so highly? | topic-3 | 2 | honor-mary                  |
| Why do we need the Church?      | topic-4 | 2     | why-need-the-church         |

Use the full answer text, scriptureRef, scriptureQuote, catechismRef, and catechismQuote from the sections above for each.

---

## 5. API-Oriented Summary

**No code.** Plain-language description of what the API should provide and the shape of responses.

### Endpoints (or equivalent)

1. **List topics**  
   Returns all topics (e.g. All Topics, The Eucharist, Mary & Saints, The Papacy, Sacraments) with `id`, `name`, `slug`, `order`. Used for the topic chips.

2. **List questions**  
   Returns a list of questions. Optional filter: by `topicId` or `topicSlug` (when user selects a topic other than “All Topics”). Each item includes: `id`, `topicId`, `question`, `answer`, `order`, `slug`, and optionally `scriptureRef`, `scriptureQuote`, `catechismRef`, `catechismQuote`. Order by `order` then by `id` or `slug`.

3. **Get one question**  
   Returns a single question by `id` or `slug`. Same fields as a list item, including full `answer` and all reference fields. Used for deep link or detail view.

### Response shape (conceptual)

- **Topics:** Array of objects with `id`, `name`, `slug`, `order`.
- **Questions (list):** Array of objects with `id`, `topicId`, `question`, `answer`, `order`, `slug`, and optional `scriptureRef`, `scriptureQuote`, `catechismRef`, `catechismQuote`.
- **Question (single):** Same as one element of the questions array.
- Refs are optional; omit or null when not present for that answer.

### Search

- The template includes a search box (“Search apologetics…”). Backend may support an optional `q` or `search` parameter on the list-questions endpoint that filters by `question` and/or `answer` text. For static seed, client-side filter is acceptable; if the backend supports search, document the parameter and behavior.

---

## 6. Copy and Labels

All UI strings from the template and feature, for consistency with the design.

### Header / navigation

- **Back (breadcrumb):** “Learn”
- **Screen title:** “Catholic Q&A”
- **Share:** Button with share icon (no label in template; use “Share” for accessibility if needed)

### Search and topics

- **Search placeholder:** “Search apologetics…”
- **Topic chips:**  
  - “All Topics” (default selected)  
  - “The Eucharist”  
  - “Mary & Saints”  
  - “The Papacy”  
  (Add “Sacraments” if using the fifth topic in the seed.)

### Section headings

- **Section title:** “Common Questions”
- **Section subtitle:** “Defending the Catholic Faith with Scripture”

### Q&A cards

- **Expand/collapse:** Use icons (e.g. expand_more / expand_less); no label required.
- **Reference block – Scripture:** “Scripture Reference” (uppercase/tracking style as in template).
- **Reference block – Catechism:** “Catechism Reference” (if both types are shown; template shows only Scripture in the example).
- **Buttons:** “Copy Reference”, “Share Answer”

### Bottom CTA

- **CTA title:** “Deepen Your Study”
- **CTA description:** “Submit a question to our apologetics team or explore our recommended reading list.”
- **CTA button:** “Ask a Question”

### Optional / alternate labels

- “Apologetics” may be used in nav or section context instead of or with “Catholic Q&A” where the template allows.
- “Catholic Q&A” is the primary screen title per the template.

---

## 7. Business / Liturgical Rules

- **Content:** All answers must align with the Catechism of the Catholic Church and the Magisterium. Prefer citing CCC or Church documents where applicable.
- **References:** Scripture references should use a standard book/chapter/verse format (e.g. “Hebrews 12:1”, “Matthew 16:18–19”). CCC references: “CCC” followed by paragraph number(s).
- **Locale:** This spec is for the Latin Church and English-language content; other rites or languages would need separate content or localization.
- **Static first:** Backend serves static seed data; no database required initially. API response shape should remain stable if later migrated to a DB.

---

## 8. Edge Cases and Notes

- **“All Topics”:** When selected, list questions without filtering by topic, or treat as “no topic filter.” The topic with slug `all` can be a sentinel; the backend may or may not store it as a real topic row.
- **Missing refs:** Some questions may have only Scripture, only CCC, or neither. Frontend should render only the reference blocks that exist (scriptureRef/scriptureQuote and/or catechismRef/catechismQuote).
- **Ordering:** Topics and questions are ordered by `order`; ties can be broken by `id` or `slug` for stability.
- **Deep link:** If the app supports opening a single question (e.g. by slug), the “get one question” response must include full answer and refs.

---

*End of spec. Backend implements seed data and API from this document; frontend consumes the API and follows the template `catholic_q&a_&_apologetics_1/code.html` for layout and copy.*
