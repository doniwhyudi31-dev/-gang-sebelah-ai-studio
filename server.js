import express from "express";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
dotenv.config();

const app = express();
app.use(express.json({ limit: "1mb" }));
app.use(express.static("public"));
const PORT = process.env.PORT || 3000;
const MODEL = process.env.GEMINI_MODEL || "gemini-3.8-flash";

app.get("/api/status", (_req, res) => res.json({ready: Boolean(process.env.GEMINI_API_KEY), model: MODEL}));

app.post("/api/generate", async (req, res) => {
  if (!process.env.GEMINI_API_KEY) return res.status(503).json({error:"API key belum dikonfigurasi di .env. Jangan tempel API key ke halaman web atau bagikan."});
  const {idea, lead, duration, count, tone, location, partner, characterReferenceNames=[]} = req.body || {};
  if (!idea || !lead) return res.status(400).json({error:"Tema dan tokoh utama harus diisi."});
  const systemInstruction = `Kamu tim penulis dan storyboard GANG SEBELAH, animasi komedi kampung Indonesia.
Bahasa Indonesia sehari-hari, natural. Visual: animasi 3D kartun sinematik, palet hangat, ekspresi karakter jelas, gerak halus, gang kampung Indonesia detail, vertikal 9:16.
Jangan redesign karakter: referensi gambar menjadi acuan identitas. Prompt visual hanya menguraikan pose, gestur, ekspresi, aksi, latar, cahaya, dan gerak kamera. Hindari teks overlay/watermark.
Komedi absurd tapi masuk akal dan aman; Doni tidak otomatis jadi tokoh utama.
Keluarkan judul, hook, premis, tokoh, dialog/VO, lalu storyboard adegan bernomor. Setiap adegan mencantumkan estimasi durasi, aksi, VO/dialog, dan prompt visual Bahasa Indonesia terperinci. Setiap adegan kira-kira 4–6 detik dan durasi total sesuai input. Akhiri dengan punchline atau teaser ringan.`;
  const input = `Tema: ${idea}
Tokoh utama: ${lead}
Pendukung: ${partner || "pilih satu karakter resmi"}
Durasi: ${duration} detik
Jumlah adegan: ${count}
Nuansa: ${tone}
Lokasi: ${location}
Catatan nama file referensi (nama saja, gambar belum dikirim ke API): ${characterReferenceNames.join(", ") || "belum ada"}
Roster: Doni, Pak RT, Budi, Bu Siti, Bang Udin, Rara, Andi, Slamet, Sukri, Dewi, Cak Ali, Mas Febri, Ambon, Bagus.
Buat episode utuh, dialog tidak terlalu padat.`;
  try {
    const ai = new GoogleGenAI({apiKey: process.env.GEMINI_API_KEY});
    const response = await ai.models.generateContent({model:MODEL, contents:input, config:{systemInstruction, temperature:0.85, maxOutputTokens:7000}});
    res.json({text:response.text || "Model tidak mengembalikan teks."});
  } catch (err) {
    console.error("Gemini error:", err?.message || err);
    res.status(502).json({error:"Gemini API gagal. Periksa koneksi, kuota, dan konfigurasi API."});
  }
});
app.listen(PORT, ()=>console.log(`GANG SEBELAH AI STUDIO: http://localhost:${PORT}`));
