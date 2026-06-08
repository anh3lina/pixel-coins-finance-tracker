import { useState, useEffect } from 'react';
import { Save, Close } from 'pixelarticons/react';
import styles from './TransactionModal.module.css';
import type { Category, Transaction } from '../../services/api';

interface TransactionModalProps {
    isOpen: boolean;
    onClose: () => void;
    initialData?: Transaction | null;
    onSave: (data: any) => void;
    categories: Category[];
}

export default function TransactionModal({
    isOpen,
    onClose,
    initialData,
    onSave,
    categories,
}: TransactionModalProps) {
    const [type, setType] = useState<'income' | 'expense'>('expense');
    const [amount, setAmount] = useState('');
    const [categoryId, setCategoryId] = useState('');
    const [date, setDate] = useState('');
    const [comment, setComment] = useState('');

    const filteredCategories = categories.filter((c) => c.type === type);

    useEffect(() => {
        if (isOpen) {
            if (initialData) {
                setType(initialData.type);
                setAmount(Math.abs(parseFloat(initialData.amount)).toString());
                setCategoryId(initialData.categoryId);
                setDate(initialData.date.split('T')[0]);
                setComment(initialData.comment ?? '');
            } else {
                setType('expense');
                setAmount('');
                setCategoryId('');
                setDate(new Date().toISOString().split('T')[0]);
                setComment('');
            }
        }
    }, [isOpen, initialData]);

    // Reset category when type changes
    useEffect(() => {
        setCategoryId('');
    }, [type]);

    if (!isOpen) return null;

    const handleSave = () => {
        if (!amount || !categoryId) {
            alert('Будь ласка, вкажіть суму та категорію.');
            return;
        }
        onSave({
            type,
            amount: parseFloat(amount),
            categoryId,
            date,
            comment: comment.trim() || undefined,
        });
    };

    return (
        <div className={styles.modalOverlay} onClick={onClose}>
            <div className={styles.modalBox} onClick={(e) => e.stopPropagation()}>
                <div className={styles.modalHeader}>
                    <span className={styles.modalTitle}>
                        {initialData ? '✏️ Редагувати транзакцію' : '➕ Нова транзакція'}
                    </span>
                    <button className={styles.modalClose} onClick={onClose}>
                        <Close />
                    </button>
                </div>

                <div className={styles.modalBody}>
                    <div className={styles.formGroup}>
                        <label className={styles.formLabel}>ТИП ОПЕРАЦІЇ</label>
                        <div className={styles.typeToggle}>
                            <button
                                className={`${styles.typeToggleBtn} ${type === 'income' ? styles.typeToggleBtnActiveIncome : ''}`}
                                onClick={() => setType('income')}
                                type="button"
                            >
                                💚 Дохід
                            </button>
                            <button
                                className={`${styles.typeToggleBtn} ${type === 'expense' ? styles.typeToggleBtnActiveExpense : ''}`}
                                onClick={() => setType('expense')}
                                type="button"
                            >
                                ❤️ Витрата
                            </button>
                        </div>
                    </div>

                    <div className={styles.formGroup}>
                        <label className={styles.formLabel}>СУМА (₴)</label>
                        <input
                            className={styles.pixelInput}
                            type="number"
                            placeholder="0.00"
                            min="0"
                            step="0.01"
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                        />
                    </div>

                    <div className={styles.formGroup}>
                        <label className={styles.formLabel}>КАТЕГОРІЯ</label>
                        <select
                            className={styles.pixelSelect}
                            value={categoryId}
                            onChange={(e) => setCategoryId(e.target.value)}
                        >
                            <option value="">-- Оберіть категорію --</option>
                            {filteredCategories.map((c) => (
                                <option key={c.id} value={c.id}>
                                    {c.emoji} {c.name}
                                </option>
                            ))}
                        </select>
                        {filteredCategories.length === 0 && (
                            <div style={{ fontSize: '7px', color: 'var(--text2)', marginTop: '6px' }}>
                                Немає категорій для цього типу. Спочатку додай їх у Профілі.
                            </div>
                        )}
                    </div>

                    <div className={styles.formGroup}>
                        <label className={styles.formLabel}>ДАТА</label>
                        <input
                            className={styles.pixelInput}
                            type="date"
                            value={date}
                            onChange={(e) => setDate(e.target.value)}
                        />
                    </div>

                    <div className={styles.formGroup}>
                        <label className={styles.formLabel}>КОМЕНТАР (НЕОБОВ'ЯЗКОВО)</label>
                        <textarea
                            className={styles.pixelInput}
                            placeholder="Напиши що-небудь..."
                            value={comment}
                            onChange={(e) => setComment(e.target.value)}
                            rows={3}
                        />
                    </div>
                </div>

                <div className={styles.modalFooter}>
                    <button
                        className={styles.pixelButton}
                        style={{ background: 'var(--bg3)' }}
                        onClick={onClose}
                        type="button"
                    >
                        Скасувати
                    </button>
                    <button
                        className={`${styles.pixelButton} ${styles.pixelButtonGreen}`}
                        onClick={handleSave}
                        type="button"
                    >
                        <Save /> Зберегти
                    </button>
                </div>
            </div>
        </div>
    );
}
