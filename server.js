const express = require('express');
const path = require('path');
const app = express();
app.use(express.json());
app.use(express.static('public'));

app.post('/api/message', async (req, res) => {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) {
    console.error('ERROR: ANTHROPIC_API_KEY is not set');
    return res.status(500).json({ error: 'API key not configured' });
  }
  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': key,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 1000,
        messages: [{ role: 'user', content: req.body.message }]
      })
    });
    const data = await response.json();
    console.log('Anthropic response status:', response.status);
    if (!response.ok) {
      console.error('Anthropic error:', JSON.stringify(data));
      return res.status(500).json({ error: 'Anthropic API error', detail: data });
    }
    res.json(data);
  } catch (e) {
    console.error('Fetch error:', e.message);
    res.status(500).json({ error: e.message });
  }
});

app.get('*', (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));
app.listen(3000, () => console.log('Live on port 3000'));
