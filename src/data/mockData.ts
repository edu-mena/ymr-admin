export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  role: "admin" | "manager" | "buyer" | "supplier";
  status: "active" | "inactive" | "pending";
  lastLogin: string;
  avatar: string;
  totalOrders: number;
  totalRFQs: number;
  totalSpent: number;
  joinDate: string;
}

export interface Product {
  id: string;
  name: string;
  code: string;
  model: string;
  description: string;
  price: number;
  stock_quantity: number;
  is_active: boolean;
  subcategory_id: string;
  brand_id: string;
  category_id: string;
  brand_name?: string;
  category: string;
  brand: string;
  stock: number;
  status: "active" | "inactive" | "draft";
  image: string;
  sku: string;
}

export interface Order {
  id: string;
  customer: string;
  date: string;
  total: number;
  status: "pending" | "processing" | "completed" | "cancelled";
  items: { name: string; qty: number; price: number }[];
}

export interface RFQ {
  id: string;
  customer: string;
  date: string;
  status: "new" | "pending" | "quoted" | "accepted" | "rejected";
  unread: boolean;
  products: string[];
  message: string;
}

export interface Message {
  id: string;
  from: string;
  subject: string;
  preview: string;
  date: string;
  read: boolean;
  thread: { sender: string; text: string; date: string }[];
}

export const users: User[] = [
  { id: "u1", name: "Sarah Chen", email: "sarah@techcorp.io", phone: "+1 555-0101", company: "TechCorp", role: "admin", status: "active", lastLogin: "2024-03-15 09:30", avatar: "SC", totalOrders: 45, totalRFQs: 12, totalSpent: 125000, joinDate: "2023-01-15" },
  { id: "u2", name: "Marcus Johnson", email: "marcus@supplyhub.com", phone: "+1 555-0102", company: "SupplyHub", role: "supplier", status: "active", lastLogin: "2024-03-14 16:45", avatar: "MJ", totalOrders: 0, totalRFQs: 34, totalSpent: 0, joinDate: "2023-03-22" },
  { id: "u3", name: "Elena Rodriguez", email: "elena@buildpro.net", phone: "+1 555-0103", company: "BuildPro", role: "buyer", status: "active", lastLogin: "2024-03-15 11:20", avatar: "ER", totalOrders: 28, totalRFQs: 8, totalSpent: 67500, joinDate: "2023-05-10" },
  { id: "u4", name: "James Wilson", email: "james@acmeinc.com", phone: "+1 555-0104", company: "Acme Inc", role: "manager", status: "inactive", lastLogin: "2024-02-28 14:00", avatar: "JW", totalOrders: 15, totalRFQs: 5, totalSpent: 42000, joinDate: "2023-02-18" },
  { id: "u5", name: "Priya Patel", email: "priya@globalparts.co", phone: "+1 555-0105", company: "GlobalParts", role: "buyer", status: "active", lastLogin: "2024-03-15 08:15", avatar: "PP", totalOrders: 62, totalRFQs: 19, totalSpent: 189000, joinDate: "2022-11-05" },
  { id: "u6", name: "David Kim", email: "david@metatech.io", phone: "+1 555-0106", company: "MetaTech", role: "supplier", status: "pending", lastLogin: "2024-03-10 10:30", avatar: "DK", totalOrders: 0, totalRFQs: 7, totalSpent: 0, joinDate: "2024-01-20" },
  { id: "u7", name: "Lisa Thompson", email: "lisa@steelworks.com", phone: "+1 555-0107", company: "SteelWorks", role: "buyer", status: "active", lastLogin: "2024-03-14 13:55", avatar: "LT", totalOrders: 33, totalRFQs: 11, totalSpent: 95000, joinDate: "2023-04-12" },
  { id: "u8", name: "Ahmed Hassan", email: "ahmed@nexgen.co", phone: "+1 555-0108", company: "NexGen", role: "manager", status: "active", lastLogin: "2024-03-13 17:20", avatar: "AH", totalOrders: 20, totalRFQs: 6, totalSpent: 58000, joinDate: "2023-06-30" },
  { id: "u9", name: "Maria Santos", email: "maria@primesupply.com", phone: "+1 555-0109", company: "PrimeSupply", role: "supplier", status: "active", lastLogin: "2024-03-15 07:45", avatar: "MS", totalOrders: 0, totalRFQs: 22, totalSpent: 0, joinDate: "2023-08-14" },
  { id: "u10", name: "Tom Baker", email: "tom@craftco.net", phone: "+1 555-0110", company: "CraftCo", role: "buyer", status: "inactive", lastLogin: "2024-01-15 12:00", avatar: "TB", totalOrders: 8, totalRFQs: 3, totalSpent: 21000, joinDate: "2023-09-01" },
  { id: "u11", name: "Nina Volkov", email: "nina@europarts.eu", phone: "+44 555-0111", company: "EuroParts", role: "buyer", status: "active", lastLogin: "2024-03-15 14:30", avatar: "NV", totalOrders: 41, totalRFQs: 15, totalSpent: 112000, joinDate: "2023-01-28" },
  { id: "u12", name: "Carlos Mendez", email: "carlos@latamsupply.co", phone: "+52 555-0112", company: "LatamSupply", role: "supplier", status: "active", lastLogin: "2024-03-14 09:10", avatar: "CM", totalOrders: 0, totalRFQs: 18, totalSpent: 0, joinDate: "2023-07-15" },
];

