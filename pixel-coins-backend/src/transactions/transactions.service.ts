import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTransactionDto, UpdateTransactionDto } from './transactions.dto';

type Period = 'week' | 'month' | 'year';

function getPeriodRange(period: Period): { start: Date; end: Date } {
  const now = new Date();
  const start = new Date();
  const end = new Date();

  switch (period) {
    case 'week': {
      const dayOfWeek = now.getDay() === 0 ? 6 : now.getDay() - 1; // Mon=0
      start.setDate(now.getDate() - dayOfWeek);
      start.setHours(0, 0, 0, 0);
      end.setDate(start.getDate() + 6);
      end.setHours(23, 59, 59, 999);
      break;
    }
    case 'month':
      start.setDate(1);
      start.setHours(0, 0, 0, 0);
      end.setMonth(now.getMonth() + 1, 0);
      end.setHours(23, 59, 59, 999);
      break;
    case 'year':
      start.setMonth(0, 1);
      start.setHours(0, 0, 0, 0);
      end.setMonth(11, 31);
      end.setHours(23, 59, 59, 999);
      break;
  }
  return { start, end };
}

// Month range for summary cards (always current calendar month)
function currentMonthRange(): { start: Date; end: Date } {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
  const end = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
  return { start, end };
}

@Injectable()
export class TransactionsService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(userId: string) {
    return this.prisma.transaction.findMany({
      where: { userId },
      include: {
        category: { select: { id: true, name: true, emoji: true } },
      },
      orderBy: { date: 'desc' },
    });
  }

  async getSummary(userId: string) {
    const { start: mStart, end: mEnd } = currentMonthRange();
    const monthlyTxs = await this.prisma.transaction.findMany({
      where: { userId, date: { gte: mStart, lte: mEnd } },
      select: { type: true, amount: true },
    });

    let totalIncome = 0;
    let totalExpense = 0;
    for (const tx of monthlyTxs) {
      const n = Number(tx.amount);
      if (tx.type === 'income') totalIncome += n;
      else totalExpense += n;
    }
    const balance = totalIncome - totalExpense;
    const savedPercent =
      totalIncome > 0
        ? Math.round(((totalIncome - totalExpense) / totalIncome) * 1000) / 10
        : 0;
    const monthName = mStart.toLocaleString('uk-UA', { month: 'long', year: 'numeric' });

    return { totalIncome, totalExpense, balance, savedPercent, monthName };
  }

  async getCharts(userId: string, period: Period) {
    const { start: pStart, end: pEnd } = getPeriodRange(period);

    // Bar chart data
    const barTxs = await this.prisma.transaction.findMany({
      where: { userId, date: { gte: pStart, lte: pEnd } },
      select: { type: true, amount: true, date: true },
    });
    const barChart = buildBarData(period, pStart, pEnd, barTxs);

    // Pie chart data (same period, need category info)
    const pieTxs = await this.prisma.transaction.findMany({
      where: { userId, date: { gte: pStart, lte: pEnd } },
      select: { type: true, amount: true, category: { select: { name: true, emoji: true } } },
    });
    const expensePie = buildPieData(pieTxs, 'expense');
    const incomePie = buildPieData(pieTxs, 'income');

    return { barChart, expensePie, incomePie };
  }

  create(userId: string, dto: CreateTransactionDto) {
    const { date, ...rest } = dto;
    return this.prisma.transaction.create({
      data: {
        ...rest,
        userId,
        date: new Date(date),
        amount: rest.amount,
      },
      include: {
        category: { select: { id: true, name: true, emoji: true } },
      },
    });
  }

  async update(userId: string, id: string, dto: UpdateTransactionDto) {
    await this.findOwned(userId, id);
    const { date, ...rest } = dto;
    return this.prisma.transaction.update({
      where: { id },
      data: {
        ...rest,
        ...(date ? { date: new Date(date) } : {}),
      },
      include: {
        category: { select: { id: true, name: true, emoji: true } },
      },
    });
  }

  async remove(userId: string, id: string) {
    await this.findOwned(userId, id);
    return this.prisma.transaction.delete({ where: { id } });
  }

  private async findOwned(userId: string, id: string) {
    const tx = await this.prisma.transaction.findFirst({
      where: { id, userId },
    });
    if (!tx) throw new NotFoundException('Transaction not found');
    return tx;
  }
}

// ─── Bar chart helpers ─────────────────────────────────────────────────────

type RawTx = { type: string; amount: any; date: Date };

const WEEKDAYS_UK = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Нд'];
const MONTHS_UK = [
  'Січ', 'Лют', 'Бер', 'Квіт', 'Трав', 'Черв',
  'Лип', 'Серп', 'Вер', 'Жовт', 'Лист', 'Груд',
];

function buildBarData(
  period: Period,
  start: Date,
  end: Date,
  txs: RawTx[],
): Array<{ label: string; income: number; expense: number }> {
  const buckets = new Map<string, { income: number; expense: number }>();

  // Generate all bucket keys in range first (to keep order)
  const cur = new Date(start);
  while (cur <= end) {
    const key = bucketKey(period, cur);
    if (!buckets.has(key)) buckets.set(key, { income: 0, expense: 0 });
    
    if (period === 'year') {
      cur.setMonth(cur.getMonth() + 1);
    } else {
      cur.setDate(cur.getDate() + 1);
    }
  }

  for (const tx of txs) {
    const key = bucketKey(period, new Date(tx.date));
    if (!buckets.has(key)) buckets.set(key, { income: 0, expense: 0 });
    const n = Number(tx.amount);
    const b = buckets.get(key)!;
    if (tx.type === 'income') b.income += n;
    else b.expense += n;
  }

  return Array.from(buckets.entries()).map(([key, val]) => ({
    label: key,
    ...val,
  }));
}

function bucketKey(period: Period, date: Date): string {
  switch (period) {
    case 'week': {
      const dow = date.getDay();
      return WEEKDAYS_UK[dow === 0 ? 6 : dow - 1];
    }
    case 'month':
      return String(date.getDate());
    case 'year':
      return MONTHS_UK[date.getMonth()];
  }
}

// ─── Pie chart helpers ─────────────────────────────────────────────────────

type RawTxFull = {
  type: string;
  amount: any;
  category: { name: string; emoji: string };
};

const CHART_COLORS = [
  '#ff6b6b', '#f4a261', '#e9c46a', '#56e39f',
  '#4ecdc4', '#c77dff', '#a8dadc', '#e76f51',
];

function buildPieData(
  txs: RawTxFull[],
  type: 'income' | 'expense',
): Array<{ category: string; emoji: string; amount: number; percent: number; color: string }> {
  const map = new Map<string, { emoji: string; amount: number }>();

  for (const tx of txs) {
    if (tx.type !== type) continue;
    const n = Number(tx.amount);
    const key = tx.category.name;
    const existing = map.get(key);
    if (existing) existing.amount += n;
    else map.set(key, { emoji: tx.category.emoji, amount: n });
  }

  const total = Array.from(map.values()).reduce((s, v) => s + v.amount, 0);
  if (total === 0) return [];

  return Array.from(map.entries())
    .sort((a, b) => b[1].amount - a[1].amount)
    .map(([name, val], idx) => ({
      category: name,
      emoji: val.emoji,
      amount: Math.round(val.amount * 100) / 100,
      percent: Math.round((val.amount / total) * 1000) / 10,
      color: CHART_COLORS[idx % CHART_COLORS.length],
    }));
}
