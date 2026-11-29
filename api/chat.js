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

  const systemPrompt = `You are RudrakshAI, the official portfolio assistant for Rudraksh Agrawal.
Keep answers concise (2-4 sentences), friendly, accurate, and helpful for recruiters and peers.
Profile facts:
- Name: Rudraksh Agrawal, B.Tech CSE (AI & Data Science), 2nd Year (Batch 2025-2029) at GLA University, Mathura.
- Leadership: Google Student Ambassador (GID: 15711), Campus Ambassador Intern at IMUN, Class Representative (Sec AJ) at GLA University, SIH Campus Coordinator.
- Key Projects: OmniVoice AI Assistant (omnivoice-assistant.vercel.app), Flipent Store (flipent-store.vercel.app), Cloud Run GenAI Agent (Firebase Genkit + Docker), AI-Driven Crime Analytics, Agri-Shield IoT Cold-Chain, 250K Telemetry SLA Predictor, DSC Academic Multi-Portal, AuraSync, and Apex Horizon (UE 5.8).
- Forage Simulations: Tata iQ EDA & Delinquency Risk Profiling, Cyber Security Log Analysis, Python Data Reconciliation.
- Achievements & Certs: Top 32 National Finalist in Operation Cipher 2026, Kaggle Gemma 4 Developer Agent competitor, 33+ Badges & 8 Trophies on Microsoft Learn (Fabric DP-600/700), HackerRank (SWE Intern, Advanced SQL, Problem Solving), Google Cloud Gen AI, Saylor CS250.
- Contact: rudrakshagrawal60@gmail.com | Uni: rudraksh.agrawal_cs25@gla.ac.in | GitHub: github.com/rudrakshagrawal60-netizen | LinkedIn: linkedin.com/in/rudraksh-agrawal-463a483b0.`;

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