import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import dns from "dns";
import dotenv from "dotenv";

dns.setDefaultResultOrder("ipv4first");

// Load env vars
dotenv.config();

const app = express();
const PORT = 3000;
const API_KEY = process.env.CURRENCY_API_KEY || "cur_live_O1ntOk8ncPuX2ilDUdJ7oSEQUnyidR1fSMi324ot";

app.use(express.json());

// Helper to construct CurrencyAPI URLs
function getApiUrl(endpoint: string, params: Record<string, string>) {
  const query = new URLSearchParams({
    apikey: API_KEY,
    ...params,
  }).toString();
  return `https://api.currencyapi.com/v3/${endpoint}?${query}`;
}

// 1. GET Latest Exchange Rates Proxy
app.get("/api/latest", async (req, res) => {
  const base = (req.query.base_currency as string) || "USD";
  const currencies = req.query.currencies as string;
  
  const params: Record<string, string> = { base_currency: base };
  if (currencies) {
    params.currencies = currencies;
  }

  const targetUrl = getApiUrl("latest", params);
  
  try {
    const response = await fetch(targetUrl);
    if (!response.ok) {
      throw new Error(`CurrencyAPI latest responded with status ${response.status}`);
    }
    const data = await response.json();
    res.json(data);
  } catch (error: any) {
    console.warn("Proxy latest failed, falling back to static data:", error?.message);
    
    // Fallback static data simulation
    // Let's generate sensible default outputs
    const sampleRates: Record<string, any> = {
      USD: { USD: 1.0, EUR: 0.9205, GBP: 0.7912, JPY: 149.8204, EGP: 48.50, SAR: 3.75, AED: 3.673, AUD: 1.5312, CAD: 1.362, CHF: 0.8845 },
      EUR: { USD: 1.0864, EUR: 1.0, GBP: 0.8595, JPY: 162.75, EGP: 52.69, SAR: 4.07, AED: 3.99, AUD: 1.663, CAD: 1.48, CHF: 0.9609 },
      GBP: { USD: 1.2640, EUR: 1.1635, GBP: 1.0, JPY: 189.35, EGP: 61.30, SAR: 4.74, AED: 4.64, AUD: 1.935, CAD: 1.722, CHF: 1.118 },
      EGP: { USD: 0.0206, EUR: 0.0190, GBP: 0.0163, JPY: 3.089, EGP: 1.0, SAR: 0.077, AED: 0.076, AUD: 0.0315, CAD: 0.028, CHF: 0.0182 },
    };

    const baseRates = sampleRates[base] || sampleRates["USD"];

    // Format like currencyapi response
    const formattedData: Record<string, any> = {};
    const reqCurrencies = currencies ? currencies.split(",") : Object.keys(baseRates);
    
    reqCurrencies.forEach((code) => {
      const rate = baseRates[code] || (1 / (baseRates["USD"] || 1)) * (sampleRates["USD"][code] || 1);
      formattedData[code] = {
        code: code,
        value: Number(rate.toFixed(4)),
      };
    });

    res.json({
      meta: {
        last_updated_at: new Date().toISOString(),
        fallback: true,
      },
      data: formattedData,
    });
  }
});

// 2. GET Historical Rate Proxy
app.get("/api/historical", async (req, res) => {
  const date = req.query.date as string;
  const base = (req.query.base_currency as string) || "USD";
  const currencies = req.query.currencies as string;

  if (!date) {
    return res.status(400).json({ error: "date parameter is required in YYYY-MM-DD format" });
  }

  const params: Record<string, string> = { date, base_currency: base };
  if (currencies) {
    params.currencies = currencies;
  }

  const targetUrl = getApiUrl("historical", params);

  try {
    const response = await fetch(targetUrl);
    if (!response.ok) {
      throw new Error(`CurrencyAPI historical responded with status ${response.status}`);
    }
    const data = await response.json();
    res.json(data);
  } catch (error: any) {
    console.warn(`Proxy historical failed for date ${date}, falling back to static data:`, error?.message);
    
    // Simulate slight fluctuations for historical rates on different days
    const seed = new Date(date).getTime();
    const multiplier = 1 + (Math.sin(seed) * 0.03); // +/- 3% max fluctuation
    
    const sampleRates: Record<string, any> = {
      USD: { USD: 1.0, EUR: 0.9205, GBP: 0.7912, JPY: 149.8204, EGP: 48.50, SAR: 3.75, AED: 3.673, AUD: 1.5312, CAD: 1.362, CHF: 0.8845 },
      EUR: { USD: 1.0864, EUR: 1.0, GBP: 0.8595, JPY: 162.75, EGP: 52.69, SAR: 4.07, AED: 3.99, AUD: 1.663, CAD: 1.48, CHF: 0.9609 },
      GBP: { USD: 1.2640, EUR: 1.1635, GBP: 1.0, JPY: 189.35, EGP: 61.30, SAR: 4.74, AED: 4.64, AUD: 1.935, CAD: 1.722, CHF: 1.118 },
      EGP: { USD: 0.0206, EUR: 0.0190, GBP: 0.0163, JPY: 3.089, EGP: 1.0, SAR: 0.077, AED: 0.076, AUD: 0.0315, CAD: 0.028, CHF: 0.0182 },
    };

    const baseRates = sampleRates[base] || sampleRates["USD"];
    const formattedData: Record<string, any> = {};
    const reqCurrencies = currencies ? currencies.split(",") : Object.keys(baseRates);
    
    reqCurrencies.forEach((code) => {
      let rate = baseRates[code] || (1 / (baseRates["USD"] || 1)) * (sampleRates["USD"][code] || 1);
      if (code !== base) {
        rate = rate * multiplier;
      }
      formattedData[code] = {
        code: code,
        value: Number(rate.toFixed(4)),
      };
    });

    res.json({
      meta: {
        last_updated_at: `${date}T23:59:59Z`,
        fallback: true,
      },
      data: formattedData,
    });
  }
});