export const products: Product[] = [
  { id: "p1", name: "Industrial Hydraulic Pump", category: "Machinery", brand: "HydroMax", price: 2450, stock: 34, status: "active", image: "🔧", sku: "HM-001" },
  { id: "p2", name: "Stainless Steel Bearings (Set)", category: "Components", brand: "BearingPro", price: 189, stock: 520, status: "active", image: "⚙️", sku: "BP-042" },
  { id: "p3", name: "LED Panel Light 600x600", category: "Electrical", brand: "LumiTech", price: 85, stock: 0, status: "inactive", image: "💡", sku: "LT-220" },
  { id: "p4", name: "Safety Helmet Class A", category: "Safety", brand: "SafeGuard", price: 45, stock: 200, status: "active", image: "⛑️", sku: "SG-101" },
  { id: "p5", name: "Precision CNC Router", category: "Machinery", brand: "CutMaster", price: 18500, stock: 5, status: "active", image: "🏭", sku: "CM-500" },
  { id: "p6", name: "Copper Cable 10mm (100m)", category: "Electrical", brand: "WirePro", price: 320, stock: 89, status: "active", image: "🔌", sku: "WP-310" },
  { id: "p7", name: "Pneumatic Drill Set", category: "Tools", brand: "AirForce", price: 750, stock: 42, status: "active", image: "🔨", sku: "AF-075" },
  { id: "p8", name: "Chemical Resistant Gloves", category: "Safety", brand: "SafeGuard", price: 28, stock: 1500, status: "active", image: "🧤", sku: "SG-205" },
  { id: "p9", name: "Industrial Air Compressor", category: "Machinery", brand: "CompressX", price: 4200, stock: 12, status: "active", image: "🌀", sku: "CX-800" },
  { id: "p10", name: "Smart Sensor Module IoT", category: "Electronics", brand: "SenseNet", price: 155, stock: 8, status: "draft", image: "📡", sku: "SN-400" },
];

