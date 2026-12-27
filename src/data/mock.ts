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

const DAY = 86400000
const baseToday = (() => {
  const d = new Date()
  d.setHours(0, 0, 0, 0)
  return d
})()
const dateOnly = (offset: number) =>
  (() => {
    const d = new Date(baseToday.getTime() + offset * DAY)
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
  })()
const day = (offset: number, hour: number) => new Date(baseToday.getTime() + offset * DAY + hour * 3600000).toISOString()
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
  ['Batam Centre', 'Tanjung Pinang', 'Pelni Express', 275000, '1 jam 50 menit', 110],
  ['Batam Centre', 'Karimun', 'Batam Fast Ferry', 295000, '2 jam 15 menit', 135],
  ['Sekupang', 'Tanjung Balai Karimun', 'Majestic Fast Ferry', 310000, '2 jam 30 menit', 150],
  ['HarbourFront, Singapura', 'Sekupang', 'Batam Fast Ferry', 390000, '1 jam 25 menit', 85],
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
  'Batam Centre → Tanjung Pinang',
  'Batam Centre → Karimun',
  'Sekupang → Tanjung Balai Karimun',
  'HarbourFront → Sekupang',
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
  'Kapal cepat menuju pusat kota Tanjung Pinang dengan jadwal pagi dan sore.',
  'Rute langsung ke Karimun dengan pilihan kursi ekonomi dan bisnis.',
  'Perjalanan sore dari Sekupang menuju pelabuhan Tanjung Balai Karimun.',
  'Rute pulang dari Singapura ke Sekupang dengan waktu tempuh singkat.',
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
  ['Karimun Coastal Escape 2H1M', 'Batam', 'Karimun', 1250000, '2 hari 1 malam', 2, 150],
  ['Johor City & Culinary 1 Hari', 'Batam', 'Johor', 980000, '1 hari', 1, 170],
  ['Dumai Seafood & River Tour 3H2M', 'Batam', 'Dumai', 1950000, '3 hari 2 malam', 5, 120],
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
  'Menginap di tepi pantai Karimun dengan tur pulau dan makan malam seafood.',
  'Jalan-jalan kuliner dan belanja singkat di Johor Bahru dalam satu hari.',
  'Menjelajah sungai Dumai, pasar ikan, dan kuliner khas pesisir Riau.',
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
      1 + ((i * 3) % 28),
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
      1 + ((i * 5 + 7) % 28),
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
      1 + ((i * 7) % 28),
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
  { id: 'PSG-009', name: 'Dewi Lestari', idNumber: '2171016677880009', birthDate: '1990-07-23' },
  { id: 'PSG-010', name: 'Hendra Gunawan', idNumber: '2171017788990010', birthDate: '1983-11-09' },
  { id: 'PSG-011', name: 'Putri Handayani', idNumber: '2171018899000011', birthDate: '1997-03-30' },
  { id: 'PSG-012', name: 'Yusuf Maulana', idNumber: '2171019900110012', birthDate: '1995-06-15' },
  { id: 'PSG-013', name: 'Rina Wulandari', idNumber: '2171011011120013', birthDate: '2000-10-21' },
  { id: 'PSG-014', name: 'Bambang Sutrisno', idNumber: '2171012122130014', birthDate: '1979-01-07' },
  { id: 'PSG-015', name: 'Citra Kirana', idNumber: '2171013233140015', birthDate: '1993-05-19' },
  { id: 'PSG-016', name: 'Dimas Anggara', idNumber: '2171014344150016', birthDate: '1989-09-26' },
  { id: 'PSG-017', name: 'Eka Suryani', idNumber: '2171015455160017', birthDate: '1998-12-03' },
  { id: 'PSG-018', name: 'Galih Prasetyo', idNumber: '2171016566170018', birthDate: '1987-04-08' },
  { id: 'PSG-019', name: 'Hana Fadhilah', idNumber: '2171017677180019', birthDate: '2002-02-14' },
  { id: 'PSG-020', name: 'Indra Kusuma', idNumber: '2171018788190020', birthDate: '1986-08-31' },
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
  'Nadia Safitri',
  'Oki Kurniawan',
  'Ratna Sari',
  'Surya Dharma',
  'Taufik Hidayat',
  'Umi Kalsum',
  'Vina Oktaviani',
  'Wahyu Setiawan',
  'Yanti Susanti',
  'Zainal Abidin',
  'Ahmad Fauzi',
  'Bella Anjani',
  'Candra Wijaya',
  'Dian Puspita',
  'Eko Prasetyo',
  'Fitri Handayani',
]

