// pages/api/search.js
import fs from 'fs';
import path from 'path';

export default function handler(req, res) {
    const { q, tier, page = 1, limit = 20 } = req.query;
    
    try {
        const dbPath = path.join(process.cwd(), 'master_database.json');
        const allCards = JSON.parse(fs.readFileSync(dbPath, 'utf8'));
        
        const searchLower = q?.toLowerCase() || '';
        let results = allCards.filter(card => 
            card.name?.toLowerCase().includes(searchLower) ||
            card.character?.toLowerCase().includes(searchLower) ||
            card.series?.toLowerCase().includes(searchLower) ||
            card.tier?.toLowerCase().includes(searchLower)
        );
        
        if (tier) {
            const tierLower = tier.toLowerCase();
            results = results.filter(card => card.tier?.toLowerCase().includes(tierLower));
        }
        
        const start = (page - 1) * limit;
        const paginated = results.slice(start, start + limit);
        
        const proto = req.headers['x-forwarded-proto'] || (req.socket?.encrypted ? 'https' : 'http');
        const host = req.headers.host;
        const enrichedResults = paginated.map(card => {
            const isAnimated = card.tier === 'TIER S' || card.tier === 'TIER 6';
            const imagePngLink = `${proto}://${host}/api/image?id=${card.id}&animated=false`;
            return {
                ...card,
                raw_image: `https://api.shoob.gg/site/api/cardr/${card.id}?size=400`,
                proxy_image: `${proto}://${host}/api/image?id=${card.id}&animated=${isAnimated}`,
                image_png: imagePngLink
            };
        });
        
        res.status(200).json({
            success: true,
            total: results.length,
            page: parseInt(page),
            limit: parseInt(limit),
            results: enrichedResults
        });
    } catch (error) {
        res.status(500).json({ error: 'Database error' });
    }
}