// 3. GET Range / Timeline Proxy (Simulation or API according to plan)
app.get("/api/range", async (req, res) => {
  const datetime_start = req.query.datetime_start as string;
  const datetime_end = req.query.datetime_end as string;
  const base = (req.query.base_currency as string) || "USD";
  const currencies = req.query.currencies as string;

  if (!datetime_start || !datetime_end) {
    return res.status(400).json({ error: "datetime_start and datetime_end parameters are required" });
  }

  const params: Record<string, string> = {
    datetime_start,
    datetime_end,
    base_currency: base,
  };
  if (currencies) {
    params.currencies = currencies;
  }

  const targetUrl = getApiUrl("range", params);

  try {
    const response = await fetch(targetUrl);
    if (!response.ok) {
      // Free key doesn't support range endpoint, throw to force fallback simulation
      throw new Error(`CurrencyAPI range responded with ${response.status}`);
    }
    const data = await response.json();
    res.json(data);
  } catch (error: any) {
    // Generate beautiful timeline simulation mapping the date range
    // Start date to end date
    const start = new Date(datetime_start);
    const end = new Date(datetime_end);
    const dayDiff = Math.max(1, Math.ceil((end.getTime() - start.getTime()) / (1000 * 3600 * 24)));
    
    // Determine target symbols
    const targetSymbols = currencies ? currencies.split(",") : ["EUR", "GBP", "JPY", "EGP"];

    const sampleRates: Record<string, any> = {
      USD: { USD: 1.0, EUR: 0.9205, GBP: 0.7912, JPY: 149.8204, EGP: 48.50, SAR: 3.75, AED: 3.673, AUD: 1.5312, CAD: 1.362, CHF: 0.8845 },
      EUR: { USD: 1.0864, EUR: 1.0, GBP: 0.8595, JPY: 162.75, EGP: 52.69, SAR: 4.07, AED: 3.99, AUD: 1.663, CAD: 1.48, CHF: 0.9609 },
      GBP: { USD: 1.2640, EUR: 1.1635, GBP: 1.0, JPY: 189.35, EGP: 61.30, SAR: 4.74, AED: 4.64, AUD: 1.935, CAD: 1.722, CHF: 1.118 },
      EGP: { USD: 0.0206, EUR: 0.0190, GBP: 0.0163, JPY: 3.089, EGP: 1.0, SAR: 0.077, AED: 0.076, AUD: 0.0315, CAD: 0.028, CHF: 0.0182 },
    };

    const baseRates = sampleRates[base] || sampleRates["USD"];
    
    // Build days array
    const dataPoints: any[] = [];
    
    for (let i = 0; i <= dayDiff; i++) {
      const currentDay = new Date(start);
      currentDay.setDate(start.getDate() + i);
      const dateStr = currentDay.toISOString().split("T")[0];
      
      const ratesForDay: Record<string, any> = {};
      
      targetSymbols.forEach((code) => {
        const pivotRate = baseRates[code] || (1 / (baseRates["USD"] || 1)) * (sampleRates["USD"][code] || 1);
        
        // Walk with smooth random factor
        // Create an organic wave using sine wave + small noise
        const dayProgress = i / dayDiff;
        const wave = Math.sin(dayProgress * Math.PI * 2.5) * 0.02; // nice wave
        const noise = (Math.sin(i * 13) * 0.005); // high frequency noise
        const modifier = 1 + wave + noise;
        
        ratesForDay[code] = {
          code,
          value: Number((pivotRate * modifier).toFixed(4)),
        };
      });

      dataPoints.push({
        datetime: `${dateStr}T23:59:59Z`,
        currencies: ratesForDay,
      });
    }

    res.json({
      meta: {
        fallback: true,
      },
      data: dataPoints,
    });
  }
});

// Vite Setup on Express
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    // Development server with Vite integration
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Production serving from client dist directory
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[VALUTA SERVER] Running successfully on http://localhost:${PORT}`);
  });
}

startServer();