const emailDomains = ['gmail.com', 'yahoo.com', 'outlook.com', 'mail.com', 'icloud.com']
const emailFor = (name: string, i: number) =>
  `${name.toLowerCase().replace(/[^a-z]+/g, '.')}@${emailDomains[i % emailDomains.length]}`

const phonePrefixes = ['0812', '0813', '0821', '0822', '0852', '0857', '0878', '0896']

// Status mengikuti umur pesanan: yang baru belum tentu lunas, yang lama mayoritas selesai.
const orderStatus = (i: number): OrderStatus => {
  if (i < 4) return 'menunggu-pembayaran'
  if (i < 8) return i % 2 === 0 ? 'dibayar' : 'menunggu-pembayaran'
  if (i < 20) return i % 4 === 0 ? 'menunggu-pembayaran' : i % 4 === 1 ? 'dibayar' : 'dikonfirmasi'
  if (i % 11 === 0) return 'dibatalkan'
  if (i % 13 === 0) return 'kedaluwarsa'
  return 'selesai'
}

const popularTripIds = ['TRP-001', 'TRP-003', 'TRP-005', 'TRP-007', 'TRP-P01', 'TRP-P04', 'TRP-P05', 'TRP-P10']
const popularTrips = popularTripIds.map((id) => trips.find((trip) => trip.id === id)!)

// 30% pesanan jatuh ke rute/paket populer, sisanya tersebar ke semua produk.
const pickTrip = (i: number) => {
  const slot = (i * 11) % 100
  if (slot < 30) return popularTrips[slot % popularTrips.length]
  return trips[(i * 7 + 1) % trips.length]
}

export const initialOrders: Order[] = Array.from({ length: 120 }, (_, i) => {
  const trip = pickTrip(i)
  const passengerCount = 1 + ((i * 5) % 4)
  const createdAt = new Date(
    new Date(day(-Math.floor(i * 0.75) - 1, 7 + ((i * 5) % 12))).getTime() + ((i * 17) % 60) * 60000,
  ).toISOString()
  const status = orderStatus(i)
  const historyStatuses: OrderStatus[] = status === 'menunggu-pembayaran'
    ? ['menunggu-pembayaran']
    : status === 'kedaluwarsa' || status === 'dibatalkan'
      ? ['menunggu-pembayaran', status]
      : status === 'dibayar'
        ? ['menunggu-pembayaran', 'dibayar']
        : status === 'dikonfirmasi'
          ? ['menunggu-pembayaran', 'dibayar', 'dikonfirmasi']
          : ['menunggu-pembayaran', 'dibayar', 'dikonfirmasi', 'selesai']
  const customerIndex = (i * 7 + 2) % customerNames.length
  const buyerName = customerNames[customerIndex]
  return {
    id: `BT-2026-${String(i + 1).padStart(4, '0')}`,
    tripId: trip.id,
    tripTitle: trip.title,
    type: trip.type,
    route: `${trip.from} → ${trip.to}`,
    departure: trip.departure,
    total: trip.price * passengerCount,
    customerId: `CST-${String(customerIndex + 1).padStart(3, '0')}`,
    customerName: buyerName,
    customerEmail: emailFor(buyerName, customerIndex),
    customerPhone: `${phonePrefixes[i % phonePrefixes.length]}${String(10000000 + ((i * 3571) % 89999999)).slice(0, 8)}`,
    status,
    statusHistory: historyStatuses.map((historyStatus, index) => ({
      status: historyStatus,
      at: new Date(new Date(createdAt).getTime() + index * (3 + (i % 6)) * 60 * 60 * 1000).toISOString(),
      actor: index === 0 ? 'Sistem' : historyStatus === 'dibayar' ? 'Pembayaran otomatis' : 'Admin Batam Travel',
    })),
    createdAt,
    passengers: Array.from({ length: passengerCount }, (_, k) => ({
      ...people[(i * 3 + k) % people.length],
    })),
  }
})