export const orders: Order[] = [
  { id: "ORD-001", customer: "TechCorp", date: "2024-03-15", total: 12500, status: "completed", items: [{ name: "Industrial Hydraulic Pump", qty: 5, price: 2450 }, { name: "Safety Helmet Class A", qty: 5, price: 45 }] },
  { id: "ORD-002", customer: "BuildPro", date: "2024-03-14", total: 8750, status: "processing", items: [{ name: "Copper Cable 10mm", qty: 20, price: 320 }, { name: "Pneumatic Drill Set", qty: 3, price: 750 }] },
  { id: "ORD-003", customer: "GlobalParts", date: "2024-03-14", total: 18500, status: "pending", items: [{ name: "Precision CNC Router", qty: 1, price: 18500 }] },
  { id: "ORD-004", customer: "CraftCo", date: "2024-03-13", total: 945, status: "completed", items: [{ name: "Stainless Steel Bearings", qty: 5, price: 189 }] },
  { id: "ORD-005", customer: "EuroParts", date: "2024-03-13", total: 4200, status: "processing", items: [{ name: "Industrial Air Compressor", qty: 1, price: 4200 }] },
  { id: "ORD-006", customer: "Acme Inc", date: "2024-03-12", total: 2800, status: "cancelled", items: [{ name: "Chemical Resistant Gloves", qty: 100, price: 28 }] },
  { id: "ORD-007", customer: "TechCorp", date: "2024-03-12", total: 6400, status: "completed", items: [{ name: "Copper Cable 10mm", qty: 20, price: 320 }] },
  { id: "ORD-008", customer: "SteelWorks", date: "2024-03-11", total: 3150, status: "pending", items: [{ name: "Pneumatic Drill Set", qty: 3, price: 750 }, { name: "Safety Helmet Class A", qty: 15, price: 45 }] },
];

export const rfqs: RFQ[] = [
  { id: "RFQ-001", customer: "TechCorp", date: "2024-03-15", status: "new", unread: true, products: ["CNC Router", "Air Compressor"], message: "We need a quote for bulk machinery purchase for our new facility." },
  { id: "RFQ-002", customer: "BuildPro", date: "2024-03-14", status: "quoted", unread: false, products: ["Safety Equipment Bundle"], message: "Looking for safety equipment for 200 workers." },
  { id: "RFQ-003", customer: "GlobalParts", date: "2024-03-14", status: "pending", unread: true, products: ["Hydraulic Pumps", "Bearings"], message: "Need pricing for annual supply contract." },
  { id: "RFQ-004", customer: "EuroParts", date: "2024-03-13", status: "accepted", unread: false, products: ["Electrical Components"], message: "Confirmed order based on your quote RFQ-004." },
  { id: "RFQ-005", customer: "CraftCo", date: "2024-03-12", status: "rejected", unread: false, products: ["Custom Parts"], message: "Budget constraints, will revisit next quarter." },
  { id: "RFQ-006", customer: "NexGen", date: "2024-03-15", status: "new", unread: true, products: ["IoT Sensors", "Cable"], message: "Need quote for smart factory setup components." },
];

