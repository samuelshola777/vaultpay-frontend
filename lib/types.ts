export type Currency = "NGN";
export type UserRole = "USER" | "ADMIN" | "SUPER_ADMIN";
export type UserStatus =
  | "PENDING_VERIFICATION"
  | "ACTIVE"
  | "INACTIVE"
  | "BLOCKED"
  | "SUSPENDED";
export type WalletStatus = "ACTIVE" | "FROZEN" | "CLOSED";
export type TransactionStatus =
  | "PENDING"
  | "PROCESSING"
  | "COMPLETED"
  | "FAILED"
  | "REVERSED";
export type TransactionType =
  | "WALLET_TRANSFER"
  | "WALLET_FUNDING"
  | "BANK_WITHDRAWAL";

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}
export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
  first: boolean;
  last: boolean;
}
export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber?: string;
  role: UserRole;
  status: UserStatus;
  emailVerified: boolean;
  createdAt: string;
}
export interface AuthPayload {
  accessToken?: string;
  refreshToken?: string;
  tokenType?: string;
  expiresIn?: number;
  user: User;
}
export interface WalletBalance {
  currency: Currency;
  availableBalance: number;
  heldBalance: number;
  totalBalance: number;
}
export interface Wallet {
  id: string;
  walletNumber: string;
  status: WalletStatus;
  pinSet: boolean;
  balances: WalletBalance[];
  createdAt: string;
}
export interface Transaction {
  id: string;
  reference: string;
  type: TransactionType;
  status: TransactionStatus;
  currency: Currency;
  amount: number;
  fee: number;
  sourceWalletNumber?: string;
  destinationWalletNumber?: string;
  narration?: string;
  createdAt: string;
}
export interface PaymentInitialization {
  reference: string;
  amount: number;
  currency: Currency;
  authorizationUrl: string;
  accessCode: string;
}
export interface PaymentVerification {
  reference: string;
  amount: number;
  currency: Currency;
  status: "INITIALIZED" | "COMPLETED" | "FAILED";
}
export interface Bank {
  name: string;
  code: string;
}
export interface Beneficiary {
  id: string;
  accountName: string;
  accountNumber: string;
  bankName: string;
  bankCode: string;
}
export interface Withdrawal {
  id: string;
  reference: string;
  status: TransactionStatus;
  amount: number;
  fee: number;
  currency: Currency;
  accountName: string;
  accountNumber: string;
  bankName: string;
  createdAt: string;
}
export interface Notification {
  id: string;
  type: string;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}
export interface AdminDashboard {
  totalUsers: number;
  activeUsers: number;
  totalWallets: number;
  frozenWallets: number;
  totalTransactions: number;
  completedTransactions: number;
  pendingTransactions: number;
}
export type AdminUser = User;
export interface ActivityLog {
  id: string;
  userId?: string;
  action: string;
  module: string;
  description: string;
  ipAddress?: string;
  createdAt: string;
}
export interface HealthStatus {
  status: string;
  timestamp: string;
}
