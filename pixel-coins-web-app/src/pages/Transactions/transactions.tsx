import styles from './transactions.module.css';
import { mockTransactions } from './mockTransactions';
import { PenSquare, Trash, CreditCard, Plus } from 'pixelarticons/react';
const formatAmount = (value: number) => {
    const sign = value >= 0 ? '+' : '-';
    const amount = Math.abs(value).toLocaleString('uk-UA');
    return `${sign}₴${amount}`;
};
const formatDate = (value: string) =>
    new Date(value).toLocaleDateString('uk-UA');
export default function Transactions() {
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
                <button className={styles.pixelButton} type="button">
                    <Plus /> Додати запис
                </button>
            </header>
            <div className={styles.pageBody}>
                <div className={styles.filtersBar}>
                    <input
                        className={styles.pixelInput}
                        style={{ flex: 1, minWidth: 140 }}
                        placeholder="пошук..."
                        type="text"
                        aria-label="Пошук транзакцій"
                    />
                    <select
                        className={styles.pixelSelect}
                        aria-label="Фільтр за типом"
                        defaultValue=""
                    >
                        <option value="">Всі типи</option>
                        <option value="income">Доходи</option>
                        <option value="expense">Витрати</option>
                    </select>
                    <select
                        className={styles.pixelSelect}
                        aria-label="Фільтр за категорією"
                        defaultValue=""
                    >
                        <option value="">Всі категорії</option>
                        <option value="Їжа">🍕 Їжа</option>
                        <option value="Оренда">🏠 Оренда</option>
                        <option value="Розваги">🎮 Розваги</option>
                        <option value="Зарплата">💼 Зарплата</option>
                        <option value="Транспорт">🚗 Транспорт</option>
                        <option value="Покупки">🛍️ Покупки</option>
                        <option value="Здоров'я">💊 Здоров'я</option>
                    </select>
                    <input
                        className={styles.pixelInput}
                        type="date"
                        style={{ width: 130 }}
                        aria-label="Дата від"
                    />
                    <span className={styles.rangeDivider}>—</span>
                    <input
                        className={styles.pixelInput}
                        type="date"
                        style={{ width: 130 }}
                        aria-label="Дата до"
                    />
                </div>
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
                            {mockTransactions.map((item) => {
                                const isIncome = item.type === 'income';
                                return (
                                    <tr key={item.id}>
                                        <td>
                                            <div className={styles.tdCat}>
                                                <span>{item.emoji}</span>
                                                <span className={styles.catChip}>
                                                    {item.category}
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
                                                {isIncome ? 'Доходи' : 'Витрати'}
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
                                            {formatAmount(item.amount)}
                                        </td>
                                        <td>
                                            <div className={styles.actionBtns}>
                                                <button
                                                    className={styles.iconBtn}
                                                    type="button"
                                                    title="Редагувати"
                                                >
                                                    <PenSquare />
                                                </button>
                                                <button
                                                    className={`${styles.iconBtn} ${styles.iconBtnDanger}`}
                                                    type="button"
                                                    title="Видалити"
                                                >
                                                    <Trash />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