export const messages: Message[] = [
  { id: "m1", from: "Sarah Chen", subject: "Order ORD-001 Update", preview: "The hydraulic pumps have been shipped...", date: "2024-03-15 09:30", read: false, thread: [
    { sender: "Sarah Chen", text: "Hi, I wanted to check on the status of our hydraulic pump order. When can we expect delivery?", date: "2024-03-15 09:30" },
    { sender: "You", text: "Hi Sarah, the order has been processed and shipped today. Tracking number: TRK-88421. Expected delivery: March 18.", date: "2024-03-15 10:15" },
    { sender: "Sarah Chen", text: "Thank you for the quick response! We'll prepare the receiving dock.", date: "2024-03-15 10:45" },
  ]},
  { id: "m2", from: "Marcus Johnson", subject: "New Product Catalog", preview: "We've updated our product line for Q2...", date: "2024-03-14 16:00", read: false, thread: [
    { sender: "Marcus Johnson", text: "We've updated our product line for Q2. Attached is the new catalog with pricing.", date: "2024-03-14 16:00" },
  ]},
  { id: "m3", from: "Elena Rodriguez", subject: "RFQ Follow-up", preview: "Following up on our quotation request...", date: "2024-03-14 11:20", read: true, thread: [
    { sender: "Elena Rodriguez", text: "Following up on our quotation request from last week. Have you had a chance to review?", date: "2024-03-14 11:20" },
    { sender: "You", text: "Hi Elena, we're finalizing the pricing. You should receive the quote by end of day tomorrow.", date: "2024-03-14 14:00" },
  ]},
  { id: "m4", from: "Priya Patel", subject: "Bulk Discount Inquiry", preview: "We're planning a large order and would like...", date: "2024-03-13 15:30", read: true, thread: [
    { sender: "Priya Patel", text: "We're planning a large order and would like to discuss volume discounts for bearings and pumps.", date: "2024-03-13 15:30" },
  ]},
  { id: "m5", from: "David Kim", subject: "Partnership Proposal", preview: "MetaTech would like to explore a distribution...", date: "2024-03-12 10:00", read: true, thread: [
    { sender: "David Kim", text: "MetaTech would like to explore a distribution partnership for IoT sensors in the Asia-Pacific region.", date: "2024-03-12 10:00" },
  ]},
];

export const recentActivities = [
  { id: 1, action: "New order placed", detail: "ORD-008 by SteelWorks", time: "2 min ago", type: "order" as const },
  { id: 2, action: "RFQ submitted", detail: "RFQ-006 by NexGen", time: "15 min ago", type: "rfq" as const },
  { id: 3, action: "User registered", detail: "Carlos Mendez - LatamSupply", time: "1 hour ago", type: "user" as const },
  { id: 4, action: "Order completed", detail: "ORD-001 for TechCorp", time: "2 hours ago", type: "order" as const },
  { id: 5, action: "Product updated", detail: "Smart Sensor Module IoT", time: "3 hours ago", type: "product" as const },
  { id: 6, action: "RFQ accepted", detail: "RFQ-004 by EuroParts", time: "5 hours ago", type: "rfq" as const },
];

export const alerts = [
  { id: 1, type: "warning" as const, message: "LED Panel Light 600x600 is out of stock", time: "1 hour ago" },
  { id: 2, type: "info" as const, message: "3 new RFQs pending review", time: "2 hours ago" },
  { id: 3, type: "warning" as const, message: "Smart Sensor Module IoT - low stock (8 units)", time: "3 hours ago" },
  { id: 4, type: "error" as const, message: "Order ORD-006 was cancelled by Acme Inc", time: "Yesterday" },
];

export const chartVisitsData = Array.from({ length: 30 }, (_, i) => ({
  day: `Mar ${i + 1}`,
  visits: Math.floor(Math.random() * 800 + 200),
  unique: Math.floor(Math.random() * 500 + 100),
}));

export const chartOrderStatusData = [
  { name: "Completed", value: 45, fill: "hsl(152 60% 42%)" },
  { name: "Processing", value: 25, fill: "hsl(215 90% 52%)" },
  { name: "Pending", value: 20, fill: "hsl(38 92% 50%)" },
  { name: "Cancelled", value: 10, fill: "hsl(0 72% 56%)" },
];

export const chartSalesData = [
  { month: "Oct", sales: 42000 },
  { month: "Nov", sales: 55000 },
  { month: "Dec", sales: 48000 },
  { month: "Jan", sales: 61000 },
  { month: "Feb", sales: 53000 },
  { month: "Mar", sales: 72000 },
];

export const topProducts = [
  { name: "Industrial Hydraulic Pump", sales: 142, revenue: 347900 },
  { name: "Stainless Steel Bearings", sales: 890, revenue: 168210 },
  { name: "Precision CNC Router", sales: 12, revenue: 222000 },
  { name: "Copper Cable 10mm", sales: 340, revenue: 108800 },
  { name: "Pneumatic Drill Set", sales: 85, revenue: 63750 },
];
