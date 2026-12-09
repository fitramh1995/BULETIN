import { GoogleGenAI, Type } from '@google/genai';
import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MODEL_NAME = 'gemini-2.5-flash';

function createGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function mapGeminiError(error: unknown): { status: number; message: string } {
  const rawMessage = error instanceof Error ? error.message : String(error);
  const lower = rawMessage.toLowerCase();

  if (
    lower.includes('api_key_invalid') ||
    lower.includes('permission_denied') ||
    lower.includes('403') ||
    lower.includes('401')
  ) {
    return {
      status: 403,
      message:
        'Kunci API Gemini belum aktif atau tidak valid. Periksa pengaturan Secrets di panel AI Studio.',
    };
  }

  if (lower.includes('resource_exhausted') || lower.includes('429')) {
    return {
      status: 429,
      message:
        'Kuota permintaan Gemini API sedang penuh. Silakan tunggu beberapa saat sebelum mencoba lagi.',
    };
  }

  if (lower.includes('not_found') || lower.includes('404')) {
    return {
      status: 404,
      message: `Model ${MODEL_NAME} tidak ditemukan atau sedang tidak tersedia.`,
    };
  }

  return {
    status: 500,
    message:
      'Terjadi kendala saat menghubungi asisten penulisan Gemini. Silakan coba beberapa saat lagi.',
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '5mb' }));

  app.post('/api/bulletin/generate', async (req, res) => {
    const ai = createGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'GEMINI_API_KEY belum tersedia di server. Tambahkan kunci API melalui panel Settings > Secrets terlebih dahulu.',
      });
      return;
    }

    const { topic, audience, tone } = req.body as {
      topic?: string;
      audience?: string;
      tone?: string;
    };

    if (!topic || !topic.trim()) {
      res.status(400).json({
        error: 'Topik atau tema kajian wajib diisi sebelum membuat draf.',
      });
      return;
    }

    const targetAudience = audience?.trim() || 'Jamaah Umum';
    const targetTone = tone?.trim() || 'Sejuk & Menyentuh';

    try {
      const prompt = `Susunlah draf lengkap Buletin Dakwah Jumat / kajian mingguan berbahasa Indonesia yang santun, sahih, dan siap cetak.

Topik/Tema Kajian: ${topic.trim()}
Target Pembaca: ${targetAudience}
Nada Bahasa: ${targetTone}

Panduan penyusunan:
1. "title": Judul artikel utama yang kuat, puitis namun lugas (maksimal 9 kata).
2. "subtitle": Pengantar singkat 1 kalimat (12-22 kata) yang merangkum urgensi tema.
3. "articleBody": Isi artikel utama sekitar 350 hingga 430 kata, dibagi menjadi 3 sampai 4 paragraf utuh yang dipisahkan oleh dua baris baru (\\n\\n). Boleh menyisipkan 1 atau 2 sub-judul singkat di antara paragraf dengan format diawali "## " (contoh: "## Menjaga Keberkahan Hati"). Jangan pakai format markdown lain seperti ** atau *.
4. "arabicQuote": Satu kutipan ayat Al-Qur'an atau hadis sahih yang relevan dengan topik dalam tulisan Arab berharakat lengkap. Pastikan kutipan Arab benar dan akurat.
5. "quoteTranslation": Terjemahan bahasa Indonesia yang rapi dan mudah dipahami untuk kutipan dalil tersebut.
6. "quoteSource": Sumber rujukan yang jelas (contoh: "QS. Al-Hujurat: 12" atau "HR. Bukhari no. 6018").
7. "wisdomTitle": Judul singkat untuk kotak rubrik Pojok Hikmah (misalnya "Pojok Hikmah: Tiga Langkah Praktis").
8. "wisdomContent": Poin hikmah penutup yang singkat, hangat, dan mudah diamalkan pembaca (2-3 kalimat, sekitar 35-55 kata).`;

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: prompt,
        config: {
          systemInstruction:
            'Anda adalah redaktur ahli buletin dakwah Islami berbahasa Indonesia dengan pemahaman mendalam terhadap kaidah penulisan media cetak masjid, adab dakwah Ahlus Sunnah, serta kerapian tata letak satu halaman cetak. Tulis seluruh teks dalam bahasa Indonesia yang baku, mengalir, dan menyentuh hati tanpa simbol markdown tebal/miring.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: {
                type: Type.STRING,
                description: 'Judul utama artikel buletin dakwah.',
              },
              subtitle: {
                type: Type.STRING,
                description: 'Pengantar singkat di bawah judul utama.',
              },
              articleBody: {
                type: Type.STRING,
                description:
                  'Isi artikel utama 350-430 kata dalam 3-4 paragraf dipisahkan \\n\\n, opsional sub-judul diawali ## .',
              },
              arabicQuote: {
                type: Type.STRING,
                description: 'Teks Arab Al-Quran atau Hadis terkait dengan harakat.',
              },
              quoteTranslation: {
                type: Type.STRING,
                description: 'Terjemahan bahasa Indonesia dari dalil.',
              },
              quoteSource: {
                type: Type.STRING,
                description: 'Rujukan surat/ayat atau perawi hadis.',
              },
              wisdomTitle: {
                type: Type.STRING,
                description: 'Judul kotak rubrik pojok hikmah.',
              },
              wisdomContent: {
                type: Type.STRING,
                description: 'Isi ringkas poin hikmah penutup.',
              },
            },
            required: [
              'title',
              'subtitle',
              'articleBody',
              'arabicQuote',
              'quoteTranslation',
              'quoteSource',
              'wisdomTitle',
              'wisdomContent',
            ],
          },
        },
      });

      const rawText = (response.text ?? '{}').trim();
      const parsed = JSON.parse(rawText);
      res.json(parsed);
    } catch (error) {
      console.error('Error generating bulletin draft:', error);
      const mapped = mapGeminiError(error);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  app.post('/api/bulletin/condense', async (req, res) => {
    const ai = createGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'GEMINI_API_KEY belum tersedia di server. Tambahkan kunci API melalui panel Settings > Secrets terlebih dahulu.',
      });
      return;
    }

    const { title, subtitle, articleBody, paperSize } = req.body as {
      title?: string;
      subtitle?: string;
      articleBody?: string;
      paperSize?: string;
    };

    if (!articleBody || !articleBody.trim()) {
      res.status(400).json({
        error: 'Isi artikel masih kosong sehingga belum dapat dirapikan.',
      });
      return;
    }

    const targetWordCount =
      paperSize === 'a5'
        ? '260 hingga 310 kata'
        : paperSize === 'f4'
          ? '340 hingga 400 kata'
          : '310 hingga 360 kata';

    try {
      const prompt = `Rapikan dan padatkan naskah buletin dakwah berikut agar muat sempurna di halaman cetak tanpa kehilangan ruh pesan, dalil, atau alur paragrafnya.

Judul Saat Ini: ${title ?? ''}
Pengantar Saat Ini: ${subtitle ?? ''}
Isi Artikel Saat Ini:
${articleBody}

Instruksi:
1. Pertahankan inti pesan dakwah, kehangatan bahasa, dan ketepatan makna.
2. Padatkan panjang "articleBody" menjadi sekitar ${targetWordCount} dalam 3 paragraf yang mengalir rapi (pisahkan antar paragraf dengan \\n\\n, boleh mempertahankan maksimal 1 sub-judul diawali "## ").
3. Jangan gunakan tanda markdown seperti ** atau *.
4. Kembalikan juga "subtitle" yang ringkas (1 kalimat padat, 10-18 kata) dan "title" yang tetap kuat.`;

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: prompt,
        config: {
          systemInstruction:
            'Anda adalah penyunting senior media cetak dakwah yang ahli memadatkan naskah panjang menjadi edisi buletin yang padat, bernas, dan pas dengan ruang kolom cetak.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: {
                type: Type.STRING,
                description: 'Judul artikel yang rapi.',
              },
              subtitle: {
                type: Type.STRING,
                description: 'Pengantar singkat 1 kalimat.',
              },
              articleBody: {
                type: Type.STRING,
                description: 'Isi artikel yang telah dirapikan dan dipadatkan.',
              },
            },
            required: ['title', 'subtitle', 'articleBody'],
          },
        },
      });

      const rawText = (response.text ?? '{}').trim();
      const parsed = JSON.parse(rawText);
      res.json(parsed);
    } catch (error) {
      console.error('Error condensing bulletin text:', error);
      const mapped = mapGeminiError(error);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Studio Buletin Dakwah berjalan di http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Gagal menjalankan server:', err);
  process.exit(1);
});
