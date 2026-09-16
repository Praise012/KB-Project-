export interface TroubleItem {
  id: string;
  title: string;
  symptoms: string[];
  causes: string[];
  checks: string[];
  actions: string[];
  supportThreshold: string;
}

export interface FAQItem {
  question: string;
  answer: string;
}

export interface LEDCode {
  code: string;
  meaning: string;
  action: string;
}

export interface CategoryData {
  id: string;
  name: string;
  description: string;
  modelDetails: string;
  parameters: Record<string, string>;
  troubles: TroubleItem[];
  faqs: FAQItem[];
  ledCodes?: LEDCode[];
}

export interface ChatMessage {
  id: string;
  role: "user" | "model";
  text: string;
  timestamp: string;
}

export interface FieldTicket {
  id: string;
  technicianName: string;
  siteId: string;
  date: string;
  systemType: "pumps" | "batteries" | "controllers";
  selectedIssueId: string;
  selectedIssueTitle: string;
  notes: string;
  completedChecks: string[]; // List of check titles/indices marked successful
  fieldActionDone: string;
  status: "resolved" | "referred_support";
}

export interface UserCredential {
  id: string;
  username: string;
  password: string;
  name: string;
  role: "Manager" | "Admin" | "Field Engineer" | "OA";
  createdAt: string;
}

export interface SparePartItem {
  productCode: string;
  description: string;
  category?: string;
  currency?: string;
  unitPrice?: string;
  vatAmt?: string;
  price: string;
  totalAmount?: number | string;
  transportCost?: "YES" | "NO" | string;
}

export interface SparePartCategory {
  name: string;
  items: SparePartItem[];
}

