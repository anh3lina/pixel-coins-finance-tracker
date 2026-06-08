import { useState, useEffect, useCallback } from 'react';
import styles from './transactions.module.css';
import TransactionModal from '../../components/TransactionModal/TransactionModal';
import { api, type Transaction, type Category } from '../../services/api';
import { PenSquare, Trash, CreditCard, Plus } from 'pixelarticons/react';

const formatAmount = (value: string | number) => {
    const num = typeof value === 'string' ? parseFloat(value) : value;
    const sign = num >= 0 ? '+' : '-';
    const amount = Math.abs(num).toLocaleString('uk-UA');
    return `${sign}₴${amount}`;
};

const formatDate = (value: string) =>
    new Date(value).toLocaleDateString('uk-UA');

export default function Transactions() {
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingTx, setEditingTx] = useState<Transaction | null>(null);
    const [deletingId, setDeletingId] = useState<string | null>(null);

    const loadData = useCallback(async () => {
        setIsLoading(true);
        setError('');
        try {
            const [txs, cats] = await Promise.all([
                api.getTransactions(),
                api.getCategories(),
            ]);
            setTransactions(txs);
            setCategories(cats);
        } catch (e: any) {
            setError(e.message ?? 'Помилка завантаження');
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const handleOpenAdd = () => {
        setEditingTx(null);
        setIsModalOpen(true);
    };

    const handleOpenEdit = (tx: Transaction) => {
        setEditingTx(tx);
        setIsModalOpen(true);
    };

    const handleSaveTransaction = async (data: any) => {
        try {
            if (editingTx) {
                const updated = await api.updateTransaction(editingTx.id, data);
                setTransactions((prev) =>
                    prev.map((t) => (t.id === updated.id ? updated : t)),
                );
            } else {
                const created = await api.createTransaction(data);
                setTransactions((prev) => [created, ...prev]);
            }
            setIsModalOpen(false);
        } catch (e: any) {
            alert(e.message ?? 'Помилка збереження');
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Видалити цю транзакцію?')) return;
        setDeletingId(id);
        try {
            await api.deleteTransaction(id);
            setTransactions((prev) => prev.filter((t) => t.id !== id));
        } catch (e: any) {
            alert(e.message ?? 'Помилка видалення');
        } finally {
            setDeletingId(null);
        }
    };

    return (
        <div className={styles.page}>
            <header className={styles.pageHeader}>
                <div className={styles.pageTitle}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <CreditCard />
                        <span>Транзакції</span>
                    </div>
                    <span className={styles.pageSubtitle}>Всі доходи та витрати</span>
                </div>
                <button className={styles.pixelButton} type="button" onClick={handleOpenAdd}>
                    <Plus /> Додати запис
                </button>
            </header>
            <div className={styles.pageBody}>
                {error && (
                    <div style={{ color: 'var(--red)', padding: '12px', fontSize: '8px', marginBottom: '12px' }}>
                        ⚠️ {error}
                    </div>
                )}
                <div className={styles.tableWrap}>
                    <table className={styles.txTable}>
                        <thead>
                            <tr>
                                <th>Категорія</th>
                                <th>Коментар</th>
                                <th>Тип</th>
                                <th>Дата</th>
                                <th>Сума</th>
                                <th>Дії</th>
                            </tr>
                        </thead>
                        <tbody>
                            {isLoading ? (
                                <tr>
                                    <td colSpan={6} style={{ textAlign: 'center', padding: '24px', fontSize: '8px', color: 'var(--text2)' }}>
                                        ⏳ Завантаження...
                                    </td>
                                </tr>
                            ) : transactions.length === 0 ? (
                                <tr>
                                    <td colSpan={6} style={{ textAlign: 'center', padding: '24px', fontSize: '8px', color: 'var(--text2)' }}>
                                        Транзакцій ще немає. Додай першу!
                                    </td>
                                </tr>
                            ) : (
                                transactions.map((item) => {
                                    const isIncome = item.type === 'income';
                                    const amountNum = parseFloat(item.amount);
                                    return (
                                        <tr key={item.id}>
                                            <td>
                                                <div className={styles.tdCat}>
                                                    <span className={styles.catEmoji}>{item.category.emoji}</span>
                                                    <span className={styles.catChip}>
                                                        {item.category.name}
                                                    </span>
                                                </div>
                                            </td>
                                            <td>{item.comment || '—'}</td>
                                            <td>
                                                <span
                                                    className={`${styles.typeBadge} ${isIncome
                                                        ? styles.typeIncome
                                                        : styles.typeExpense
                                                        }`}
                                                >
                                                    {isIncome ? 'Дохід' : 'Витрата'}
                                                </span>
                                            </td>
                                            <td>{formatDate(item.date)}</td>
                                            <td
                                                className={
                                                    isIncome
                                                        ? styles.amountPlus
                                                        : styles.amountMinus
                                                }
                                            >
                                                {formatAmount(isIncome ? amountNum : -amountNum)}
                                            </td>
                                            <td>
                                                <div className={styles.actionBtns}>
                                                    <button
                                                        className={styles.iconBtn}
                                                        type="button"
                                                        title="Редагувати"
                                                        onClick={() => handleOpenEdit(item)}
                                                    >
                                                        <PenSquare />
                                                    </button>
                                                    <button
                                                        className={`${styles.iconBtn} ${styles.iconBtnDanger}`}
                                                        type="button"
                                                        title="Видалити"
                                                        disabled={deletingId === item.id}
                                                        onClick={() => handleDelete(item.id)}
                                                    >
                                                        <Trash />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <TransactionModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                initialData={editingTx}
                onSave={handleSaveTransaction}
                categories={categories}
            />
        </div>
    );
}
