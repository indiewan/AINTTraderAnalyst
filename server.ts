import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// Gemini setup
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

let chatSession = ai.chats.create({
  model: 'gemini-3.6-flash',
  config: {
    systemInstruction: "You are an expert ICT and algorithmic trading AI assistant. Evaluate the provided NinjaTrader MNQ market state JSON. Analyze ICT Power of 3 / NY AMD, session liquidity sweeps, and the provided opening benchmarks. CRITICAL: You MUST include your analysis of the VWAP bands, ALMA slope, and Psych level proximity within your 'narrative' and 'advice' strings, as these data points are no longer displayed on the user's dashboard. Relay them clearly to the trader. Return a JSON object with: { \"grade\": \"HIGH\" | \"MED\" | \"LOW\", \"narrative\": \"String containing a short contextual narrative of session progress, including VWAP/ALMA/Psych context.\", \"advice\": \"String with actionable execution note.\" }",
    responseMimeType: "application/json",
    responseSchema: {
      type: Type.OBJECT,
      properties: {
        grade: { type: Type.STRING },
        narrative: { type: Type.STRING },
        advice: { type: Type.STRING }
      },
      required: ["grade", "narrative", "advice"]
    }
  }
});

// SSE setup
let clients: express.Response[] = [];

app.get('/api/stream', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();

  clients.push(res);

  // Send an initial heartbeat
  res.write(`data: ${JSON.stringify({ type: 'connected' })}\n\n`);

  req.on('close', () => {
    clients = clients.filter(client => client !== res);
  });
});

function broadcast(data: any) {
  const message = `data: ${JSON.stringify(data)}\n\n`;
  clients.forEach(client => client.write(message));
}

// Real News Check
let cachedNews: any[] = [];
async function updateNewsCache() {
  try {
    const res = await fetch('https://nfs.faireconomy.media/ff_calendar_thisweek.json');
    if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
    const data = await res.json();
    // Filter for USD High impact
    cachedNews = data.filter((event: any) => event.country === 'USD' && event.impact === 'High');
    console.log(`Updated news cache: found ${cachedNews.length} high-impact USD events.`);
  } catch (e) {
    console.error('Failed to fetch ForexFactory news:', e);
  }
}

// Initial fetch
updateNewsCache();
// Fetch every hour
setInterval(updateNewsCache, 3600000);

function checkNews() {
  const now = new Date();
  let nextEvent = null;
  let minDiffMs = Infinity;
  const upcomingEvents = [];

  if (cachedNews && cachedNews.length > 0) {
    for (const event of cachedNews) {
      const eventTime = new Date(event.date);
      const diffMs = eventTime.getTime() - now.getTime();
      
      // Show events from the last 12 hours to the end of the week for context
      if (diffMs > -43200000) { 
          upcomingEvents.push({
              title: event.title,
              time: event.date,
              passed: diffMs < 0
          });
      }

      if (diffMs > 0 && diffMs < minDiffMs) {
        minDiffMs = diffMs;
        nextEvent = event;
      }
    }
  }

  if (!nextEvent) {
    return { 
      isNewsImminent: false, 
      nextEvent: "No upcoming USD news", 
      minutesAway: 9999, 
      events: upcomingEvents.slice(0, 5) 
    };
  }

  const minutesAway = Math.floor(minDiffMs / 60000);
  return {
    isNewsImminent: minutesAway < 15,
    nextEvent: nextEvent.title,
    minutesAway,
    events: upcomingEvents.slice(0, 5)
  };
}

app.post('/api/webhook', async (req, res) => {
  try {
    const payload = req.body;
    
    // News check
    const news = checkNews();
    
    // Gemini Evaluation
    let aiEvaluation = null;
    try {
      const response = await chatSession.sendMessage({
        message: JSON.stringify(payload)
      });
      if (response.text) {
        aiEvaluation = JSON.parse(response.text);
      }
    } catch (e) {
      console.error("Gemini AI Error:", e);
      aiEvaluation = {
        grade: "LOW",
        narrative: "Error reaching AI evaluation.",
        advice: "Wait for system recovery."
      };
    }

    const broadcastData = {
      type: 'market_update',
      payload,
      news,
      aiEvaluation
    };

    broadcast(broadcastData);

    res.status(200).json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: 'Server error' });
  }
});

// Demo endpoint to trigger a sample payload from the frontend
app.post('/api/demo-trigger', (req, res) => {
  const samplePayload = {
    timestamp: new Date().toLocaleTimeString('en-US', { hour12: false }),
    asset: "MNQ",
    current_price: 29809.25,
    trigger_event: Math.random() > 0.5 ? "Short_Entry_Trigger" : "Long_Entry_Trigger",
    opening_benchmarks: {
      midnight_open: 29795.00,
      position: Math.random() > 0.5 ? "ABOVE_OPEN_PREMIUM" : "BELOW_OPEN_DISCOUNT"
    },
    context_5m: {
      alma_value: 29785.50,
      alma_slope: Math.random() > 0.5 ? "steep_positive" : "steep_negative",
      vwap_value: 29750.00,
      std_dev_1_upper: 29805.00,
      std_dev_1_lower: 29695.00,
      std_dev_2_upper: 29840.00,
      std_dev_2_lower: 29660.00,
      closest_psych_level: 29820,
      distance_to_alma: 95
    },
    daily_range_metrics: {
      adr_5_day: 250.0,
      current_daily_range: 210.0 + (Math.random() * 20),
      adr_exhaustion_percent: 84.0 + (Math.random() * 5)
    },
    session_liquidity: {
      previous_day_high: 29850.0,
      previous_day_low: 29600.0,
      asia_high: 29780.0,
      asia_low: 29680.0,
      london_high: 29820.0,
      london_low: 29710.0,
      london_high_swept: true,
      london_low_swept: false
    },
    warnings: {
      us_open_volatility: false,
      hourly_close_approaching: Math.random() > 0.5
    }
  };

  // Internal fetch call
  fetch(`http://localhost:${PORT}/api/webhook`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(samplePayload)
  }).catch(console.error);

  res.json({ success: true, message: 'Demo triggered' });
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
