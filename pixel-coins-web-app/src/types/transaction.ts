export type TransactionType = 'income' | 'expense';

export type TransactionItem = {
    id: string;
    category: string;
    emoji: string;
    comment: string;
    type: TransactionType;
    date: string;
    amount: number;
};