export type OrderStatus =
  | 'menunggu-pembayaran'
  | 'dibayar'
  | 'dikonfirmasi'
  | 'selesai'
  | 'dibatalkan'
  | 'kedaluwarsa'

export type TripType = 'tiket' | 'paket'

export interface Trip {
  id: string
  type: TripType
  title: string
  from: string
  to: string
  operator: string
  price: number
  duration: string
  departure: string
  arrival: string
  rating: number
  reviews: number
  images: string[]
  description: string
  includes: string[]
}

export interface Passenger {
  id: string
  name: string
  idNumber: string
  birthDate: string
}

export interface Order {
  id: string
  tripId: string
  tripTitle: string
  type: TripType
  route: string
  departure: string
  total: number
  customerId: string
  customerName: string
  customerEmail: string
  customerPhone: string
  status: OrderStatus
  statusHistory: { status: OrderStatus; at: string; actor: string }[]
  passengers: Passenger[]
  createdAt: string
}

export interface Customer {
  id: string
  name: string
  email: string
  password?: string
  orders: number
  joined: string
}

export interface PaymentGateway {
  id: string
  provider: string
  adapter: string
  channel: string
  feeAmount: number
  feePercent: number
  mode: 'sandbox' | 'production'
  active: boolean
  apiKey: string
}

export type ProjectStatus = 'perencanaan' | 'berjalan' | 'selesai'
export type TaskStatus = 'belum' | 'proses' | 'selesai'

export interface Employee {
  id: string
  name: string
  position: string
  email: string
}

export interface Project {
  id: string
  name: string
  description: string
  status: ProjectStatus
  startDate: string
  dueDate: string
  leadId: string
  reference: { type: 'trip' | 'order'; id: string } | null
}

export interface ProjectTask {
  id: string
  projectId: string
  title: string
  description: string
  assigneeId: string
  status: TaskStatus
  dueDate: string
}

export interface PaymentProviderOption {
  provider: string
  adapters: string[]
}

export const paymentProviderOptions: PaymentProviderOption[] = [
  { provider: 'Midtrans', adapters: ['midtrans-snap', 'midtrans-core'] },
  { provider: 'Xendit', adapters: ['xendit-invoice', 'xendit-callback'] },
  { provider: 'DOKU', adapters: ['doku-jokul'] },
  { provider: 'Duitku', adapters: ['duitku-pop'] },
  { provider: 'Tripay', adapters: ['tripay-closed'] },
  { provider: 'Manual', adapters: ['manual-transfer'] },
]

export const paymentChannels = [
  'Virtual Account',
  'QRIS',
  'Kartu kredit/debit',
  'E-wallet',
  'Gerai retail',
  'Transfer manual',
]

const photoIds = [
  '1525625293386-3f8f99389edd',
  '1507525428034-b723cf961d3e',
  '1505228395891-9a51e7e86bf6',
  '1559827260-dc66d52bef19',
  '1544551763-46a013bb70d5',
  '1540541338287-41700207dee6',
  '1582719508461-905c673771fd',
  '1571896349842-33c89424de2d',
  '1611892440504-42a792e24d32',
  '1502680390469-be75c86b636f',
  '1476514525535-07fb3b4ae5f1',
  '1500375592092-40eb2168fd21',
  '1469854523086-cc02fe5d8800',
  '1504280390367-361c6d9f38f4',
  '1533105079780-92b9be482077',
  '1473116763249-2faaef81ccda',
  '1499793983690-e29da59ef1c2',
  '1510414842594-a61c69b5ae57',
  '1548574505-5e239809ee19',
  '1520250497591-112f2f40a3f4',
]

