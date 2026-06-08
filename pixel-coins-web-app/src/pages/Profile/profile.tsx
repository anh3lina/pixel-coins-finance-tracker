import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    User, Folder, Image, Save, Lock, Logout, Trash,
    ArrowUp, ArrowDown, Plus, PenSquare, WarningDiamond, Skull
} from 'pixelarticons/react';
import { auth } from '../../services/firebase';
import {
    updateProfile, verifyBeforeUpdateEmail, updatePassword,
    EmailAuthProvider, reauthenticateWithCredential,
    signOut, deleteUser
} from 'firebase/auth';
import styles from './profile.module.css';
import CategoryModal from '../../components/CategoryModal/CategoryModal';
import { api, type Category } from '../../services/api';

export default function Profile() {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState<'personal' | 'categories'>('personal');

    const [displayName, setDisplayName] = useState('');
    const [email, setEmail] = useState('');
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');
    const [successMsg, setSuccessMsg] = useState('');
    const [errors, setErrors] = useState<Record<string, string>>({});

    // Categories
    const [categories, setCategories] = useState<Category[]>([]);
    const [catLoading, setCatLoading] = useState(false);
    const [deletingCatId, setDeletingCatId] = useState<string | null>(null);

    const loadCategories = useCallback(async () => {
        setCatLoading(true);
        try {
            const cats = await api.getCategories();
            setCategories(cats);
        } catch { /* ignore */ }
        finally { setCatLoading(false); }
    }, []);

    // Modal state
    const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
    const [categoryModalType, setCategoryModalType] = useState<'income' | 'expense'>('expense');
    const [categoryInitialData, setCategoryInitialData] = useState<Category | null>(null);

    const openAddCategory = (type: 'income' | 'expense') => {
        setCategoryModalType(type);
        setCategoryInitialData(null);
        setIsCategoryModalOpen(true);
    };

    const openEditCategory = (type: 'income' | 'expense', cat: Category) => {
        setCategoryModalType(type);
        setCategoryInitialData(cat);
        setIsCategoryModalOpen(true);
    };

    const handleSaveCategory = async (data: { name: string; emoji: string; type: 'income' | 'expense' }) => {
        try {
            if (categoryInitialData) {
                const updated = await api.updateCategory(categoryInitialData.id, { name: data.name, emoji: data.emoji });
                setCategories((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
            } else {
                const created = await api.createCategory(data);
                setCategories((prev) => [...prev, created]);
            }
            setIsCategoryModalOpen(false);
        } catch (e: any) {
            alert(e.message ?? 'Помилка збереження категорії');
        }
    };

    const handleDeleteCategory = async (id: string) => {
        if (!confirm('Видалити цю категорію?')) return;
        setDeletingCatId(id);
        try {
            await api.deleteCategory(id);
            setCategories((prev) => prev.filter((c) => c.id !== id));
        } catch (e: any) {
            alert(e.message ?? 'Помилка видалення категорії');
        } finally {
            setDeletingCatId(null);
        }
    };

    useEffect(() => {
        const unsubscribe = auth.onAuthStateChanged((user) => {
            if (user) {
                setDisplayName(user.displayName || '');
                setEmail(user.email || '');
                loadCategories();
            } else {
                navigate('/login');
            }
        });
        return () => unsubscribe();
    }, [navigate, loadCategories]);

    const showMessage = (msg: string, isError = false) => {
        if (isError) {
            setErrorMsg(msg);
            setSuccessMsg('');
        } else {
            setSuccessMsg(msg);
            setErrorMsg('');
        }
        setTimeout(() => {
            setErrorMsg('');
            setSuccessMsg('');
        }, 5000);
    };

    const clearFieldError = (field: string) => {
        setErrors((prev) => {
            const copy = { ...prev };
            delete copy[field];
            return copy;
        });
    };

    const handleProfileUpdate = async () => {
        const user = auth.currentUser;
        if (!user) return;

        const nextErrors: Record<string, string> = {};
        if (!displayName.trim()) {
            nextErrors.displayName = "Вкажи ім'я.";
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!email.trim()) {
            nextErrors.email = "Вкажи email.";
        } else if (!emailRegex.test(email.trim())) {
            nextErrors.email = "Формат email: name@mail.com";
        }

        if (Object.keys(nextErrors).length > 0) {
            setErrors(nextErrors);
            return;
        }

        setIsLoading(true);
        try {
            let emailUpdated = false;
            const currentDisplayName = (user.displayName || '').trim();
            const currentEmail = (user.email || '').trim();

            if (displayName.trim() !== currentDisplayName) {
                await updateProfile(user, { displayName: displayName.trim() });
            }
            if (email.trim() !== currentEmail) {
                await verifyBeforeUpdateEmail(user, email.trim());
                emailUpdated = true;
            }
            
            if (emailUpdated) {
                showMessage('Збережено! Перевірте новий email для підтвердження зміни.');
            } else {
                showMessage('Особисті дані успішно оновлено!');
            }
        } catch (error: any) {
            console.error("Profile update error:", error);
            if (error.code === 'auth/requires-recent-login') {
                showMessage('Для зміни email потрібно вийти та зайти знову.', true);
            } else {
                showMessage(`Помилка: ${error.message || 'Помилка оновлення даних.'}`, true);
            }
        } finally {
            setIsLoading(false);
        }
    };

    const handlePasswordUpdate = async () => {
        const user = auth.currentUser;
        if (!user || !user.email) return;
        
        const nextErrors: Record<string, string> = {};
        if (!currentPassword) {
            nextErrors.currentPassword = 'Вкажи поточний пароль.';
        }

        const passwordRegex = /^(?=.*\d)(?=.*[a-z])(?=.*[A-Z]).{8,}$/;
        if (!newPassword) {
            nextErrors.newPassword = 'Вкажи новий пароль.';
        } else if (!passwordRegex.test(newPassword)) {
            nextErrors.newPassword = 'Пароль: мін. 8 символів, цифри, малі та великі букви.';
        }

        if (newPassword !== confirmPassword) {
            nextErrors.confirmPassword = 'Нові паролі не співпадають.';
        }

        if (Object.keys(nextErrors).length > 0) {
            setErrors(nextErrors);
            return;
        }

        setIsLoading(true);
        try {
            const credential = EmailAuthProvider.credential(user.email, currentPassword);
            await reauthenticateWithCredential(user, credential);
            await updatePassword(user, newPassword);
            
            setCurrentPassword('');
            setNewPassword('');
            setConfirmPassword('');
            showMessage('Пароль успішно змінено!');
        } catch (error: any) {
            if (error.code === 'auth/wrong-password' || error.code === 'auth/invalid-credential') {
                setErrors({ currentPassword: 'Неправильний поточний пароль.' });
            } else {
                showMessage('Помилка зміни пароля.', true);
            }
        } finally {
            setIsLoading(false);
        }
    };

    const handleLogout = async () => {
        try {
            await signOut(auth);
            navigate('/login');
        } catch (error) {
            showMessage('Помилка при виході.', true);
        }
    };

    const handleDeleteAccount = async () => {
        const user = auth.currentUser;
        if (!user) return;

        if (window.confirm('Ви впевнені, що хочете назавжди видалити свій акаунт? Всі дані будуть втрачені!')) {
            setIsLoading(true);
            try {
                await deleteUser(user);
                navigate('/login');
            } catch (error: any) {
                if (error.code === 'auth/requires-recent-login') {
                    showMessage('Для видалення акаунту потрібно вийти та зайти знову.', true);
                } else {
                    showMessage('Помилка видалення акаунту.', true);
                }
                setIsLoading(false);
            }
        }
    };

    const incomeCategories = categories.filter((c) => c.type === 'income');
    const expenseCategories = categories.filter((c) => c.type === 'expense');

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
                {errorMsg && <div style={{ background: 'var(--red)', color: 'white', padding: '12px', marginBottom: '16px', borderRadius: '4px', border: '2px solid #000' }}>{errorMsg}</div>}
                {successMsg && <div style={{ background: 'var(--green)', color: 'white', padding: '12px', marginBottom: '16px', borderRadius: '4px', border: '2px solid #000' }}>{successMsg}</div>}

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
                                <input
                                    className={styles.pixelInput}
                                    value={displayName}
                                    onChange={(e) => {
                                        setDisplayName(e.target.value);
                                        clearFieldError('displayName');
                                    }}
                                    type="text"
                                />
                                {errors.displayName && (
                                    <div className={styles.fieldError}>{errors.displayName}</div>
                                )}
                            </div>
                            <div className={styles.formGroup}>
                                <label className={styles.formLabel}>EMAIL</label>
                                <input
                                    className={styles.pixelInput}
                                    value={email}
                                    onChange={(e) => {
                                        setEmail(e.target.value);
                                        clearFieldError('email');
                                    }}
                                    type="email"
                                />
                                {errors.email && (
                                    <div className={styles.fieldError}>{errors.email}</div>
                                )}
                            </div>
                            <button className={`${styles.pixelButton} ${styles.pixelButtonAmber}`} style={{ width: '100%', justifyContent: 'center', marginTop: '4px' }} type="button" onClick={handleProfileUpdate} disabled={isLoading}>
                                <Save /> {isLoading ? 'Збереження...' : 'Зберегти зміни'}
                            </button>
                        </div>

                        {/* PASSWORD */}
                        <div className={styles.sectionCard}>
                            <div className={styles.sectionCardTitle}><Lock /> Змінити пароль</div>
                            <div className={styles.formGroup}>
                                <label className={styles.formLabel}>ПОТОЧНИЙ ПАРОЛЬ</label>
                                <input
                                    className={styles.pixelInput}
                                    value={currentPassword}
                                    onChange={(e) => {
                                        setCurrentPassword(e.target.value);
                                        clearFieldError('currentPassword');
                                    }}
                                    type="password"
                                    placeholder="••••••••"
                                />
                                {errors.currentPassword && (
                                    <div className={styles.fieldError}>{errors.currentPassword}</div>
                                )}
                            </div>
                            <div className={styles.formGroup}>
                                <label className={styles.formLabel}>НОВИЙ ПАРОЛЬ</label>
                                <input
                                    className={styles.pixelInput}
                                    value={newPassword}
                                    onChange={(e) => {
                                        setNewPassword(e.target.value);
                                        clearFieldError('newPassword');
                                    }}
                                    type="password"
                                    placeholder="••••••••"
                                />
                                {errors.newPassword && (
                                    <div className={styles.fieldError}>{errors.newPassword}</div>
                                )}
                            </div>
                            <div className={styles.formGroup}>
                                <label className={styles.formLabel}>ПІДТВЕРДЖЕННЯ</label>
                                <input
                                    className={styles.pixelInput}
                                    value={confirmPassword}
                                    onChange={(e) => {
                                        setConfirmPassword(e.target.value);
                                        clearFieldError('confirmPassword');
                                    }}
                                    type="password"
                                    placeholder="••••••••"
                                />
                                {errors.confirmPassword && (
                                    <div className={styles.fieldError}>{errors.confirmPassword}</div>
                                )}
                            </div>
                            <button className={styles.pixelButton} style={{ width: '100%', justifyContent: 'center' }} type="button" onClick={handlePasswordUpdate} disabled={isLoading}>
                                <Lock /> {isLoading ? 'Оновлення...' : 'Оновити пароль'}
                            </button>
                        </div>

                        {/* DANGER ZONE */}
                        <div className={styles.sectionCard}>
                            <div className={styles.sectionCardTitle}><WarningDiamond /> Акаунт</div>
                            <div style={{ marginBottom: '12px' }}>
                                <button className={styles.pixelButton} style={{ width: '100%', justifyContent: 'center', background: 'var(--bg3)' }} type="button" onClick={handleLogout} disabled={isLoading}>
                                    <Logout /> Вийти з акаунту
                                </button>
                            </div>
                            <div className={styles.dangerZone}>
                                <div className={styles.dangerZoneTitle}><Skull /> Небезпечна зона</div>
                                <p>Видалення акаунту знищить<br />всі твої дані назавжди.<br />Цю дію не можна скасувати!</p>
                                <button className={styles.pixelButton} style={{ background: 'var(--red)', width: '100%', justifyContent: 'center' }} type="button" onClick={handleDeleteAccount} disabled={isLoading}>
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
                                <button className={`${styles.pixelButton} ${styles.pixelButtonGreen} ${styles.pixelButtonSm}`} type="button" onClick={() => openAddCategory('income')}>
                                    <Plus /> Додати
                                </button>
                            </div>
                            <div className={styles.catList}>
                                {catLoading && incomeCategories.length === 0 && (
                                    <div style={{ fontSize: '7px', color: 'var(--text2)', padding: '8px' }}>Завантаження...</div>
                                )}
                                {!catLoading && incomeCategories.length === 0 && (
                                    <div style={{ fontSize: '7px', color: 'var(--text2)', padding: '8px' }}>Поки немає категорій доходів</div>
                                )}
                                {incomeCategories.map((c) => (
                                    <div className={styles.catRow} key={c.id}>
                                        <span className={styles.catEmoji}>{c.emoji}</span>
                                        <span className={styles.catName}>{c.name}</span>
                                        <div className={styles.catActions}>
                                            <button className={styles.iconBtn} title="Редагувати" type="button" onClick={() => openEditCategory('income', c)}>
                                                <PenSquare />
                                            </button>
                                            <button
                                                className={`${styles.iconBtn} ${styles.iconBtnDanger}`}
                                                type="button"
                                                disabled={deletingCatId === c.id}
                                                onClick={() => handleDeleteCategory(c.id)}
                                            >
                                                <Trash />
                                            </button>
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
                                <button className={`${styles.pixelButton} ${styles.pixelButtonSm}`} type="button" onClick={() => openAddCategory('expense')}>
                                    <Plus /> Додати
                                </button>
                            </div>
                            <div className={styles.catList}>
                                {catLoading && expenseCategories.length === 0 && (
                                    <div style={{ fontSize: '7px', color: 'var(--text2)', padding: '8px' }}>Завантаження...</div>
                                )}
                                {!catLoading && expenseCategories.length === 0 && (
                                    <div style={{ fontSize: '7px', color: 'var(--text2)', padding: '8px' }}>Поки немає категорій витрат</div>
                                )}
                                {expenseCategories.map((c) => (
                                    <div className={styles.catRow} key={c.id}>
                                        <span className={styles.catEmoji}>{c.emoji}</span>
                                        <span className={styles.catName}>{c.name}</span>
                                        <div className={styles.catActions}>
                                            <button className={styles.iconBtn} title="Редагувати" type="button" onClick={() => openEditCategory('expense', c)}>
                                                <PenSquare />
                                            </button>
                                            <button
                                                className={`${styles.iconBtn} ${styles.iconBtnDanger}`}
                                                type="button"
                                                disabled={deletingCatId === c.id}
                                                onClick={() => handleDeleteCategory(c.id)}
                                            >
                                                <Trash />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <CategoryModal
                isOpen={isCategoryModalOpen}
                onClose={() => setIsCategoryModalOpen(false)}
                type={categoryModalType}
                initialData={categoryInitialData ? { name: categoryInitialData.name, emoji: categoryInitialData.emoji } : null}
                onSave={handleSaveCategory}
            />
        </div>
    );
}