# 🎴 Anime-Card-Api-ShoobGG

<div align="center">

![Node.js](https://img.shields.io/badge/Node.js-v18+-68a063?style=for-the-badge&logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express.js-5.x-000000?style=for-the-badge&logo=express&logoColor=white)
![Author](https://img.shields.io/badge/Author-Romeo%20Calyx-blueviolet?style=for-the-badge)
![License](https://img.shields.io/badge/License-MIT-yellow?style=for-the-badge)

**A high-performance Anime Card API and metadata scraper built for Shoob.gg anime cards with an indexed database of 35,000+ cards, instant search, smart animated card image proxying, and a live web playground.**

[Features](#-features) • [Installation](#-installation) • [API Documentation](#-api-documentation) • [Web Interface](#-web-interface) • [Author](#-author)

</div>

---

## ✨ Features

- ⚡ **Extensive Master Database**: Pre-indexed catalog of **35,000+** anime cards for lightning-fast lookups without rate limits.
- 🔍 **Powerful Search & Filtering**: Search cards instantly by card title, character name, anime series, and tier (e.g., `TIER 1` to `TIER 6`, `TIER S`).
- 🎲 **Random Card Fetcher**: Effortlessly pull random cards for Discord card bots, games, and showcases.
- 🖼️ **Intelligent Image Proxying**:
  - Automatically handles CDN redirects and CORS restrictions.
  - Detects animated tiers (`Tier S` & `Tier 6`) and converts animated WebP to GIF on-the-fly for maximum bot/client compatibility.
  - Supports configurable output sizing (`original` / `400`).
- 🕸️ **Live Shoob Scraper**: On-demand web scraping for any `https://shoob.gg/cards/info/{id}` card URL with Cheerio fallback.
- 🎨 **Built-in Web Dashboard**: Includes `index.html` for visually browsing cards, testing endpoints, and previewing image assets directly in your browser.

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (version 18 or higher recommended)
- [npm](https://www.npmjs.com/)

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/RomeoCalyx/Anime-Card-Api-ShoobGG.git
   cd Anime-Card-Api-ShoobGG
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the server:**
   ```bash
   npm start
   ```

The server will be running at:
```
http://localhost:3000
```

---

## 📖 API Documentation

### 1. Search Cards
Search through the 35k+ card database by keyword, character, anime name, or tier.

- **Endpoint:** `GET /api/search`
- **Query Parameters:**
  | Parameter | Type | Required | Description | Example |
  | :--- | :--- | :--- | :--- | :--- |
  | `q` | string | Optional | Search keyword (matches name, character, or series) | `Goku` |
  | `tier` | string | Optional | Filter by card tier | `TIER S`, `TIER 6` |
  | `page` | number | Optional | Page number (default: `1`) | `1` |
  | `limit` | number | Optional | Items per page (default: `20`) | `20` |

- **Example Request:**
  ```http
  GET /api/search?q=Naruto&tier=TIER%206&page=1&limit=10
  ```

- **Example Response:**
  ```json
  {
    "success": true,
    "total": 45,
    "page": 1,
    "limit": 10,
    "results": [
      {
        "id": "60d0fe4f5311236168a109ca",
        "name": "Naruto Uzumaki",
        "character": "Naruto Uzumaki",
        "series": "Naruto Shippuden",
        "tier": "TIER 6",
        "raw_image": "https://api.shoob.gg/site/api/cardr/60d0fe4f5311236168a109ca?size=400",
        "proxy_image": "http://localhost:3000/api/image?id=60d0fe4f5311236168a109ca&animated=true",
        "image_png": "http://localhost:3000/api/image?id=60d0fe4f5311236168a109ca&animated=false"
      }
    ]
  }
  ```

---

### 2. Get Card Details (By ID or Random)
Retrieve specific card details by ID, or grab a random card.

- **Endpoint:** `GET /api/card`
- **Query Parameters:**
  | Parameter | Type | Required | Description | Example |
  | :--- | :--- | :--- | :--- | :--- |
  | `id` | string | Conditional | Card MongoDB ObjectID or Card ID | `60d0fe4f5311236168a109ca` |
  | `random` | boolean | Conditional | Set to `true` to fetch a random card | `true` |

- **Example Request:**
  ```http
  GET /api/card?random=true
  ```

- **Example Response:**
  ```json
  {
    "id": "60d0fe4f5311236168a109ca",
    "name": "Rem",
    "tier": "TIER S",
    "series": "Re:Zero",
    "maker": "Official",
    "image": "https://api.shoob.gg/site/api/cardr/60d0fe4f5311236168a109ca?size=400",
    "raw_image": "https://api.shoob.gg/site/api/cardr/60d0fe4f5311236168a109ca?size=400",
    "image_png": "http://localhost:3000/api/image?id=60d0fe4f5311236168a109ca&animated=false",
    "is_animated": true,
    "source_url": "https://api.shoob.gg/site/api/cardr/60d0fe4f5311236168a109ca"
  }
  ```

---

### 3. Proxy Card Images
Proxy card images through the server with automated format resolution.

- **Endpoint:** `GET /api/image`
- **Query Parameters:**
  | Parameter | Type | Required | Description | Example |
  | :--- | :--- | :--- | :--- | :--- |
  | `id` | string | Required | Target card ID | `60d0fe4f5311236168a109ca` |
  | `animated` | boolean | Optional | Convert animated WebP to GIF (default: `false`) | `true` |
  | `size` | string | Optional | Resolution (`original` or `400`) | `original` |

---

### 4. Live Scrape by Shoob URL
Extract real-time card data directly from any Shoob.gg page.

- **Endpoint:** `GET /api/scrape-card`
- **Query Parameters:**
  | Parameter | Type | Required | Description | Example |
  | :--- | :--- | :--- | :--- | :--- |
  | `url` | string | Required | Full URL to Shoob card page | `https://shoob.gg/cards/info/60d0fe4f5311236168a109ca` |

---

## 🖥️ Web Interface

This project comes with a built-in, responsive web application served at `/` (root route):
- Live card search with instant thumbnail previews.
- Tier filter buttons.
- Random card spinner.
- Interactive modal showing card details, raw image link, and proxy endpoints.

Simply open `http://localhost:3000/` in your browser once the server is running.

---

## 📂 Project Structure

```text
Anime-Card-Api-ShoobGG/
├── api/
│   ├── card.js            # Card retrieval logic (by ID / Random)
│   ├── image.js           # Image proxying & WebP-to-GIF converter
│   ├── scrape-card.js     # Live Shoob scraper with Cheerio fallback
│   └── search.js          # Search & pagination engine
├── index.html             # Responsive Web Dashboard UI
├── index.js               # Express server entry point
├── master_database.json   # 35k+ pre-indexed cards database
├── all_35k_ids.json       # Index of card IDs
├── master_scraper.js      # Puppeteer automated batch scraper
├── package.json           # Project manifest and scripts
└── README.md              # Documentation
```

---

## 👨‍💻 Author

**Romeo Calyx**
- GitHub: [@RomeoCalyx](https://github.com/RomeoCalyx)

---

## 📜 License

This project is licensed under the [MIT License](LICENSE).