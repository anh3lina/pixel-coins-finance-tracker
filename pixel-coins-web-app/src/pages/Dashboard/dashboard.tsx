import { useState, useEffect, useCallback } from 'react';
import {
    Coins,
    ArrowUp,
    ArrowDown,
    Lightbulb,
    ChartBarBig,
} from 'pixelarticons/react';
import styles from './dashboard.module.css';
import PieChartCard from './PieChartCard';
import { api, type MonthlySummary, type ChartsData, type BarBucket } from '../../services/api';

type Period = 'week' | 'month' | 'year';

const PERIOD_LABELS: Record<Period, string> = {
    week: 'Тиждень',
    month: 'Місяць',
    year: 'Рік',
};

const fmt = (n: number) =>
    '₴' + Math.abs(n).toLocaleString('uk-UA', { minimumFractionDigits: 0, maximumFractionDigits: 0 });

function computeBarHeights(data: BarBucket[]) {
    const maxVal = Math.max(...data.map(d => Math.max(d.income, d.expense)), 1);
    return data.map(d => ({
        label: d.label,
        incomeHeight: `${Math.max((d.income / maxVal) * 100, d.income > 0 ? 4 : 0)}%`,
        expenseHeight: `${Math.max((d.expense / maxVal) * 100, d.expense > 0 ? 4 : 0)}%`,
        income: d.income,
        expense: d.expense,
    }));
}

