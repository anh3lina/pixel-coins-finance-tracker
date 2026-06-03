import { useState } from 'react';
import {
    User,
    Folder,
    Image,
    Save,
    Lock,
    Logout,
    Trash,
    ArrowUp,
    ArrowDown,
    Plus,
    PenSquare,
    WarningDiamond,
    Skull
} from 'pixelarticons/react';
import styles from './profile.module.css';

export default function Profile() {
    const [activeTab, setActiveTab] = useState<'personal' | 'categories'>('personal');

    const incomeCategories = [
        { emoji: '💼', name: 'Зарплата', used: true },
        { emoji: '💻', name: 'Фріланс', used: true },
        { emoji: '🎁', name: 'Подарунок', used: true },
        { emoji: '📈', name: 'Інвестиції', used: false },
        { emoji: '🏦', name: 'Відсотки', used: false },
    ];

    const expenseCategories = [
        { emoji: '🍕', name: 'Їжа', used: true },
        { emoji: '🏠', name: 'Оренда', used: true },
        { emoji: '🎮', name: 'Розваги', used: true },
        { emoji: '🚗', name: 'Транспорт', used: true },
        { emoji: '🛍️', name: 'Покупки', used: true },
        { emoji: '💊', name: "Здоров'я", used: true },
        { emoji: '☕', name: 'Кава', used: true },
        { emoji: '📱', name: 'Підписки', used: true },
        { emoji: '✈️', name: 'Подорожі', used: false },
    ];

    return (
        <div className={styles.page}>
            <div className={styles.pageHeader}>
                <div className={styles.pageTitle}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <User />
                        <span>Профіль та налаштування</span>
                    </div>
                    <span className={styles.pageSubtitle}>Особисті дані та категорії</span>
                </div>
            </div>

            <div className={styles.tabBar}>
                <button
                    className={`${styles.tabBtn} ${activeTab === 'personal' ? styles.tabBtnActive : ''}`}
                    onClick={() => setActiveTab('personal')}
                    type="button"
                >
                    <User /> Особисті дані
                </button>
                <button
                    className={`${styles.tabBtn} ${activeTab === 'categories' ? styles.tabBtnActive : ''}`}
                    onClick={() => setActiveTab('categories')}
                    type="button"
                >
                    <Folder /> Категорії
                </button>
            </div>

            <div className={styles.pageBody}>
                {/* TAB: PERSONAL */}
                <div className={`${styles.tabPanel} ${activeTab === 'personal' ? styles.tabPanelActive : ''}`}>
                    <div className={styles.profileGrid}>
                        {/* AVATAR */}
                        <div className={styles.sectionCard}>
                            <div className={styles.sectionCardTitle}><Image /> Аватар</div>
                            <div className={styles.avatarUploadArea} onClick={() => alert('Завантаження фото...')}>
                                <div className={styles.avatarBig}><User /></div>
                                <p>Клікни щоб<br />завантажити фото<br /><span>PNG, JPG до 2МБ</span></p>
                            </div>
                        </div>

                        {/* USER DATA */}
                        <div className={styles.sectionCard}>
                            <div className={styles.sectionCardTitle}><PenSquare /> Особисті дані</div>
                            <div className={styles.formGroup}>
                                <label className={styles.formLabel}>ІМ'Я</label>
                                <input className={styles.pixelInput} defaultValue="Аня Коваленко" type="text" />
                            </div>
                            <div className={styles.formGroup}>
                                <label className={styles.formLabel}>EMAIL</label>
                                <input className={styles.pixelInput} defaultValue="anya@mail.com" type="email" />
                            </div>
                            <div className={styles.formGroup}>
                                <label className={styles.formLabel}>ВАЛЮТА</label>
                                <select className={styles.pixelSelect} defaultValue="uah">
                                    <option value="uah">₴ Гривня (UAH)</option>
                                    <option value="usd">$ Долар (USD)</option>
                                    <option value="eur">€ Євро (EUR)</option>
                                </select>
                            </div>
                            <button className={`${styles.pixelButton} ${styles.pixelButtonAmber}`} style={{ width: '100%', justifyContent: 'center', marginTop: '4px' }} type="button">
                                <Save /> Зберегти зміни
                            </button>
                        </div>

                        {/* PASSWORD */}
                        <div className={styles.sectionCard}>
                            <div className={styles.sectionCardTitle}><Lock /> Змінити пароль</div>
                            <div className={styles.formGroup}>
                                <label className={styles.formLabel}>ПОТОЧНИЙ ПАРОЛЬ</label>
                                <input className={styles.pixelInput} type="password" placeholder="••••••••" />
                            </div>
                            <div className={styles.formGroup}>
                                <label className={styles.formLabel}>НОВИЙ ПАРОЛЬ</label>
                                <input className={styles.pixelInput} type="password" placeholder="••••••••" />
                            </div>
                            <div className={styles.formGroup}>
                                <label className={styles.formLabel}>ПІДТВЕРДЖЕННЯ</label>
                                <input className={styles.pixelInput} type="password" placeholder="••••••••" />
                            </div>
                            <button className={styles.pixelButton} style={{ width: '100%', justifyContent: 'center' }} type="button">
                                <Lock /> Оновити пароль
                            </button>
                        </div>

                        {/* DANGER ZONE */}
                        <div className={styles.sectionCard}>
                            <div className={styles.sectionCardTitle}><WarningDiamond /> Акаунт</div>
                            <div style={{ marginBottom: '12px' }}>
                                <button className={styles.pixelButton} style={{ width: '100%', justifyContent: 'center', background: 'var(--bg3)' }} type="button" onClick={() => alert('До побачення! 👋')}>
                                    <Logout /> Вийти з акаунту
                                </button>
                            </div>
                            <div className={styles.dangerZone}>
                                <div className={styles.dangerZoneTitle}><Skull /> Небезпечна зона</div>
                                <p>Видалення акаунту знищить<br />всі твої дані назавжди.<br />Цю дію не можна скасувати!</p>
                                <button className={styles.pixelButton} style={{ background: 'var(--red)', width: '100%', justifyContent: 'center' }} type="button">
                                    <Trash /> Видалити акаунт
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* TAB: CATEGORIES */}
                <div className={`${styles.tabPanel} ${activeTab === 'categories' ? styles.tabPanelActive : ''}`}>
                    <div className={styles.categoriesSplit}>
                        {/* INCOME CATEGORIES */}
                        <div className={styles.sectionCard}>
                            <div className={styles.sectionCardTitle} style={{ justifyContent: 'space-between' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <ArrowUp /> Категорії доходів
                                </div>
                                <button className={`${styles.pixelButton} ${styles.pixelButtonGreen} ${styles.pixelButtonSm}`} type="button">
                                    <Plus /> Додати
                                </button>
                            </div>
                            <div className={styles.catList}>
                                {incomeCategories.map((c, i) => (
                                    <div className={styles.catRow} key={i}>
                                        <span className={styles.catEmoji}>{c.emoji}</span>
                                        <span className={styles.catName}>{c.name}</span>
                                        <div className={styles.catActions}>
                                            <button className={styles.iconBtn} title="Редагувати" type="button">
                                                <PenSquare />
                                            </button>
                                            {c.used ? (
                                                <div className={styles.tooltipWrap}>
                                                    <button className={`${styles.iconBtn} ${styles.iconBtnDisabled}`} disabled type="button">
                                                        <Trash />
                                                    </button>
                                                    <div className={styles.tooltip}>
                                                        Неможливо видалити категорію,<br />оскільки вона використовується<br />в існуючих записах
                                                    </div>
                                                </div>
                                            ) : (
                                                <button className={`${styles.iconBtn} ${styles.iconBtnDanger}`} type="button">
                                                    <Trash />
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* EXPENSE CATEGORIES */}
                        <div className={styles.sectionCard}>
                            <div className={styles.sectionCardTitle} style={{ justifyContent: 'space-between' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <ArrowDown /> Категорії витрат
                                </div>
                                <button className={`${styles.pixelButton} ${styles.pixelButtonSm}`} type="button">
                                    <Plus /> Додати
                                </button>
                            </div>
                            <div className={styles.catList}>
                                {expenseCategories.map((c, i) => (
                                    <div className={styles.catRow} key={i}>
                                        <span className={styles.catEmoji}>{c.emoji}</span>
                                        <span className={styles.catName}>{c.name}</span>
                                        <div className={styles.catActions}>
                                            <button className={styles.iconBtn} title="Редагувати" type="button">
                                                <PenSquare />
                                            </button>
                                            {c.used ? (
                                                <div className={styles.tooltipWrap}>
                                                    <button className={`${styles.iconBtn} ${styles.iconBtnDisabled}`} disabled type="button">
                                                        <Trash />
                                                    </button>
                                                    <div className={styles.tooltip}>
                                                        Неможливо видалити категорію,<br />оскільки вона використовується<br />в існуючих записах
                                                    </div>
                                                </div>
                                            ) : (
                                                <button className={`${styles.iconBtn} ${styles.iconBtnDanger}`} type="button">
                                                    <Trash />
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}