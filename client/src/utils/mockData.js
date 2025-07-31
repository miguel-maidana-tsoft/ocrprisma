// Mock data para simular PagoMisCuentas
export const mockUser = {
  name: "Miguel Maidana",
  bank: "Tsoft",
  document: "DNI 12.345.678",
  accountType: "Cuenta Corriente",
};

// Costo por usar el servicio de procesamiento OCR de PagoMisCuentas
export const SERVICE_PROCESSING_FEE = {
  amount: "$150.00",
  numericAmount: 150.0,
  description: "Costo por procesamiento OCR",
};

export const mockServices = [
  {
    id: "edesur",
    name: "EDESUR",
    category: "Electricidad",
    icon: "⚡",
    color: "bg-yellow-500",
    description: "Empresa Distribuidora Sur",
    nextDue: "15/08/2025",
    amount: "$15,847.32",
    numericAmount: 15847.32,
    status: "pending",
  },
  {
    id: "aysa",
    name: "AYSA",
    category: "Agua",
    icon: "💧",
    color: "bg-blue-500",
    description: "Agua y Saneamientos Argentinos",
    nextDue: "20/08/2025",
    amount: "$8,234.50",
    numericAmount: 8234.5,
    status: "pending",
  },
  {
    id: "movistar",
    name: "Movistar",
    category: "Telefonía",
    icon: "📱",
    color: "bg-green-500",
    description: "Servicios de Telefonía",
    nextDue: "25/08/2025",
    amount: "$12,499.00",
    numericAmount: 12499.0,
    status: "pending",
  },
  {
    id: "gas",
    name: "Gas Natural",
    category: "Gas",
    icon: "🔥",
    color: "bg-orange-500",
    description: "Distribuidora de Gas",
    nextDue: "18/08/2025",
    amount: "$6,750.25",
    numericAmount: 6750.25,
    status: "pending",
  },
  {
    id: "internet",
    name: "Telecom",
    category: "Internet",
    icon: "🌐",
    color: "bg-purple-500",
    description: "Servicios de Internet",
    nextDue: "22/08/2025",
    amount: "$9,890.00",
    numericAmount: 9890.0,
    status: "pending",
  },
  {
    id: "cable",
    name: "Cablevisión",
    category: "TV",
    icon: "📺",
    color: "bg-red-500",
    description: "Televisión por Cable",
    nextDue: "28/08/2025",
    amount: "$11,250.75",
    numericAmount: 11250.75,
    status: "pending",
  },
];

export const mockBanks = [
  { id: "tsoft", name: "Tsoft", logo: "🏛️" },
  { id: "bbva", name: "BBVA", logo: "🏦" },
  { id: "santander", name: "Santander", logo: "🏛️" },
  { id: "galicia", name: "Banco Galicia", logo: "🏪" },
  { id: "nacion", name: "Banco Nación", logo: "🏢" },
  { id: "macro", name: "Banco Macro", logo: "🏬" },
];

export const mockRecentPayments = [
  {
    id: 1,
    service: "EDESUR",
    amount: "$14,220.00",
    date: "12/07/2025",
    status: "completed",
  },
  {
    id: 2,
    service: "AYSA",
    amount: "$7,890.50",
    date: "10/07/2025",
    status: "completed",
  },
  {
    id: 3,
    service: "Movistar",
    amount: "$11,750.00",
    date: "08/07/2025",
    status: "completed",
  },
];