const img = (id: string) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=900&q=70`

// Eight photos per product: a cover plus seven gallery shots, all distinct.
const photosFor = (seed: number) =>
  Array.from({ length: 8 }, (_, k) => img(photoIds[(seed * 8 + k) % photoIds.length]))

const day = (offset: number, hour: number) => new Date(2026, 11, 1 + offset, hour, 0).toISOString()
const plusMinutes = (iso: string, minutes: number) => new Date(new Date(iso).getTime() + minutes * 60000).toISOString()

const ferryIncludes = ['Tiket feri sesuai rute dan jadwal', 'Bagasi kabin sesuai ketentuan operator', 'Asuransi perjalanan dasar', 'Konter check-in di terminal keberangkatan']
const paketIncludes = ['Akomodasi sesuai detail paket', 'Tiket transportasi sesuai itinerary', 'Aktivitas yang tercantum dalam jadwal', 'Bantuan perjalanan Batam Travel']

const productDescription = (type: TripType, title: string, from: string, to: string, operator: string, duration: string, summary: string) =>
  `${summary} Perjalanan ${title} menghubungkan ${from} dan ${to} dengan durasi sekitar ${duration}, dioperasikan oleh ${operator}. Sebelum berangkat, pastikan nama pada pemesanan sesuai dokumen perjalanan dan tiba di terminal lebih awal untuk proses check-in. Jadwal, fasilitas, ketentuan bagasi, dan ketersediaan dapat berubah mengikuti kebijakan operator atau penyedia layanan. ${type === 'tiket' ? 'Setelah pemesanan dikonfirmasi, simpan bukti perjalanan dan ikuti petunjuk keberangkatan yang tertera pada e-tiket.' : 'Itinerary akhir, waktu penjemputan, serta detail akomodasi dikonfirmasi setelah pemesanan; urutan kegiatan dapat menyesuaikan cuaca dan kondisi setempat.'}`


const makeTrip = (
  id: string,
  type: TripType,
  title: string,
  from: string,
  to: string,
  operator: string,
  price: number,
  duration: string,
  offset: number,
  hour: number,
  rating: number,
  reviews: number,
  travelMinutes: number,
  description: string,
  seed: number,
): Trip => {
  const departure = day(offset, hour)
  return {
    id,
    type,
    title,
    from,
    to,
    operator,
    price,
    duration,
    departure,
    arrival: plusMinutes(departure, travelMinutes),
    rating,
    reviews,
    images: photosFor(seed),
      description: productDescription(type, title, from, to, operator, duration, description),
      includes: type === 'tiket'
        ? [...ferryIncludes, `Operator: ${operator}`, `Rute: ${from} – ${to}`]
        : [...paketIncludes, `Destinasi: ${to}`, `Durasi: ${duration}`],
  }
}

const ferrySpecs = [
  ['Batam Centre', 'HarbourFront, Singapura', 'Batam Fast Ferry', 450000, '1 jam 10 menit', 70],
  ['Sekupang', 'HarbourFront, Singapura', 'Majestic Fast Ferry', 380000, '1 jam 20 menit', 80],
  ['Batam Centre', 'Bandar Bentan Telani, Bintan', 'Bintan Resort Ferries', 290000, '1 jam', 60],
  ['HarbourFront, Singapura', 'Batam Centre', 'Batam Fast Ferry', 455000, '1 jam 10 menit', 70],
  ['Batam Centre', 'Stulang Laut, Johor', 'Batam Ferry', 340000, '1 jam 40 menit', 100],
  ['Sekupang', 'Tanjung Pinang', 'Pelni Express', 265000, '2 jam', 120],
  ['Batam Centre', 'HarbourFront, Singapura', 'Batam Fast Ferry', 620000, '1 jam 10 menit', 70],
  ['Batam Centre', 'Tanjung Balai', 'Batam Fast Ferry', 315000, '2 jam', 120],
  ['Sekupang', 'Stulang Laut, Johor', 'Majestic Fast Ferry', 355000, '1 jam 35 menit', 95],
  ['Batam Centre', 'Tanjung Uban', 'Batam Ferry', 215000, '1 jam 15 menit', 75],
] as const

const ferryNames = [
  'Batam Centre → HarbourFront',
  'Sekupang → HarbourFront',
  'Batam Centre → Bandar Bentan Telani',
  'HarbourFront → Batam Centre',
  'Batam Centre → Stulang Laut',
  'Sekupang → Tanjung Pinang',
  'Batam Centre → HarbourFront (Eksekutif)',
  'Batam Centre → Tanjung Balai',
  'Sekupang → Stulang Laut',
  'Batam Centre → Tanjung Uban',
]

const ferryDescriptions = [
  'Feri langsung dengan kursi nyaman, area bagasi luas, dan check-in cepat.',
  'Keberangkatan siang dengan jadwal fleksibel, cocok untuk perjalanan bisnis sehari.',
  'Kapal modern dengan pemandangan laut terbuka, pilihan tepat untuk akhir pekan.',
  'Perjalanan pulang sore dengan waktu sandar yang terjadwal rapi.',
  'Rute langsung untuk belanja dan kuliner akhir pekan di seberang.',
  'Kapal cepat berpendingin ruangan menuju ibu kota Kepulauan Riau.',
  'Kelas eksekutif dengan ruang tunggu khusus, kursi legan, dan prioritas naik kapal.',
  'Rute baru ke Tanjung Balai dengan jadwal pagi setiap hari.',
  'Keberangkatan sore dengan kabin luas dan kafetaria di kapal.',
  'Pilihan hemat menuju Tanjung Uban dengan kapal cepat.',
]

const paketSpecs = [
  ['Bintan Weekend Escape 3H2M', 'Batam', 'Bintan', 1850000, '3 hari 2 malam', 4, 310],
  ['Singapura City Tour 2H1M', 'Batam', 'Singapura', 2450000, '2 hari 1 malam', 5, 480],
  ['Karimun Seafood Trip 1 Hari', 'Batam', 'Karimun', 950000, '1 hari', 2, 190],
  ['Batam Island Hopping 1 Hari', 'Batam', 'Kepulauan Batam', 780000, '1 hari', 1, 640],
  ['Singapura Universal Studios 1 Hari', 'Batam', 'Singapura', 1750000, '1 hari', 3, 890],
  ['Johor Premium Outlet 2H1M', 'Batam', 'Johor', 1350000, '2 hari 1 malam', 7, 220],
  ['Bintan Golf & Spa 3H2M', 'Batam', 'Bintan', 3250000, '3 hari 2 malam', 3, 140],
  ['Tanjung Pinang Heritage 2H1M', 'Batam', 'Tanjung Pinang', 1150000, '2 hari 1 malam', 6, 260],
  ['Bintan Lagoi Beach 2H1M', 'Batam', 'Bintan', 1650000, '2 hari 1 malam', 2, 350],
  ['Singapura Night Safari 2H1M', 'Batam', 'Singapura', 2650000, '2 hari 1 malam', 8, 210],
  ['Batam Spa & Culinary 1 Hari', 'Batam', 'Batam', 650000, '1 hari', 1, 180],
  ['Malaysia Legoland 2H1M', 'Batam', 'Johor', 2100000, '2 hari 1 malam', 9, 330],
] as const

const paketDescriptions = [
  'Paket akhir pekan lengkap dengan penginapan resor tepi pantai, transportasi, dan sarapan setiap hari.',
  'Marina Bay, Gardens by the Bay, dan pusat kuliner Singapura dalam paket dua hari terorganisir.',
  'Menikmati kuliner seafood segar dan wisata pantai bersama pemandu lokal.',
  'Keliling pulau kecil Batam dengan speedboat, snorkeling, dan makan siang di tepi pantai.',
  'Tiket masuk Universal Studios Singapura plus feri pulang-pergi dalam satu hari penuh.',
  'Belanja ke Johor Premium Outlet dengan hotel tengah kota dan transportasi PP.',
  'Liburan premium dengan satu sesi golf 18 hole, spa, dan resor bintang lima.',
  'Menjelajah warisan budaya Melayu di Tanjung Pinang dengan pemandu lokal.',
  'Menginap di kawasan Lagoi dengan pantai pribadi dan sarapan tepi laut.',
  'Night Safari Singapura ditambah city tour singkat dan hotel dekat Orchard.',
  'Paket relaksasi sehari dengan spa dua jam dan tur kuliner khas Batam.',
  'Liburan keluarga ke Legoland Malaysia dengan tiket masuk dan hotel.',
]

export const trips: Trip[] = [
  ...ferrySpecs.flatMap(([from, to, operator, price, duration, minutes], i) => [
    makeTrip(
      `TRP-${String(i * 2 + 1).padStart(3, '0')}`,
      'tiket',
      ferryNames[i],
      from,
      to,
      operator,
      price,
      duration,
      i % 10,
      7 + (i % 10),
      Math.round((4.3 + (i % 6) * 0.1) * 10) / 10,
      260 + i * 90,
      minutes,
      ferryDescriptions[i],
      i,
    ),
    makeTrip(
      `TRP-${String(i * 2 + 2).padStart(3, '0')}`,
      'tiket',
      `${to} → ${from}`,
      to,
      from,
      operator,
      price - 15000,
      duration,
      (i + 5) % 12,
      9 + (i % 9),
      Math.round((4.2 + (i % 5) * 0.1) * 10) / 10,
      180 + i * 70,
      minutes,
      `Rute balik dari ${to} ke ${from} dengan jadwal yang sama nyamannya.`,
      10 + i,
    ),
  ]),
  ...paketSpecs.map(([title, from, to, price, duration, nights, reviews], i) =>
    makeTrip(
      `TRP-P${String(i + 1).padStart(2, '0')}`,
      'paket',
      title,
      from,
      to,
      'Batam Travel',
      price,
      duration,
      (i % 14) + 2,
      6 + (i % 8),
      Math.round((4.3 + (i % 7) * 0.1) * 10) / 10,
      reviews,
      nights * 600,
      paketDescriptions[i],
      i,
    ),
  ),
]

const people: Passenger[] = [
  { id: 'PSG-001', name: 'Rudi Hartono', idNumber: '2171012345670001', birthDate: '1994-04-12' },
  { id: 'PSG-002', name: 'Siti Aminah', idNumber: '2171019876540002', birthDate: '1996-09-02' },
  { id: 'PSG-003', name: 'Nadia Putri', idNumber: '2171014567890003', birthDate: '2016-01-20' },
  { id: 'PSG-004', name: 'Bagus Pratama', idNumber: '2171011122330004', birthDate: '1988-06-17' },
  { id: 'PSG-005', name: 'Lina Marlina', idNumber: '2171012233440005', birthDate: '1991-12-05' },
  { id: 'PSG-006', name: 'Andi Wijaya', idNumber: '2171013344550006', birthDate: '1985-03-28' },
  { id: 'PSG-007', name: 'Maya Sari', idNumber: '2171014455660007', birthDate: '1999-08-14' },
  { id: 'PSG-008', name: 'Fajar Nugroho', idNumber: '2171015566770008', birthDate: '1992-02-11' },
]

const customerNames = [
  'Rudi Hartono',
  'Siti Aminah',
  'Bagus Pratama',
  'Lina Marlina',
  'Andi Wijaya',
  'Maya Sari',
  'Dewi Lestari',
  'Fajar Nugroho',
  'Putri Handayani',
  'Hendra Gunawan',
  'Rina Wulandari',
  'Yusuf Maulana',
  'Ayu Permata',
  'Bambang Sutrisno',
  'Citra Kirana',
  'Dimas Anggara',
  'Eka Suryani',
  'Galih Prasetyo',
  'Hana Fadhilah',
  'Indra Kusuma',
  'Joko Santoso',
  'Kartika Dewi',
  'Lukman Hakim',
  'Mira Andini',
]

const statusPattern: OrderStatus[] = [
  'menunggu-pembayaran',
  'dibayar',
  'dikonfirmasi',
  'selesai',
  'selesai',
  'selesai',
  'dibatalkan',
  'kedaluwarsa',
]

export const initialOrders: Order[] = Array.from({ length: 64 }, (_, i) => {
  const trip = trips[i % trips.length]
  const passengerCount = 1 + (i % 3)
  const createdAt = day(-i - 1, 7 + (i % 12))
  const status = statusPattern[i % statusPattern.length]
  const historyStatuses: OrderStatus[] = status === 'menunggu-pembayaran'
    ? ['menunggu-pembayaran']
    : status === 'kedaluwarsa' || status === 'dibatalkan'
      ? ['menunggu-pembayaran', status]
      : status === 'dibayar'
        ? ['menunggu-pembayaran', 'dibayar']
        : status === 'dikonfirmasi'
          ? ['menunggu-pembayaran', 'dibayar', 'dikonfirmasi']
          : ['menunggu-pembayaran', 'dibayar', 'dikonfirmasi', 'selesai']
  const buyerName = customerNames[i % customerNames.length]
  return {
    id: `BT-2026-${String(i + 1).padStart(4, '0')}`,
    tripId: trip.id,
    tripTitle: trip.title,
    type: trip.type,
    route: `${trip.from} → ${trip.to}`,
    departure: trip.departure,
    total: trip.price * passengerCount,
    customerId: `CST-${String((i % customerNames.length) + 1).padStart(3, '0')}`,
    customerName: buyerName,
    customerEmail: `${buyerName.toLowerCase().replace(/[^a-z]+/g, '.')}@${i % 3 === 0 ? 'gmail.com' : i % 3 === 1 ? 'yahoo.com' : 'outlook.com'}`,
    customerPhone: `08${String(1200000000 + i * 137).slice(0, 10)}`,
    status,
    statusHistory: historyStatuses.map((historyStatus, index) => ({
      status: historyStatus,
      at: new Date(new Date(createdAt).getTime() + index * 60 * 60 * 1000).toISOString(),
      actor: index === 0 ? 'Sistem' : historyStatus === 'dibayar' ? 'Pembayaran otomatis' : 'Admin Batam Travel',
    })),
    createdAt,
    passengers: people.slice(0, passengerCount),
  }
})

export const initialPassengers: Passenger[] = people.slice(0, 6)

export const customers: Customer[] = customerNames.map((name, i) => ({
  id: `CST-${String(i + 1).padStart(3, '0')}`,
  name,
  email: `${name.toLowerCase().replace(/[^a-z]+/g, '.')}@${i % 3 === 0 ? 'gmail.com' : i % 3 === 1 ? 'yahoo.com' : 'outlook.com'}`,
  orders: 1 + ((i * 3) % 9),
  joined: new Date(2025, 8 + (i % 4), 2 + ((i * 5) % 26)).toISOString().slice(0, 10),
}))

export const paymentGateways: PaymentGateway[] = [
  { id: 'PGW-001', provider: 'Midtrans', adapter: 'midtrans-snap', channel: 'Virtual Account', feeAmount: 4000, feePercent: 0, mode: 'production', active: true, apiKey: 'Mid-server-9f2c1a7b' },
  { id: 'PGW-002', provider: 'Xendit', adapter: 'xendit-invoice', channel: 'QRIS', feeAmount: 0, feePercent: 0.7, mode: 'production', active: true, apiKey: 'xnd_production_4c8e2d' },
  { id: 'PGW-003', provider: 'DOKU', adapter: 'doku-jokul', channel: 'Kartu kredit/debit', feeAmount: 0, feePercent: 2.9, mode: 'production', active: true, apiKey: 'doku-live-77a1f0' },
  { id: 'PGW-004', provider: 'Duitku', adapter: 'duitku-pop', channel: 'Virtual Account', feeAmount: 3500, feePercent: 0.9, mode: 'sandbox', active: false, apiKey: 'D0001-sandbox-2b9e' },
  { id: 'PGW-005', provider: 'Tripay', adapter: 'tripay-closed', channel: 'E-wallet', feeAmount: 0, feePercent: 1.5, mode: 'sandbox', active: false, apiKey: 'tripay-dev-5d3c8a' },
]

export const employees: Employee[] = [
  { id: 'EMP-001', name: 'Rangga Prasetya', position: 'Manajer Operasional', email: 'rangga@batamtravel.test' },
  { id: 'EMP-002', name: 'Siti Rahmawati', position: 'Customer Service', email: 'siti@batamtravel.test' },
  { id: 'EMP-003', name: 'Andi Pratama', position: 'Marketing', email: 'andi@batamtravel.test' },
  { id: 'EMP-004', name: 'Dewi Lestari', position: 'Finance', email: 'dewi@batamtravel.test' },
  { id: 'EMP-005', name: 'Bima Saputra', position: 'Ticketing Staff', email: 'bima@batamtravel.test' },
]

export const projects: Project[] = [
  {
    id: 'PRJ-001',
    name: 'Promo Liburan Akhir Tahun',
    description: 'Kampanye promo paket wisata dan tiket feri untuk musim liburan Desember.',
    status: 'berjalan',
    startDate: '2026-11-01',
    dueDate: '2026-12-31',
    leadId: 'EMP-003',
    reference: null,
  },
  {
    id: 'PRJ-002',
    name: 'Keberangkatan Bintan Weekend',
    description: 'Persiapan operasional paket Bintan Weekend Escape 3H2M.',
    status: 'berjalan',
    startDate: '2026-12-01',
    dueDate: '2026-12-22',
    leadId: 'EMP-001',
    reference: { type: 'trip', id: 'TRP-P01' },
  },
  {
    id: 'PRJ-003',
    name: 'Rekonsiliasi Pembayaran Desember',
    description: 'Cocokkan transaksi payment gateway dengan pesanan dan setoran pajak.',
    status: 'berjalan',
    startDate: '2026-12-01',
    dueDate: '2026-12-31',
    leadId: 'EMP-004',
    reference: { type: 'order', id: 'BT-2026-0002' },
  },
  {
    id: 'PRJ-004',
    name: 'Arsip Tiket Feri Q4',
    description: 'Digitalisasi dan penataan arsip tiket feri kuartal keempat.',
    status: 'selesai',
    startDate: '2026-10-01',
    dueDate: '2026-12-12',
    leadId: 'EMP-005',
    reference: { type: 'trip', id: 'TRP-001' },
  },
  {
    id: 'PRJ-005',
    name: 'Rencana Konten Januari',
    description: 'Kalender konten dan riset destinasi untuk bulan Januari.',
    status: 'perencanaan',
    startDate: '2026-12-20',
    dueDate: '2027-01-15',
    leadId: 'EMP-003',
    reference: null,
  },
]

export const tasks: ProjectTask[] = [
  { id: 'TSK-001', projectId: 'PRJ-001', title: 'Siapkan materi iklan Instagram', description: 'Buat 3 varian carousel dan copy singkat untuk promo Nataru, ukuran 1080x1350.', assigneeId: 'EMP-003', status: 'selesai', dueDate: '2026-12-05' },
  { id: 'TSK-002', projectId: 'PRJ-001', title: 'Tulis landing page promo', description: 'Headline, benefit, dan CTA untuk halaman promo liburan akhir tahun.', assigneeId: 'EMP-003', status: 'proses', dueDate: '2026-12-20' },
  { id: 'TSK-003', projectId: 'PRJ-001', title: 'Verifikasi kode promo di checkout', description: 'Uji kode NATARU10 di alur checkout, pastikan diskon terhitung benar.', assigneeId: 'EMP-002', status: 'belum', dueDate: '2026-12-22' },
  { id: 'TSK-004', projectId: 'PRJ-001', title: 'Hitung anggaran promo', description: 'Estimasi potongan harga dan dampaknya ke margin tiket feri.', assigneeId: 'EMP-004', status: 'belum', dueDate: '2026-12-24' },
  { id: 'TSK-005', projectId: 'PRJ-002', title: 'Cross-check daftar penumpang dengan operator', description: 'Cocokkan manifest peserta dengan data Bintan Resort Ferries.', assigneeId: 'EMP-005', status: 'selesai', dueDate: '2026-12-14' },
  { id: 'TSK-006', projectId: 'PRJ-002', title: 'Hubungi peserta untuk konfirmasi jadwal', description: 'Telepon atau WhatsApp semua peserta, catat yang belum konfirmasi.', assigneeId: 'EMP-002', status: 'proses', dueDate: '2026-12-19' },
  { id: 'TSK-007', projectId: 'PRJ-002', title: 'Terbitkan e-tiket Bintan Weekend', description: 'Kirim e-tiket ke email peserta setelah pembayaran lunas.', assigneeId: 'EMP-005', status: 'belum', dueDate: '2026-12-21' },
  { id: 'TSK-008', projectId: 'PRJ-002', title: 'Koordinasi check-in terminal', description: 'Siapkan meja check-in dan seragam tim di Batam Centre.', assigneeId: 'EMP-001', status: 'belum', dueDate: '2026-12-22' },
  { id: 'TSK-009', projectId: 'PRJ-003', title: 'Cocokkan mutasi gateway dengan pesanan', description: 'Cek selisih setoran Midtrans dan Xendit per tanggal transaksi.', assigneeId: 'EMP-004', status: 'proses', dueDate: '2026-12-18' },
  { id: 'TSK-010', projectId: 'PRJ-003', title: 'Tindak lanjuti pesanan kedaluwarsa', description: 'Verifikasi pesanan kedaluwarsa tidak memiliki pembayaran masuk.', assigneeId: 'EMP-002', status: 'belum', dueDate: '2026-12-23' },
  { id: 'TSK-011', projectId: 'PRJ-003', title: 'Setor laporan pajak transaksi', description: 'Rekap PPN transaksi Desember dan kirim ke konsultan pajak.', assigneeId: 'EMP-004', status: 'belum', dueDate: '2026-12-28' },
  { id: 'TSK-012', projectId: 'PRJ-004', title: 'Scan arsip tiket feri Q4', description: 'Scan semua bukti tiket fisik kuartal keempat ke folder arsip.', assigneeId: 'EMP-005', status: 'selesai', dueDate: '2026-12-10' },
  { id: 'TSK-013', projectId: 'PRJ-004', title: 'Rapikan penamaan file arsip', description: 'Pakai format YYYY-MM-DD_rute_nomor-tiket untuk semua berkas.', assigneeId: 'EMP-001', status: 'selesai', dueDate: '2026-12-11' },
  { id: 'TSK-014', projectId: 'PRJ-005', title: 'Susun kalender konten Januari', description: 'Tentukan tema mingguan dan jadwal posting untuk semua kanal.', assigneeId: 'EMP-003', status: 'belum', dueDate: '2027-01-05' },
  { id: 'TSK-015', projectId: 'PRJ-005', title: 'Riset tren destinasi akhir pekan', description: 'Kumpulkan 5 destinasi yang naik pencariannya dari data review pelanggan.', assigneeId: 'EMP-002', status: 'belum', dueDate: '2027-01-07' },
  { id: 'TSK-016', projectId: 'PRJ-005', title: 'Siapkan foto produk baru', description: 'Foto ulang 3 paket wisata dengan latar seragam.', assigneeId: 'EMP-003', status: 'belum', dueDate: '2027-01-10' },
]
