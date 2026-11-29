export interface PaymentRecord {
  id: string;
  user: string;
  avatar: string;
  amount: string;
  type: string;
  platformFee: string;
  date: string;
  status: "Completed" | "Pending" | "Refunded" | "Cancelled";
}

export interface PayoutRecord {
  id: string;
  coach: string;
  avatar: string;
  withdrawalAmount: string;
  currentBalance: string;
  requestDate: string;
  note: string;
  status: "Pending" | "Completed" | "Rejected" | "Cancel";
}
