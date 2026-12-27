import { createClient } from '@supabase/supabase-js';

// Daftar kategori yang diizinkan (validasi sisi server)
const ALLOWED_CATEGORIES = [
  'Saran & Feedback OSIS',
  'Ide Event & Lomba',
  'Esports & Turnamen',
  'Fasilitas Sekolah',
  'Lainnya',
];

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, message: 'Method tidak diizinkan.' });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;

    // Honeypot: kalau input tersembunyi terisi, berarti bot
    if (body?.website) {
      return res.status(200).json({ ok: true, message: 'Aspirasi diterima.' });
    }

    const nama = String(body?.nama || '').trim().slice(0, 60) || 'Anonim';
    const kelas = String(body?.kelas || '').trim().slice(0, 30) || '-';
    const kategori = String(body?.kategori || '').trim();
    const pesan = String(body?.pesan || '').trim();

    if (!ALLOWED_CATEGORIES.includes(kategori)) {
      return res.status(400).json({ ok: false, message: 'Kategori tidak valid.' });
    }

    if (pesan.length < 5 || pesan.length > 1500) {
      return res.status(400).json({
        ok: false,
        message: 'Pesan wajib diisi (5 sampai 1.500 karakter).',
      });
    }

    const { error } = await supabase
      .from('aspirasi')
      .insert([{ nama, kelas, kategori, pesan, status: 'Baru' }]);

    if (error) throw error;

    return res.status(201).json({
      ok: true,
      message: 'Aspirasi berhasil dikirim! Terima kasih sudah berkontribusi.',
    });
  } catch (err) {
    console.error('Error simpan aspirasi:', err);
    return res.status(500).json({
      ok: false,
      message: 'Gagal menyimpan aspirasi. Coba beberapa saat lagi.',
    });
  }
}