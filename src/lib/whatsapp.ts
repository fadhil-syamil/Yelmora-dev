import type { Service } from '@/data/services';
import { formatIDR } from '@/lib/format';

export function waUrl(whatsapp: string, message: string): string {
  return `https://wa.me/${whatsapp}?text=${encodeURIComponent(message)}`;
}

/** Pesan konsultasi WhatsApp untuk layanan bertipe consult (jasa edit foto/video). */
export function consultMessage(brand: string, _service?: Service): string {
  return `Halo ${brand}, saya mau konsultasi jasa edit foto/video`;
}

/** Pesan pembuka (dipakai tombol "Chat WhatsApp" di header & hero). */
export function generalMessage(brand: string): string {
  return `Halo ${brand}, saya mau tanya layanan yang tersedia.`;
}

type OrderLike = {
  code: string;
  serviceName: string;
  qty: number;
  totalPrice: number;
  customerName: string;
  notes?: string;
};

/** Pesan dari customer ke Yelmora setelah pesanan tersimpan di website. */
export function orderConfirmationMessage(brand: string, order: OrderLike): string {
  const lines = [
    `Halo ${brand}, saya baru pesan lewat website.`,
    '',
    `Kode pesanan: ${order.code}`,
    `Layanan: ${order.serviceName}`,
    `Jumlah: ${order.qty.toLocaleString('id-ID')}`,
    `Total: ${formatIDR(order.totalPrice)}`,
    order.notes ? `Catatan: ${order.notes}` : '',
    '',
    'Boleh diproses?',
  ].filter(Boolean);

  return lines.join('\n');
}

/** Pesan dari Yelmora ke customer yang pesannya baru masuk. */
export function adminOrderMessage(brand: string, order: OrderLike): string {
  const lines = [
    `Halo kak ${order.customerName}, kami dari ${brand} mengenai pesanan #${order.code}.`,
    '',
    `Layanan: ${order.serviceName}`,
    `Jumlah: ${order.qty.toLocaleString('id-ID')}`,
    `Total: ${formatIDR(order.totalPrice)}`,
    '',
    'Boleh kami lanjutkan prosesnya?',
  ];

  return lines.join('\n');
}
