# Bible text in URCA

## Why was the Bible reader empty?

The app was built to use **NRSV-CE** (New Revised Standard Version, Catholic Edition). That translation is **copyrighted** (National Council of Churches / publishers). To avoid distributing text without a license, the backend only shipped placeholders and one sample verse.

**You do not need to buy a license** to have a full Bible in the app. Many translations are **public domain**.

## Free (no license) options now used

- **World English Bible (WEB)** – Public domain. Used when you open a chapter: the backend fetches from [bible-api.com](https://bible-api.com) (WEB) and serves it. No API key, no license, no cost.
- **Deuterocanonical books** (Tobit, Judith, 1–2 Maccabees, Wisdom, Sirach, Baruch) are not in WEB/KJV; those chapters still show a short “content not available” message until we add a Catholic public-domain source (e.g. Douay-Rheims).

## Other free translations

- **KJV** (1611) – Public domain.
- **Douay-Rheims** – Public domain (Catholic).
- **WEB** – Public domain (used here).

## If you want NRSV-CE later

To use the full NRSV-CE text you would need a license from the rightsholders (e.g. NCC or their partners). The app structure (books, chapters, verse format) already supports it; you would replace the WEB fallback with licensed NRSV-CE data.
