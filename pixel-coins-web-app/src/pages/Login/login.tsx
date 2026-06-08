import { type FormEvent, useState } from 'react';
import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    updateProfile,
} from 'firebase/auth';
import { useNavigate } from 'react-router-dom';
import { auth } from '../../services/firebase';
import styles from './login.module.css';

type FieldErrors = {
    name?: string;
    email?: string;
    password?: string;
    confirmPassword?: string;
    form?: string;
};

const mapAuthError = (code?: string): FieldErrors => {
    switch (code) {
        case 'auth/invalid-email':
            return { email: 'Некоректний email.' };
        case 'auth/user-disabled':
            return { form: 'Цей акаунт вимкнено.' };
        case 'auth/user-not-found':
        case 'auth/wrong-password':
        case 'auth/invalid-credential':
        case 'auth/invalid-login-credentials':
            return { form: 'Неправильний email або пароль.' };
        case 'auth/email-already-in-use':
            return { email: 'Email вже використовується.' };
        case 'auth/weak-password':
            return { password: 'Пароль занадто слабкий.' };
        case 'auth/too-many-requests':
            return { form: 'Забагато спроб. Спробуй пізніше.' };
        default:
            return { form: 'Сталася помилка. Спробуй ще раз.' };
    }
};

export default function Login() {
    const [mode, setMode] = useState<'login' | 'register'>('login');
    const [displayName, setDisplayName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [errors, setErrors] = useState<FieldErrors>({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    const isRegister = mode === 'register';
    const navigate = useNavigate();

    const switchMode = (nextMode: 'login' | 'register') => {
        if (nextMode === mode) {
            return;
        }
        setMode(nextMode);
        setErrors({});
        setPassword('');
        setConfirmPassword('');
        if (nextMode === 'login') {
            setDisplayName('');
        }
    };

    const clearFieldError = (field: keyof FieldErrors) => {
        setErrors((prev) => {
            if (!prev[field] && !prev.form) {
                return prev;
            }
            return { ...prev, [field]: undefined, form: undefined };
        });
    };

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setErrors({});

        const trimmedEmail = email.trim();
        const trimmedName = displayName.trim();
        const nextErrors: FieldErrors = {};

        if (isRegister && !trimmedName) {
            nextErrors.name = "Вкажи ім'я.";
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!trimmedEmail) {
            nextErrors.email = 'Вкажи email.';
        } else if (!emailRegex.test(trimmedEmail)) {
            nextErrors.email = 'Формат email: name@mail.com';
        }

        if (!password) {
            nextErrors.password = 'Вкажи пароль.';
        } else if (isRegister) {
            const passwordRegex = /^(?=.*\d)(?=.*[a-z])(?=.*[A-Z]).{8,}$/;
            if (!passwordRegex.test(password)) {
                nextErrors.password = 'Пароль: мін. 8 символів, цифри, малі та великі букви.';
            }
        }

        if (isRegister && password !== confirmPassword) {
            nextErrors.confirmPassword = 'Паролі не співпадають.';
        }

        if (Object.keys(nextErrors).length > 0) {
            setErrors(nextErrors);
            return;
        }

        setIsSubmitting(true);

        try {
            if (isRegister) {
                const credential = await createUserWithEmailAndPassword(
                    auth,
                    trimmedEmail,
                    password,
                );

                if (trimmedName) {
                    await updateProfile(credential.user, { displayName: trimmedName });
                }
            } else {
                await signInWithEmailAndPassword(auth, trimmedEmail, password);
            }

            navigate('/');
        } catch (submitError) {
            const errorCode = (submitError as { code?: string }).code;
            setErrors(mapAuthError(errorCode));
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className={styles.loginRoot}>
            <div className={styles.authWrapper}>
                <section className={styles.authLeft}>
                    <span className={styles.authPixelArt} aria-hidden="true">
                        {isRegister ? '🌟' : '🪙'}
                    </span>
                    <h2>{isRegister ? 'Приєднуйся!' : 'PixelCoins'}</h2>
                    <p>
                        {isRegister ? (
                            <>
                                Починай стежити<br />
                                за своїми фінансами<br />
                                вже сьогодні. Безкоштовно!
                            </>
                        ) : (
                            <>
                                Твій помічник<br />
                                для обліку фінансів.<br />
                                Простий, зручний, піксельний!
                            </>
                        )}
                    </p>
                </section>

                <section className={styles.authRight}>
                    <form
                        className={styles.authForm}
                        onSubmit={handleSubmit}
                        noValidate
                    >
                        <div className={styles.authLogo}>
                            <h1>{isRegister ? 'Реєстрація' : 'Вхід'}</h1>
                            <p>
                                {isRegister
                                    ? 'Створи свій акаунт'
                                    : 'Введи дані щоб продовжити'}
                            </p>
                        </div>

                        {isRegister && (
                            <div className={styles.formGroup}>
                                <label className={styles.formLabel} htmlFor="register-name">
                                    ІМ'Я
                                </label>
                                <input
                                    className={styles.pixelInput}
                                    id="register-name"
                                    type="text"
                                    placeholder="Аня Коваленко"
                                    autoComplete="name"
                                    value={displayName}
                                    onChange={(event) => {
                                        setDisplayName(event.target.value);
                                        clearFieldError('name');
                                    }}
                                    aria-invalid={Boolean(errors.name)}
                                    aria-describedby={
                                        errors.name ? 'register-name-error' : undefined
                                    }
                                />
                                {errors.name && (
                                    <div
                                        className={styles.fieldError}
                                        id="register-name-error"
                                        role="alert"
                                    >
                                        {errors.name}
                                    </div>
                                )}
                            </div>
                        )}

                        <div className={styles.formGroup}>
                            <label className={styles.formLabel} htmlFor="auth-email">
                                EMAIL
                            </label>
                            <input
                                className={styles.pixelInput}
                                id="auth-email"
                                type="email"
                                placeholder="anya@mail.com"
                                autoComplete="email"
                                value={email}
                                onChange={(event) => {
                                    setEmail(event.target.value);
                                    clearFieldError('email');
                                }}
                                aria-invalid={Boolean(errors.email)}
                                aria-describedby={
                                    errors.email ? 'auth-email-error' : undefined
                                }
                            />
                            {errors.email && (
                                <div
                                    className={styles.fieldError}
                                    id="auth-email-error"
                                    role="alert"
                                >
                                    {errors.email}
                                </div>
                            )}
                        </div>

                        <div className={styles.formGroup}>
                            <label className={styles.formLabel} htmlFor="auth-password">
                                ПАРОЛЬ
                            </label>
                            <input
                                className={styles.pixelInput}
                                id="auth-password"
                                type="password"
                                placeholder={isRegister ? 'мінімум 8 символів' : '••••••••'}
                                autoComplete={isRegister ? 'new-password' : 'current-password'}
                                value={password}
                                onChange={(event) => {
                                    setPassword(event.target.value);
                                    clearFieldError('password');
                                }}
                                aria-invalid={Boolean(errors.password)}
                                aria-describedby={
                                    errors.password ? 'auth-password-error' : undefined
                                }
                            />
                            {errors.password && (
                                <div
                                    className={styles.fieldError}
                                    id="auth-password-error"
                                    role="alert"
                                >
                                    {errors.password}
                                </div>
                            )}
                        </div>

                        {isRegister && (
                            <div className={styles.formGroup}>
                                <label className={styles.formLabel} htmlFor="register-password-repeat">
                                    ПОВТОР ПАРОЛЯ
                                </label>
                                <input
                                    className={styles.pixelInput}
                                    id="register-password-repeat"
                                    type="password"
                                    placeholder="повтори пароль"
                                    autoComplete="new-password"
                                    value={confirmPassword}
                                    onChange={(event) => {
                                        setConfirmPassword(event.target.value);
                                        clearFieldError('confirmPassword');
                                    }}
                                    aria-invalid={Boolean(errors.confirmPassword)}
                                    aria-describedby={
                                        errors.confirmPassword
                                            ? 'register-password-repeat-error'
                                            : undefined
                                    }
                                />
                                {errors.confirmPassword && (
                                    <div
                                        className={styles.fieldError}
                                        id="register-password-repeat-error"
                                        role="alert"
                                    >
                                        {errors.confirmPassword}
                                    </div>
                                )}
                            </div>
                        )}

                        <button
                            className={`${styles.pixelButton} ${styles.pixelButtonGreen} ${styles.fullWidthButton} ${styles.primaryButton}`}
                            type="submit"
                            disabled={isSubmitting}
                        >
                            {isSubmitting
                                ? '⏳ Обробка...'
                                : isRegister
                                    ? '▶ СТВОРИТИ АКАУНТ'
                                    : '▶ УВІЙТИ'}
                        </button>

                        {errors.form && (
                            <div className={styles.authError} role="alert">
                                {errors.form}
                            </div>
                        )}

                        <div className={styles.authFooter}>
                            {isRegister ? 'Вже є акаунт?' : 'Нема акаунту?'}{' '}
                            <button
                                className={styles.linkButton}
                                type="button"
                                onClick={() =>
                                    switchMode(isRegister ? 'login' : 'register')
                                }
                                disabled={isSubmitting}
                            >
                                {isRegister ? 'Увійти' : 'Зареєструватись'}
                            </button>
                        </div>
                    </form>
                </section>
            </div>
        </div>
    );
}