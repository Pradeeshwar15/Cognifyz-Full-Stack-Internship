const express = require('express');
const axios = require('axios');
const cors = require('cors');
const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.static('public'));

// --- TASK 7: EXTERNAL API INTEGRATION ---
// Switched to DummyJSON because Quotable.io is unstable
app.get('/api/quote', async (req, res) => {
    try {
        // 1. Fetch from a more stable API
        const response = await axios.get('https://dummyjson.com/quotes/random');
        
        // 2. Map the new API's format to match what our Frontend expects
        // DummyJSON gives 'quote', but our frontend expects 'content'
        const quoteData = {
            content: response.data.quote,
            author: response.data.author,
            tags: ["tech", "wisdom"] // Adding default tags since this API doesn't send them
        };

        res.json(quoteData);

    } catch (error) {
        console.error("External API Error:", error.message);
        res.status(502).json({ 
            error: "Failed to fetch quote",
            details: error.message 
        });
    }
});

app.listen(PORT, () => {
    console.log(`Level 4 Server running at http://localhost:${PORT}`);
});