export const initialPassengers: Passenger[] = people.slice(0, 6)

export const customers: Customer[] = customerNames.map((name, i) => {
  const id = `CST-${String(i + 1).padStart(3, '0')}`
  const own = initialOrders.filter((o) => o.customerId === id)
  const earliest = own.reduce((min, o) => (o.createdAt < min ? o.createdAt : min), own[0]?.createdAt ?? '')
  const joined = earliest
    ? new Date(new Date(earliest).getTime() - (((i * 37) % 240) + 14) * 86400000).toISOString().slice(0, 10)
    : '2025-09-01'
  return { id, name, email: emailFor(name, i), orders: own.length, joined }
})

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
  { id: 'EMP-006', name: 'Rina Kusuma', position: 'HR & GA', email: 'rina@batamtravel.test' },
  { id: 'EMP-007', name: 'Yogi Firmansyah', position: 'Sales Manager', email: 'yogi@batamtravel.test' },
  { id: 'EMP-008', name: 'Nabila Putri', position: 'Content Creator', email: 'nabila@batamtravel.test' },
]

export const projects: Project[] = [
  {
    id: 'PRJ-001',
    name: 'Promo Liburan Akhir Tahun',
    description: 'Kampanye promo paket wisata dan tiket feri untuk musim liburan Desember.',
    status: 'berjalan',
    startDate: dateOnly(-30),
    dueDate: dateOnly(10),
    leadId: 'EMP-003',
    reference: null,
  },
  {
    id: 'PRJ-002',
    name: 'Keberangkatan Bintan Weekend',
    description: 'Persiapan operasional paket Bintan Weekend Escape 3H2M.',
    status: 'berjalan',
    startDate: dateOnly(-14),
    dueDate: dateOnly(2),
    leadId: 'EMP-001',
    reference: { type: 'trip', id: 'TRP-P01' },
  },
  {
    id: 'PRJ-003',
    name: 'Rekonsiliasi Pembayaran Desember',
    description: 'Cocokkan transaksi payment gateway dengan pesanan dan setoran pajak.',
    status: 'berjalan',
    startDate: dateOnly(-10),
    dueDate: dateOnly(8),
    leadId: 'EMP-004',
    reference: { type: 'order', id: 'BT-2026-0002' },
  },
  {
    id: 'PRJ-004',
    name: 'Arsip Tiket Feri Q4',
    description: 'Digitalisasi dan penataan arsip tiket feri kuartal keempat.',
    status: 'selesai',
    startDate: dateOnly(-45),
    dueDate: dateOnly(-10),
    leadId: 'EMP-005',
    reference: { type: 'trip', id: 'TRP-001' },
  },
  {
    id: 'PRJ-005',
    name: 'Rencana Konten Januari',
    description: 'Kalender konten dan riset destinasi untuk bulan Januari.',
    status: 'perencanaan',
    startDate: dateOnly(-2),
    dueDate: dateOnly(20),
    leadId: 'EMP-003',
    reference: null,
  },
  {
    id: 'PRJ-006',
    name: 'Peluncuran Rute Karimun & Tanjung Pinang',
    description: 'Perkenalan rute feri baru ke Karimun dan Tanjung Pinang ke agen dan pelanggan.',
    status: 'berjalan',
    startDate: dateOnly(-5),
    dueDate: dateOnly(26),
    leadId: 'EMP-007',
    reference: { type: 'trip', id: 'TRP-021' },
  },
  {
    id: 'PRJ-007',
    name: 'Audit Kepuasan Pelanggan Q4',
    description: 'Kumpulkan dan analisis feedback pelanggan kuartal keempat untuk perbaikan layanan.',
    status: 'selesai',
    startDate: dateOnly(-30),
    dueDate: dateOnly(-2),
    leadId: 'EMP-002',
    reference: null,
  },
  {
    id: 'PRJ-008',
    name: 'Onboarding Mitra Hotel Bintan',
    description: 'Kerja sama paket menginap dengan hotel mitra di kawasan Lagoi dan sekitarnya.',
    status: 'perencanaan',
    startDate: dateOnly(0),
    dueDate: dateOnly(35),
    leadId: 'EMP-007',
    reference: { type: 'trip', id: 'TRP-P01' },
  },
]

