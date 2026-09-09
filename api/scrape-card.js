import fs from 'fs';
import path from 'path';
import axios from 'axios';
import * as cheerio from 'cheerio';

export default async function handler(req, res) {
  const { url } = req.query;

  if (!url) {
    return res.status(400).json({ error: 'URL is required' });
  }

  const idMatch = url.match(/shoob\.gg\/cards\/info\/([a-f0-9]+)/i);
  const cardId = idMatch ? idMatch[1] : null;

  if (!cardId) {
    return res.status(400).json({ error: 'Invalid Shoob card URL. Expected format: https://shoob.gg/cards/info/{id}' });
  }

  const proto = req.headers['x-forwarded-proto'] || 'https';
  const host = req.headers.host;

  try {
    const dbPath = path.join(process.cwd(), 'master_database.json');
    const allCards = JSON.parse(fs.readFileSync(dbPath, 'utf8'));
    const card = allCards.find(c => c.id === cardId);

    if (card) {
      const isAnimated = card.tier === 'TIER S' || card.tier === 'TIER 6';
      return res.status(200).json({
        ...card,
        url,
        raw_image: `https://api.shoob.gg/site/api/cardr/${cardId}?size=400`,
        proxy_image: `${proto}://${host}/api/image?id=${cardId}&animated=${isAnimated}`,
        image_png: `${proto}://${host}/api/image?id=${cardId}&animated=false`
      });
    }
  } catch {
    // DB read failed, fall through to scraping
  }

  try {
    const { data: html } = await axios.get(url, {
      timeout: 15000,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
        'Referer': 'https://shoob.gg/'
      }
    });

    const $ = cheerio.load(html);
    const data1 = $('.cardData').first();
    if (!data1.length) {
      return res.status(404).json({ error: 'Card data not found on page' });
    }

    let media = data1.find('video');
    let src = null;
    let title = null;

    if (media.length) {
      src = media.attr('src') || media.find('source').attr('src');
      title = media.attr('title') || media.attr('alt');
    } else {
      media = data1.find('img');
      src = media.attr('src') || media.attr('data-src');
      title = media.attr('title') || media.attr('alt');
    }

    if (!src) {
      return res.status(404).json({ error: 'Card media URL not found' });
    }

    const pathParts = src.split('/');
    const tier = pathParts[5] || 'Unknown';
    const scrapedId = pathParts[6]?.split('.')[0] || 'Unknown';
    let description = $('head meta[name="description"]').attr('content') || '';
    description = description ? description.split('Creators:')[0].trim() : 'No description available';

    const proxyImage = scrapedId !== 'Unknown'
      ? `${proto}://${host}/api/image?id=${encodeURIComponent(scrapedId)}&animated=true&size=original`
      : null;

    return res.status(200).json({
      name: title || 'Unknown',
      image: src,
      description,
      tier,
      url,
      id: scrapedId,
      proxy_image: proxyImage
    });
  } catch (error) {
    return res.status(500).json({ error: `Failed to fetch card data: ${error.message}` });
  }
}
