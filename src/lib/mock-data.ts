export interface Domain {
  id: string;
  name: string;
  price: number;
  currency: string;
  owner: string;
  category: string;
  length: number;
  listed: string;
  expires?: string;
  isAuction: boolean;
  highestBid?: number;
  bids?: number;
  views: number;
  featured: boolean;
  history: { event: string; price?: number; from: string; to?: string; date: string }[];
}

export const CATEGORIES = ["All", "Premium", "Short", "Numbers", "Dictionary", "Brandable", "Crypto"] as const;

export const MOCK_DOMAINS: Domain[] = [
  {
    id: "1",
    name: "protocol.kas",
    price: 15000,
    currency: "KAS",
    owner: "kaspa:qz7...x4f2",
    category: "Premium",
    length: 8,
    listed: "2026-03-01",
    isAuction: false,
    views: 1243,
    featured: true,
    history: [
      { event: "Listed", price: 15000, from: "kaspa:qz7...x4f2", date: "2026-03-01" },
      { event: "Registered", from: "kaspa:qz7...x4f2", date: "2025-11-15" },
    ],
  },
  {
    id: "2",
    name: "defi.kas",
    price: 25000,
    currency: "KAS",
    owner: "kaspa:qr3...m8k1",
    category: "Premium",
    length: 4,
    listed: "2026-02-20",
    isAuction: true,
    highestBid: 22000,
    bids: 7,
    views: 3891,
    featured: true,
    history: [
      { event: "Bid", price: 22000, from: "kaspa:qa1...b2c3", date: "2026-03-10" },
      { event: "Listed", price: 25000, from: "kaspa:qr3...m8k1", date: "2026-02-20" },
    ],
  },
  {
    id: "3",
    name: "wallet.kas",
    price: 18500,
    currency: "KAS",
    owner: "kaspa:qp9...n3v7",
    category: "Dictionary",
    length: 6,
    listed: "2026-03-05",
    isAuction: false,
    views: 2104,
    featured: true,
    history: [
      { event: "Listed", price: 18500, from: "kaspa:qp9...n3v7", date: "2026-03-05" },
    ],
  },
  {
    id: "4",
    name: "pay.kas",
    price: 32000,
    currency: "KAS",
    owner: "kaspa:qt5...j9w2",
    category: "Short",
    length: 3,
    listed: "2026-01-15",
    isAuction: false,
    views: 5672,
    featured: false,
    history: [
      { event: "Listed", price: 32000, from: "kaspa:qt5...j9w2", date: "2026-01-15" },
      { event: "Transfer", from: "kaspa:qm2...k4l8", to: "kaspa:qt5...j9w2", date: "2025-12-01" },
    ],
  },
  {
    id: "5",
    name: "nft.kas",
    price: 28000,
    currency: "KAS",
    owner: "kaspa:qk8...p1r6",
    category: "Crypto",
    length: 3,
    listed: "2026-02-28",
    isAuction: true,
    highestBid: 26500,
    bids: 12,
    views: 4210,
    featured: false,
    history: [
      { event: "Bid", price: 26500, from: "kaspa:qd4...e5f6", date: "2026-03-11" },
      { event: "Listed", price: 28000, from: "kaspa:qk8...p1r6", date: "2026-02-28" },
    ],
  },
  {
    id: "6",
    name: "moon.kas",
    price: 8500,
    currency: "KAS",
    owner: "kaspa:ql2...s7t4",
    category: "Brandable",
    length: 4,
    listed: "2026-03-08",
    isAuction: false,
    views: 987,
    featured: false,
    history: [
      { event: "Listed", price: 8500, from: "kaspa:ql2...s7t4", date: "2026-03-08" },
    ],
  },
  {
    id: "7",
    name: "1000.kas",
    price: 5150,
    currency: "KAS",
    owner: "kaspa:qn6...u2v9",
    category: "Numbers",
    length: 4,
    listed: "2026-03-10",
    isAuction: false,
    views: 432,
    featured: false,
    history: [
      { event: "Listed", price: 5150, from: "kaspa:qn6...u2v9", date: "2026-03-10" },
    ],
  },
  {
    id: "8",
    name: "exchange.kas",
    price: 12000,
    currency: "KAS",
    owner: "kaspa:qw3...y8z1",
    category: "Dictionary",
    length: 8,
    listed: "2026-03-02",
    isAuction: false,
    views: 1567,
    featured: false,
    history: [
      { event: "Listed", price: 12000, from: "kaspa:qw3...y8z1", date: "2026-03-02" },
    ],
  },
  {
    id: "9",
    name: "dao.kas",
    price: 20000,
    currency: "KAS",
    owner: "kaspa:qa4...b5c6",
    category: "Crypto",
    length: 3,
    listed: "2026-02-15",
    isAuction: true,
    highestBid: 19000,
    bids: 5,
    views: 2890,
    featured: true,
    history: [
      { event: "Bid", price: 19000, from: "kaspa:qf7...g8h9", date: "2026-03-09" },
      { event: "Listed", price: 20000, from: "kaspa:qa4...b5c6", date: "2026-02-15" },
    ],
  },
  {
    id: "10",
    name: "kaspa.kas",
    price: 100000,
    currency: "KAS",
    owner: "kaspa:qi1...j2k3",
    category: "Premium",
    length: 5,
    listed: "2026-01-01",
    isAuction: false,
    views: 12450,
    featured: true,
    history: [
      { event: "Listed", price: 100000, from: "kaspa:qi1...j2k3", date: "2026-01-01" },
      { event: "Registered", from: "kaspa:qi1...j2k3", date: "2025-06-01" },
    ],
  },
  {
    id: "11",
    name: "speed.kas",
    price: 9800,
    currency: "KAS",
    owner: "kaspa:ql4...m5n6",
    category: "Brandable",
    length: 5,
    listed: "2026-03-07",
    isAuction: false,
    views: 876,
    featured: false,
    history: [
      { event: "Listed", price: 9800, from: "kaspa:ql4...m5n6", date: "2026-03-07" },
    ],
  },
  {
    id: "12",
    name: "42.kas",
    price: 45000,
    currency: "KAS",
    owner: "kaspa:qo7...p8q9",
    category: "Numbers",
    length: 2,
    listed: "2026-02-10",
    isAuction: true,
    highestBid: 43000,
    bids: 9,
    views: 6780,
    featured: false,
    history: [
      { event: "Bid", price: 43000, from: "kaspa:qr1...s2t3", date: "2026-03-12" },
      { event: "Listed", price: 45000, from: "kaspa:qo7...p8q9", date: "2026-02-10" },
    ],
  },
];