export const tasks: ProjectTask[] = [
  { id: 'TSK-001', projectId: 'PRJ-001', title: 'Siapkan materi iklan Instagram', description: 'Buat 3 varian carousel dan copy singkat untuk promo Nataru, ukuran 1080x1350.', assigneeId: 'EMP-003', status: 'selesai', dueDate: dateOnly(-20) },
  { id: 'TSK-002', projectId: 'PRJ-001', title: 'Tulis landing page promo', description: 'Headline, benefit, dan CTA untuk halaman promo liburan akhir tahun.', assigneeId: 'EMP-003', status: 'proses', dueDate: dateOnly(-1) },
  { id: 'TSK-003', projectId: 'PRJ-001', title: 'Verifikasi kode promo di checkout', description: 'Uji kode NATARU10 di alur checkout, pastikan diskon terhitung benar.', assigneeId: 'EMP-002', status: 'belum', dueDate: dateOnly(1) },
  { id: 'TSK-004', projectId: 'PRJ-001', title: 'Hitung anggaran promo', description: 'Estimasi potongan harga dan dampaknya ke margin tiket feri.', assigneeId: 'EMP-004', status: 'belum', dueDate: dateOnly(3) },
  { id: 'TSK-005', projectId: 'PRJ-002', title: 'Cross-check daftar penumpang dengan operator', description: 'Cocokkan manifest peserta dengan data Bintan Resort Ferries.', assigneeId: 'EMP-005', status: 'selesai', dueDate: dateOnly(-12) },
  { id: 'TSK-006', projectId: 'PRJ-002', title: 'Hubungi peserta untuk konfirmasi jadwal', description: 'Telepon atau WhatsApp semua peserta, catat yang belum konfirmasi.', assigneeId: 'EMP-002', status: 'proses', dueDate: dateOnly(-5) },
  { id: 'TSK-007', projectId: 'PRJ-002', title: 'Terbitkan e-tiket Bintan Weekend', description: 'Kirim e-tiket ke email peserta setelah pembayaran lunas.', assigneeId: 'EMP-005', status: 'belum', dueDate: dateOnly(2) },
  { id: 'TSK-008', projectId: 'PRJ-002', title: 'Koordinasi check-in terminal', description: 'Siapkan meja check-in dan seragam tim di Batam Centre.', assigneeId: 'EMP-001', status: 'belum', dueDate: dateOnly(4) },
  { id: 'TSK-009', projectId: 'PRJ-003', title: 'Cocokkan mutasi gateway dengan pesanan', description: 'Cek selisih setoran Midtrans dan Xendit per tanggal transaksi.', assigneeId: 'EMP-004', status: 'proses', dueDate: dateOnly(-3) },
  { id: 'TSK-010', projectId: 'PRJ-003', title: 'Tindak lanjuti pesanan kedaluwarsa', description: 'Verifikasi pesanan kedaluwarsa tidak memiliki pembayaran masuk.', assigneeId: 'EMP-002', status: 'belum', dueDate: dateOnly(1) },
  { id: 'TSK-011', projectId: 'PRJ-003', title: 'Setor laporan pajak transaksi', description: 'Rekap PPN transaksi Desember dan kirim ke konsultan pajak.', assigneeId: 'EMP-004', status: 'belum', dueDate: dateOnly(6) },
  { id: 'TSK-012', projectId: 'PRJ-004', title: 'Scan arsip tiket feri Q4', description: 'Scan semua bukti tiket fisik kuartal keempat ke folder arsip.', assigneeId: 'EMP-005', status: 'selesai', dueDate: dateOnly(-15) },
  { id: 'TSK-013', projectId: 'PRJ-004', title: 'Rapikan penamaan file arsip', description: 'Pakai format YYYY-MM-DD_rute_nomor-tiket untuk semua berkas.', assigneeId: 'EMP-001', status: 'selesai', dueDate: dateOnly(-14) },
  { id: 'TSK-014', projectId: 'PRJ-005', title: 'Susun kalender konten Januari', description: 'Tentukan tema mingguan dan jadwal posting untuk semua kanal.', assigneeId: 'EMP-003', status: 'belum', dueDate: dateOnly(10) },
  { id: 'TSK-015', projectId: 'PRJ-005', title: 'Riset tren destinasi akhir pekan', description: 'Kumpulkan 5 destinasi yang naik pencariannya dari data review pelanggan.', assigneeId: 'EMP-002', status: 'belum', dueDate: dateOnly(12) },
  { id: 'TSK-016', projectId: 'PRJ-005', title: 'Siapkan foto produk baru', description: 'Foto ulang 3 paket wisata dengan latar seragam.', assigneeId: 'EMP-003', status: 'belum', dueDate: dateOnly(15) },
  { id: 'TSK-017', projectId: 'PRJ-006', title: 'Siapkan jadwal keberangkatan rute Karimun', description: 'Finalkan jam berangkat dan durasi tempuh untuk rute baru.', assigneeId: 'EMP-001', status: 'proses', dueDate: dateOnly(2) },
  { id: 'TSK-018', projectId: 'PRJ-006', title: 'Koordinasi agen tiket Tanjung Pinang', description: 'Kirim rincian rute dan komisi ke agen tiket mitra di Tanjung Pinang.', assigneeId: 'EMP-007', status: 'belum', dueDate: dateOnly(7) },
  { id: 'TSK-019', projectId: 'PRJ-006', title: 'Publikasikan rute baru di media sosial', description: 'Siapkan unggahan teaser dan jadwal perkenalan rute baru.', assigneeId: 'EMP-008', status: 'belum', dueDate: dateOnly(10) },
  { id: 'TSK-020', projectId: 'PRJ-006', title: 'Uji pemesanan rute baru di checkout', description: 'Pastikan rute Karimun muncul di pencarian dan bisa dipesan sampai pembayaran.', assigneeId: 'EMP-002', status: 'belum', dueDate: dateOnly(12) },
  { id: 'TSK-021', projectId: 'PRJ-007', title: 'Susun kuesioner kepuasan pelanggan', description: 'Buat 10 pertanyaan singkat tentang pengalaman pemesanan dan perjalanan.', assigneeId: 'EMP-002', status: 'selesai', dueDate: dateOnly(-18) },
  { id: 'TSK-022', projectId: 'PRJ-007', title: 'Analisis keluhan pelanggan Q4', description: 'Kelompokkan tiket keluhan berdasarkan tema dan hitung frekuensinya.', assigneeId: 'EMP-006', status: 'selesai', dueDate: dateOnly(-10) },
  { id: 'TSK-023', projectId: 'PRJ-007', title: 'Buat laporan rekomendasi perbaikan layanan', description: 'Rangkum temuan audit dan usulan perbaikan untuk tiap kanal layanan.', assigneeId: 'EMP-001', status: 'selesai', dueDate: dateOnly(-6) },
  { id: 'TSK-024', projectId: 'PRJ-007', title: 'Presentasi hasil audit ke manajemen', description: 'Siapkan slide ringkas dan paparkan hasil audit di rapat bulanan.', assigneeId: 'EMP-004', status: 'selesai', dueDate: dateOnly(-4) },
  { id: 'TSK-025', projectId: 'PRJ-008', title: 'Daftar hotel mitra di kawasan Lagoi', description: 'Kumpulkan daftar hotel dan kontak sales yang berpotensi diajak kerja sama.', assigneeId: 'EMP-007', status: 'selesai', dueDate: dateOnly(-2) },
  { id: 'TSK-026', projectId: 'PRJ-008', title: 'Siapkan skema komisi mitra hotel', description: 'Hitung persentase komisi dan ketentuan pembayaran untuk hotel mitra.', assigneeId: 'EMP-004', status: 'proses', dueDate: dateOnly(4) },
  { id: 'TSK-027', projectId: 'PRJ-008', title: 'Buat materi presentasi kerja sama', description: 'Susun deck keunggulan paket dan jangkauan pelanggan Batam Travel.', assigneeId: 'EMP-008', status: 'belum', dueDate: dateOnly(9) },
  { id: 'TSK-028', projectId: 'PRJ-008', title: 'Jadwalkan kunjungan ke hotel mitra', description: 'Atur jadwal kunjungan dan tim yang akan hadir ke tiap hotel.', assigneeId: 'EMP-001', status: 'belum', dueDate: dateOnly(14) },
  { id: 'TSK-029', projectId: 'PRJ-001', title: 'Siapkan email blast promo Nataru', description: 'Susun subjek, isi email, dan segmen pelanggan untuk kampanye promo.', assigneeId: 'EMP-008', status: 'proses', dueDate: dateOnly(-2) },
  { id: 'TSK-030', projectId: 'PRJ-001', title: 'Evaluasi performa kode promo', description: 'Bandingkan jumlah pemakaian tiap kode promo dan dampaknya ke penjualan.', assigneeId: 'EMP-004', status: 'belum', dueDate: dateOnly(5) },
  { id: 'TSK-031', projectId: 'PRJ-002', title: 'Konfirmasi ketersediaan kursi ke operator', description: 'Pastikan jumlah kursi yang dipesan sesuai manifest sebelum keberangkatan.', assigneeId: 'EMP-005', status: 'selesai', dueDate: dateOnly(-13) },
  { id: 'TSK-032', projectId: 'PRJ-002', title: 'Briefing tim check-in keberangkatan', description: 'Bagi tugas petugas check-in dan siapkan daftar peserta per kelompok.', assigneeId: 'EMP-007', status: 'proses', dueDate: dateOnly(1) },
  { id: 'TSK-033', projectId: 'PRJ-003', title: 'Rekonsiliasi transaksi QRIS Xendit', description: 'Cocokkan pembayaran QRIS yang masuk dengan status pesanan terkait.', assigneeId: 'EMP-004', status: 'selesai', dueDate: dateOnly(-9) },
  { id: 'TSK-034', projectId: 'PRJ-003', title: 'Laporan arus kas bulanan', description: 'Rekap pemasukan dan pengeluaran operasional bulan Desember.', assigneeId: 'EMP-006', status: 'belum', dueDate: dateOnly(8) },
  { id: 'TSK-035', projectId: 'PRJ-004', title: 'Verifikasi arsip digital dengan fisik', description: 'Cek sampel arsip hasil scan terhadap tiket fisik aslinya.', assigneeId: 'EMP-005', status: 'selesai', dueDate: dateOnly(-16) },
  { id: 'TSK-036', projectId: 'PRJ-005', title: 'Rencana konten video reels Januari', description: 'Tentukan ide dan jadwal produksi video pendek untuk kanal media sosial.', assigneeId: 'EMP-008', status: 'belum', dueDate: dateOnly(11) },
]
