import { auth } from './firebase';

const BASE_URL = 'http://localhost:3001/api';

async function getHeaders(): Promise<Record<string, string>> {
  const user = auth.currentUser;
  if (!user) throw new Error('Not authenticated');
  const token = await user.getIdToken();
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  };
}

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const headers = await getHeaders();
  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error(error.message ?? 'Request failed');
  }

  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

export const api = {
  // Categories
  getCategories: () => request<Category[]>('GET', '/categories'),
  createCategory: (data: CreateCategoryPayload) =>
    request<Category>('POST', '/categories', data),
  updateCategory: (id: string, data: UpdateCategoryPayload) =>
    request<Category>('PATCH', `/categories/${id}`, data),
  deleteCategory: (id: string) => request<void>('DELETE', `/categories/${id}`),

  // Transactions
  getTransactions: () => request<Transaction[]>('GET', '/transactions'),
  createTransaction: (data: CreateTransactionPayload) =>
    request<Transaction>('POST', '/transactions', data),
  updateTransaction: (id: string, data: UpdateTransactionPayload) =>
    request<Transaction>('PATCH', `/transactions/${id}`, data),
  deleteTransaction: (id: string) => request<void>('DELETE', `/transactions/${id}`),

  // Dashboard stats
  getSummary: () =>
    request<MonthlySummary>('GET', '/transactions/stats/summary'),
  getCharts: (period: 'week' | 'month' | 'year') =>
    request<ChartsData>('GET', `/transactions/stats/charts?period=${period}`),
};

// Types
export interface Category {
  id: string;
  name: string;
  emoji: string;
  type: 'income' | 'expense';
  createdAt: string;
}

export interface Transaction {
  id: string;
  amount: string; // Decimal comes as string from Prisma
  type: 'income' | 'expense';
  date: string;
  comment: string | null;
  categoryId: string;
  createdAt: string;
  category: { id: string; name: string; emoji: string };
}

export interface CreateCategoryPayload {
  name: string;
  emoji: string;
  type: 'income' | 'expense';
}

export interface UpdateCategoryPayload {
  name: string;
  emoji: string;
}

export interface CreateTransactionPayload {
  categoryId: string;
  amount: number;
  type: 'income' | 'expense';
  date: string; // "YYYY-MM-DD"
  comment?: string;
}

export interface UpdateTransactionPayload {
  categoryId?: string;
  amount?: number;
  type?: 'income' | 'expense';
  date?: string;
  comment?: string;
}

export interface PieSlice {
  category: string;
  emoji: string;
  amount: number;
  percent: number;
  color: string;
}

export interface BarBucket {
  label: string;
  income: number;
  expense: number;
}

export interface MonthlySummary {
  totalIncome: number;
  totalExpense: number;
  balance: number;
  savedPercent: number;
  monthName: string;
}

export interface ChartsData {
  barChart: BarBucket[];
  expensePie: PieSlice[];
  incomePie: PieSlice[];
}