export default function Dashboard() {
    const [period, setPeriod] = useState<Period>('month');

    // Summary cards — load once on mount
    const [summary, setSummary] = useState<MonthlySummary | null>(null);
    const [summaryLoading, setSummaryLoading] = useState(true);
    const [summaryError, setSummaryError] = useState('');

    // Charts — reload when period changes
    const [charts, setCharts] = useState<ChartsData | null>(null);
    const [chartsLoading, setChartsLoading] = useState(true);
    const [chartsError, setChartsError] = useState('');

    // Load summary once
    useEffect(() => {
        setSummaryLoading(true);
        setSummaryError('');
        api.getSummary()
            .then(setSummary)
            .catch((e: any) => setSummaryError(e.message ?? 'Помилка'))
            .finally(() => setSummaryLoading(false));
    }, []);

    // Load charts when period changes
    const loadCharts = useCallback(async (p: Period) => {
        setChartsLoading(true);
        setChartsError('');
        try {
            const data = await api.getCharts(p);
            setCharts(data);
        } catch (e: any) {
            setChartsError(e.message ?? 'Помилка завантаження графіків');
        } finally {
            setChartsLoading(false);
        }
    }, []);

    useEffect(() => {
        loadCharts(period);
    }, [period, loadCharts]);

    const barData = charts ? computeBarHeights(charts.barChart) : [];

    return (
        <div className={styles.page}>
            <header className={styles.pageHeader}>
                <div className={styles.pageTitle}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <ChartBarBig />
                        <span>Дашборд</span>
                    </div>
                    <span className={styles.pageSubtitle}>
                        {summary ? `${summary.monthName} · огляд фінансів` : 'Завантаження...'}
                    </span>
                </div>
            </header>

            <div className={styles.pageBody}>
                {summaryError && (
                    <div style={{ color: 'var(--red)', fontSize: '8px', marginBottom: '16px', padding: '12px', background: 'var(--card)', border: '2px solid var(--red)' }}>
                        ⚠️ {summaryError}
                    </div>
                )}

                {/* SUMMARY CARDS — always current month, load once */}
                <div className={styles.sectionTitle}>
                    загальні показники за {summary?.monthName ?? '...'}
                </div>
                <div className={styles.summaryGrid}>
                    <div
                        className={styles.summaryCard}
                        style={{ '--card-accent': '#56e39f', '--card-color': (summary?.balance ?? 0) >= 0 ? '#56e39f' : '#ff6b6b' } as React.CSSProperties}
                    >
                        <span className={styles.cardIcon}><Coins /></span>
                        <div className={styles.cardLabel}>ПОТОЧНИЙ БАЛАНС</div>
                        <div className={styles.cardValue}>
                            {summaryLoading ? '...' : `${(summary?.balance ?? 0) >= 0 ? '+' : '-'}${fmt(summary?.balance ?? 0)}`}
                        </div>
                        <div className={styles.cardSub}>доходи мінус витрати</div>
                    </div>

                    <div
                        className={styles.summaryCard}
                        style={{ '--card-accent': '#56e39f', '--card-color': '#56e39f' } as React.CSSProperties}
                    >
                        <span className={styles.cardIcon}><ArrowUp /></span>
                        <div className={styles.cardLabel}>ДОХОДИ ЗА МІСЯЦЬ</div>
                        <div className={styles.cardValue}>
                            {summaryLoading ? '...' : fmt(summary?.totalIncome ?? 0)}
                        </div>
                        <div className={styles.cardSub}>
                            {!summaryLoading && (summary?.totalIncome ?? 0) === 0 ? 'Немає доходів' : 'Всі надходження'}
                        </div>
                    </div>

                    <div
                        className={styles.summaryCard}
                        style={{ '--card-accent': '#ff6b6b', '--card-color': '#ff6b6b' } as React.CSSProperties}
                    >
                        <span className={styles.cardIcon}><ArrowDown /></span>
                        <div className={styles.cardLabel}>ВИТРАТИ ЗА МІСЯЦЬ</div>
                        <div className={styles.cardValue}>
                            {summaryLoading ? '...' : fmt(summary?.totalExpense ?? 0)}
                        </div>
                        <div className={styles.cardSub}>
                            {!summaryLoading && (summary?.totalExpense ?? 0) === 0 ? 'Немає витрат' : 'Всі видатки'}
                        </div>
                    </div>

                    <div
                        className={styles.summaryCard}
                        style={{ '--card-accent': '#c77dff', '--card-color': '#c77dff' } as React.CSSProperties}
                    >
                        <span className={styles.cardIcon}><Lightbulb /></span>
                        <div className={styles.cardLabel}>ЗБЕРЕЖЕНО</div>
                        <div className={styles.cardValue}>
                            {summaryLoading ? '...' : `${summary?.savedPercent ?? 0}%`}
                        </div>
                        <div className={styles.cardSub}>
                            {(summary?.savedPercent ?? 0) >= 20 ? '🎉 Ціль виконано!' : 'Ціль: 20% заощаджень'}
                        </div>
                    </div>
                </div>

                {/* CHARTS ROW — update when period changes */}
                <div className={styles.sectionTitle}>аналітика</div>
                {chartsError && (
                    <div style={{ color: 'var(--red)', fontSize: '8px', marginBottom: '12px' }}>
                        ⚠️ {chartsError}
                    </div>
                )}
                <div className={styles.chartsRow}>
                    {/* BAR CHART */}
                    <div className={styles.chartCard}>
                        <div className={styles.chartCardTitle}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <span>Доходи vs Витрати</span>
                            </div>
                            <div className={styles.periodSwitcher}>
                                {(Object.keys(PERIOD_LABELS) as Period[]).map((p) => (
                                    <button
                                        key={p}
                                        className={`${styles.periodBtn} ${period === p ? styles.periodBtnActive : ''}`}
                                        onClick={() => setPeriod(p)}
                                        type="button"
                                    >
                                        {PERIOD_LABELS[p]}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {chartsLoading ? (
                            <div className={styles.barEmpty}>⏳ Завантаження...</div>
                        ) : barData.length === 0 ? (
                            <div className={styles.barEmpty}>Немає транзакцій за цей період</div>
                        ) : (
                            <>
                                <div className={styles.barChart}>
                                    {barData.map((d, idx) => (
                                        <div
                                            key={idx}
                                            className={styles.barGroup}
                                            title={`${d.label}: +₴${d.income.toLocaleString('uk-UA')} / -₴${d.expense.toLocaleString('uk-UA')}`}
                                        >
                                            <div className={styles.barWrap}>
                                                <div className={`${styles.bar} ${styles.barIncome}`} style={{ height: d.incomeHeight }} />
                                                <div className={`${styles.bar} ${styles.barExpense}`} style={{ height: d.expenseHeight }} />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                                <div className={styles.barLabels}>
                                    {barData.map((d, idx) => (
                                        <div key={idx} className={styles.barLabel}>{d.label}</div>
                                    ))}
                                </div>
                            </>
                        )}

                        <div className={styles.chartLegend}>
                            <div className={styles.legendItem}><div className={styles.legendDot} style={{ background: 'var(--green)' }} />Доходи</div>
                            <div className={styles.legendItem}><div className={styles.legendDot} style={{ background: 'var(--red)' }} />Витрати</div>
                        </div>
                    </div>

                    {/* PIE CHARTS */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', flex: 1, minHeight: 0 }}>
                        <PieChartCard
                            title="Витрати за категоріями"
                            data={charts?.expensePie ?? []}
                            isLoading={chartsLoading}
                        />
                        <PieChartCard
                            title="Доходи за категоріями"
                            data={charts?.incomePie ?? []}
                            isLoading={chartsLoading}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}