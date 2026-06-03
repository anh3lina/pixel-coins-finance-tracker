import { useEffect, useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { Coins, ChartBarBig, CreditCard, User as UserIcon, Logout } from 'pixelarticons/react';
import { onAuthStateChanged, signOut, type User } from 'firebase/auth';
import { auth } from '../services/firebase';
import styles from './layout.module.css';

export default function Layout() {
    const [user, setUser] = useState<User | null>(auth.currentUser);
    const navigate = useNavigate();
    const navLinkClass = ({ isActive }: { isActive: boolean }) =>
        `${styles.navItem} ${isActive ? styles.navItemActive : ''}`.trim();

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
            setUser(nextUser);
        });

        return () => unsubscribe();
    }, []);

    const handleLogout = async () => {
        await signOut(auth);
        navigate('/login');
    };

    const displayName = user?.displayName?.trim() || 'Користувач';
    const displayEmail = user?.email || '—';

    return (
        <div className={styles.appRoot}>
            <nav className={styles.sidebar} aria-label="Основна навігація">
                <div className={styles.sidebarLogo}>
                    <span className={styles.coinIcon} aria-hidden="true">
                        <Coins />
                    </span>
                    <h1>PixelCoins</h1>
                    <span className={styles.tagline}>твій фінансовий піксель</span>
                </div>

                <div className={styles.sidebarNav}>
                    <div className={styles.navSectionTitle}>головне</div>
                    <NavLink to="/" end className={navLinkClass}>
                        <span className={styles.navIcon} aria-hidden="true">
                            <ChartBarBig />
                        </span>
                        <span>Дашборд</span>
                    </NavLink>
                    <NavLink to="/transactions" className={navLinkClass}>
                        <span className={styles.navIcon} aria-hidden="true">
                            <CreditCard />
                        </span>
                        <span>Транзакції</span>
                    </NavLink>

                    <div className={styles.navSectionTitle}>аккаунт</div>
                    <NavLink to="/profile" className={navLinkClass}>
                        <span className={styles.navIcon} aria-hidden="true">
                            <UserIcon />
                        </span>
                        <span>Профіль</span>
                    </NavLink>

                    <div className={styles.navSectionTitle}>інше</div>
                    <button
                        className={`${styles.navItem} ${styles.navButton}`}
                        type="button"
                        onClick={handleLogout}
                    >
                        <span className={styles.navIcon} aria-hidden="true">
                            <Logout />
                        </span>
                        <span>Вийти</span>
                    </button>
                </div>

                <div className={styles.sidebarUser}>
                    <div className={styles.userAvatar} aria-hidden="true">
                        <UserIcon />
                    </div>
                    <div className={styles.userInfo}>
                        <div className={styles.userName}>{displayName}</div>
                        <div className={styles.userEmail}>{displayEmail}</div>
                    </div>
                </div>
            </nav>

            <main className={styles.main}>
                <Outlet />
            </main>
        </div>
    );
}