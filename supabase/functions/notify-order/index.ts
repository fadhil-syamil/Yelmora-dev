/**
 * notify-order — kirim notifikasi ke Telegram tiap ada pesanan baru.
 *
 * Dipanggil lewat Database Webhook Supabase (tabel `orders`, event INSERT).
 * Skema payload: { type, table, record, schema, ... } — `record` adalah
 * baris pesanan yang baru masuk.
 *
 * Keamanan:
 * - Header `x-webhook-secret` wajib cocok dengan secret `WEBHOOK_SECRET`.
 *   Kalau tidak cocok, fungsi menolak dengan 401 dan tidak mengirim apa pun.
 * - Secret dibaca dari Supabase Edge Function secrets, BUKAN dari repo.
 * - Isi pesanan tidak pernah dikembalikan di respons; respons hanya status.
 * - Kalau Telegram gagal, errornya dicatat tanpa data customer, dan fungsi
 *   tetap balas 200 supaya pembuatan pesanan tidak terganggu.
 *
 * Set secret (jangan pernah ditulis nilainya ke repo):
 *   supabase secrets set WEBHOOK_SECRET=... TELEGRAM_BOT_TOKEN=... TELEGRAM_CHAT_ID=...
 */

type OrderRecord = {
  code?: string;
  service_name?: string;
  bundle_name?: string;
  qty?: number;
  total_price?: number;
  notes?: string;
  customer_name?: string;
  customer_whatsapp?: string;
  customer_email?: string;
  created_at?: string;
  [key: string]: unknown;
};

type WebhookPayload = {
  type?: string;
  table?: string;
  record?: OrderRecord;
};

const BOT_API = 'https://api.telegram.org';

/** Buang karakter kontrol dan batasi panjang, supaya pesan rapi. */
function clean(value: unknown, max = 300): string {
  const text = typeof value === 'string' ? value : String(value ?? '');
  // eslint-disable-next-line no-control-regex
  return text.replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max);
}

/**
 * Escape teks untuk Telegram dengan parse_mode HTML.
 * Dipakai supaya karakter seperti `<`, `>`, `&` tidak merusak format.
 */
function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/** Format angka pakai pemisah ribuan gaya Indonesia. */
function formatNumber(value: unknown): string {
  const num = Number(value ?? 0);
  if (!Number.isFinite(num)) return '0';
  return num.toLocaleString('id-ID');
}

function buildMessage(record: OrderRecord): string {
  const created = record.created_at ? new Date(record.created_at) : new Date();
  const time = Number.isNaN(created.getTime())
    ? '-'
    : created.toLocaleString('id-ID', {
        dateStyle: 'medium',
        timeStyle: 'short',
        timeZone: 'Asia/Jakarta',
      });

  const item = clean(record.bundle_name || '') || clean(record.service_name || '') || '-';
  // Di form website, link/username target ditulis di kolom catatan — jadi
  // satu baris ini sekaligus membawa target dan catatan dari customer.
  const notes = clean(record.notes, 300);
  const lines = [
    '<b>Pesanan baru</b>',
    `Kode: <code>${escapeHtml(clean(record.code, 40))}</code>`,
    `Layanan: ${escapeHtml(item)}`,
    `Jumlah: ${formatNumber(record.qty)}`,
    `Total: Rp ${formatNumber(record.total_price)}`,
    `Target / catatan: ${escapeHtml(notes || '-')}`,
    `Nama: ${escapeHtml(clean(record.customer_name, 80) || '-')}`,
    `Kontak: ${escapeHtml(clean(record.customer_whatsapp, 30) || '-')}`,
    `Waktu: ${escapeHtml(time)}`,
  ];

  return lines.join('\n');
}

Deno.serve(async (req: Request) => {
  // 1. Cek secret dulu, sebelum membaca body.
  const provided = req.headers.get('x-webhook-secret') ?? '';
  const expected = Deno.env.get('WEBHOOK_SECRET') ?? '';

  if (!expected) {
    // Secret belum diset — jangan proses apa pun.
    console.error('notify-order: WEBHOOK_SECRET belum diset, request ditolak.');
    return new Response('WEBHOOK_SECRET belum dikonfigurasi', { status: 500 });
  }

  if (provided !== expected) {
    console.error('notify-order: x-webhook-secret tidak cocok, request ditolak.');
    return new Response('Unauthorized', { status: 401 });
  }

  const token = Deno.env.get('TELEGRAM_BOT_TOKEN') ?? '';
  const chatId = Deno.env.get('TELEGRAM_CHAT_ID') ?? '';

  if (!token || !chatId) {
    console.error('notify-order: TELEGRAM_BOT_TOKEN atau TELEGRAM_CHAT_ID belum diset.');
    return new Response('Konfigurasi Telegram belum lengkap', { status: 500 });
  }

  let payload: WebhookPayload;
  try {
    payload = (await req.json()) as WebhookPayload;
  } catch {
    console.error('notify-order: body bukan JSON valid.');
    return new Response('Bad Request', { status: 400 });
  }

  const record = payload?.record;
  if (!record) {
    console.error('notify-order: payload tidak punya record.');
    return new Response('Bad Request', { status: 400 });
  }

  // 2. Kirim ke Telegram.
  try {
    const response = await fetch(`${BOT_API}/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: buildMessage(record),
        parse_mode: 'HTML',
        disable_web_page_preview: true,
      }),
    });

    if (!response.ok) {
      // Log hanya statusnya — isi error Telegram tidak memuat data customer,
      // tapi tetap dipotong supaya tidak ada data pesanan ikut masuk log.
      const body = await response.text().catch(() => '');
      console.error(
        `notify-order: Telegram membalas ${response.status}. Ringkasan: ${clean(body, 200)}`,
      );
    }
  } catch (error) {
    console.error(
      `notify-order: gagal menghubungi Telegram: ${error instanceof Error ? error.name : 'Error'}`,
    );
  }

  // 3. Selalu balas sukses supaya pembuatan pesanan tidak terganggu.
  //    Isi pesanan tidak pernah dikembalikan di sini.
  return new Response('ok', { status: 200 });
});
