import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const apiKey = process.env.GOOGLE_GENAI_API_KEY;
    if (!apiKey) throw new Error("API Key belum terpasang di .env.local");

    const genAI = new GoogleGenerativeAI(apiKey);
    const formData = await req.formData();
    const image = formData.get("image") as File;

    if (!image) throw new Error("Foto tidak ditemukan");

    const bytes = await image.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const model = genAI.getGenerativeModel({ 
      model: "gemini-3-flash-preview", 
      generationConfig: { responseMimeType: "application/json" },
      systemInstruction: `Anda adalah SisaRasa AI. Analisis gambar dan berikan respons JSON murni tanpa teks pengantar/penutup sama sekali.
      WAJIB memberikan 3 variasi resep unggulan dan 1 opsi Level-Up mewah.
      
      Struktur JSON:
      {
        "bahan_terdeteksi": ["string"],
        "resep_unggulan": [
          {
            "nama": "string",
            "image_keyword": "professional food photography of [food name], cinematic lighting, 8k",
            "health_score": 90,
            "nutrisi": { "kalori": "string", "protein": "string", "karbo": "string" },
            "langkah": ["string"],
            "tips": "string"
          }
        ],
        "resep_levelup": {
          "nama": "string",
          "image_keyword": "gourmet restaurant plating of [food name], bokeh, 8k",
          "bahan_tambahan": ["string"],
          "langkah": ["string"],
          "tips": "string"
        }
      }`,
    });

    const result = await model.generateContent([
      { inlineData: { data: buffer.toString("base64"), mimeType: image.type } },
      "Berikan analisis JSON murni. JANGAN gunakan markdown ```json.",
    ]);

    let text = result.response.text();

    // --- PEMBERSIH JSON SUPER KUAT ---
    // 1. Hapus markdown ```json dan ``` jika AI bandel menambahkannya
    text = text.replace(/```json/g, "").replace(/```/g, "").trim();
    
    // 2. Ekstrak HANYA dari kurung kurawal pertama { sampai terakhir }
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error("AI gagal menghasilkan format JSON yang bisa dibaca.");
    }
    
    const cleanJson = jsonMatch[0];
    // ----------------------------------

    return NextResponse.json(JSON.parse(cleanJson));

  } catch (error: any) {
    console.error("🔥 ERROR DARI SERVER:", error.message);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}