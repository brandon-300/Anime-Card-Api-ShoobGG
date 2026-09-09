import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';

import imageHandler from './api/image.js';
import searchHandler from './api/search.js';
import cardHandler from './api/card.js';
import scrapeHandler from './api/scrape-card.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(express.static(__dirname));

// API Endpoints
app.get('/api/image', async (req, res) => {
    try {
        await imageHandler(req, res);
    } catch (e) {
        if (!res.headersSent) res.status(500).json({ error: e.message });
    }
});

app.get('/api/search', async (req, res) => {
    try {
        await searchHandler(req, res);
    } catch (e) {
        if (!res.headersSent) res.status(500).json({ error: e.message });
    }
});

app.get('/api/card', async (req, res) => {
    try {
        await cardHandler(req, res);
    } catch (e) {
        if (!res.headersSent) res.status(500).json({ error: e.message });
    }
});

app.get('/api/scrape-card', async (req, res) => {
    try {
        await scrapeHandler(req, res);
    } catch (e) {
        if (!res.headersSent) res.status(500).json({ error: e.message });
    }
});

app.use((req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
    console.log(`\n🚀 Express Server running at http://localhost:${PORT}`);
    console.log(`\n📌 Endpoints Available:`);
    console.log(`  - /api/search?q=<query>         → Search for cards
  - /api/search?tier=<tier>       → Filter by tier (e.g. TIER 5)`);
    console.log(`  - /api/card?id=<id>             → Target specific card by ID`);
    console.log(`  - /api/card?random=true         → Get random card`);
    console.log(`  - /api/scrape-card?url=<url>    → Scrape card from Shoob URL`);
    console.log(`  - /api/image?id=<id>            → Proxy card image`);
});
