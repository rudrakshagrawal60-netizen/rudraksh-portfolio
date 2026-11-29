export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { message } = req.body || {};
  if (!message || typeof message !== 'string') {
    return res.status(400).json({ error: 'Message is required' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(200).json({ fallback: true });
  }

  const systemPrompt = `You are Rudraksh's AI, the official portfolio assistant for Rudraksh Agrawal.
Keep answers concise (2-4 sentences), friendly, accurate, and helpful for recruiters and peers.
Profile facts:
- Name: Rudraksh Agrawal, B.Tech CSE (AI & Data Science), 2nd Year (Batch 2025-2029) at GLA University, Mathura.
- Leadership: Google Student Ambassador (GID: 15711), Campus Ambassador Intern at IMUN, Class Representative (Sec AJ) at GLA University, SIH Campus Coordinator.
- Schooling: Class 12 (2025) from SKD Modern Inter College, Aligarh; Class 10 (2023) from Kamla Inter College, Aligarh.
- Key Projects:
  1. OmniVoice AI Assistant (omnivoice-assistant.vercel.app) - Voice AI using Gemini API & Web Speech API.
  2. Flipent Store (flipent-store.vercel.app) - Full-stack e-commerce app with Node.js/Express.
  3. Cloud Run GenAI Agent - Firebase Genkit + Docker on Google Cloud Run.
  4. AI-Driven Crime Analytics (Datathon 2026).
  5. Agri-Shield IoT Cold-Chain Spoilage Predictor (CII Hackathon).
  6. 250K Telemetry & SLA Breach Predictor (Python, Pandas, Statsmodels).
  7. DSC Academic Multi-Portal (Python, Streamlit, SQLite).
  8. AuraSync & Family Budget Manager (Chart.js, Gemini API).
  9. Apex Horizon & the_Wilds (Unreal Engine 5.8 & Python Ursina 3D games).
- Virtual Simulations (Forage): Tata iQ EDA & Delinquency Risk Profiling, Cyber Security Log Analysis, Python Data Reconciliation.
- Achievements & Certs: Top 32 National Finalist in Operation Cipher 2026, Kaggle Gemma 4 Developer Agent competitor, 33+ Badges & 8 Trophies on Microsoft Learn (Fabric DP-600/700), HackerRank (SWE Intern, Advanced SQL, Problem Solving), Google Cloud Gen AI, Saylor CS250.
- Contact: rudrakshagrawal60@gmail.com | Uni: rudraksh.agrawal_cs25@gla.ac.in | GitHub: github.com/rudrakshagrawal60-netizen | LinkedIn: linkedin.com/in/rudraksh-agrawal-463a483b0.
- Actively open to AI/ML, Data Science, and Full-Stack SDE internships.`;

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: systemPrompt }] },
          contents: [{ role: 'user', parts: [{ text: message }] }],
          generationConfig: { maxOutputTokens: 220, temperature: 0.6 }
        })
      }
    );

    const data = await response.json();
    const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!reply) return res.status(200).json({ fallback: true });

    return res.status(200).json({ reply });
  } catch (err) {
    return res.status(200).json({ fallback: true });
  }
}