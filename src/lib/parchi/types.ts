export type Lang = "en" | "hi" | "hinglish";
export type ItemKind = "original" | "change";
export type ItemStatus = "pending" | "approved" | "rejected";

export interface AgreementItem {
  id: string;
  kind: ItemKind;
  description: string;
  amount: number;
  transcript: string;
  status: ItemStatus;
  createdAt: number;
  decidedAt?: number;
  decidedVia?: "voice" | "button";
}

export interface Job {
  id: string;
  code: string;
  trade: string;
  workerName: string;
  customerName: string;
  customerPhone: string;
  address: string;
  createdAt: number;
  items: AgreementItem[];
}
