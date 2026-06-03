import { useState } from 'react';

import {
    Coins,
    ArrowUp,
    ArrowDown,
    Lightbulb,
    ChartBarBig
} from 'pixelarticons/react';
import styles from './dashboard.module.css';
import { mockDashboardStats } from './mockDashboard';
import PieChartCard from './PieChartCard';

export default function Dashboard() {
    const [period, setPeriod] = useState('week');

    return (
        <div className={styles.page}>
            <header className={styles.pageHeader}>
                <div className={styles.pageTitle}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <ChartBarBig />
                        <span>Дашборд</span>
                    </div>
                    <span className={styles.pageSubtitle}>Червень 2026 · огляд фінансів</span>
                </div>
            </header>

            <div className={styles.pageBody}>
                {/* SUMMARY CARDS */}
                <div className={styles.sectionTitle}>загальні показники</div>
                <div className={styles.summaryGrid}>
                    <div className={styles.summaryCard} style={{ '--card-accent': '#56e39f', '--card-color': '#56e39f' } as React.CSSProperties}>
                        <span className={styles.cardIcon}><Coins /></span>
                        <div className={styles.cardLabel}>ПОТОЧНИЙ БАЛАНС</div>
                        <div className={styles.cardValue}>₴{mockDashboardStats.balance.toLocaleString('uk-UA')}</div>
                        <div className={styles.cardSub}>+₴{mockDashboardStats.balanceChange} з минулого місяця</div>
                    </div>
                    <div className={styles.summaryCard} style={{ '--card-accent': '#56e39f', '--card-color': '#56e39f' } as React.CSSProperties}>
                        <span className={styles.cardIcon}><ArrowUp /></span>
                        <div className={styles.cardLabel}>ДОХОДИ ЗА МІСЯЦЬ</div>
                        <div className={styles.cardValue}>₴{mockDashboardStats.income.toLocaleString('uk-UA')}</div>
                        <div className={styles.cardSub}>Зарплата + фріланс</div>
                    </div>
                    <div className={styles.summaryCard} style={{ '--card-accent': '#ff6b6b', '--card-color': '#ff6b6b' } as React.CSSProperties}>
                        <span className={styles.cardIcon}><ArrowDown /></span>
                        <div className={styles.cardLabel}>ВИТРАТИ ЗА МІСЯЦЬ</div>
                        <div className={styles.cardValue}>₴{mockDashboardStats.expense.toLocaleString('uk-UA')}</div>
                        <div className={styles.cardSub}>9 категорій витрат</div>
                    </div>
                    <div className={styles.summaryCard} style={{ '--card-accent': '#c77dff', '--card-color': '#c77dff' } as React.CSSProperties}>
                        <span className={styles.cardIcon}><Lightbulb /></span>
                        <div className={styles.cardLabel}>ЗБЕРЕЖЕНО</div>
                        <div className={styles.cardValue}>{mockDashboardStats.savedPercent}%</div>
                        <div className={styles.cardSub}>ціль: 40% → виконано!</div>
                    </div>
                </div>

                {/* CHARTS ROW */}
                <div className={styles.sectionTitle}>аналітика</div>
                <div className={styles.chartsRow}>
                    {/* BAR CHART */}
                    <div className={styles.chartCard}>
                        <div className={styles.chartCardTitle}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <span>Доходи vs Витрати</span>
                            </div>
                            <div className={styles.periodSwitcher}>
                                <button className={`${styles.periodBtn} ${period === 'day' ? styles.periodBtnActive : ''}`} onClick={() => setPeriod('day')}>День</button>
                                <button className={`${styles.periodBtn} ${period === 'week' ? styles.periodBtnActive : ''}`} onClick={() => setPeriod('week')}>Тиждень</button>
                                <button className={`${styles.periodBtn} ${period === 'month' ? styles.periodBtnActive : ''}`} onClick={() => setPeriod('month')}>Місяць</button>
                                <button className={`${styles.periodBtn} ${period === 'year' ? styles.periodBtnActive : ''}`} onClick={() => setPeriod('year')}>Рік</button>
                            </div>
                        </div>
                        <div className={styles.barChart}>
                            {mockDashboardStats.barChartData.map((data, idx) => (
                                <div key={idx} className={styles.barGroup}>
                                    <div className={styles.barWrap}>
                                        <div className={`${styles.bar} ${styles.barIncome}`} style={{ height: data.incomeHeight }}></div>
                                        <div className={`${styles.bar} ${styles.barExpense}`} style={{ height: data.expenseHeight }}></div>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div className={styles.barLabels}>
                            {mockDashboardStats.barChartData.map((data, idx) => (
                                <div key={idx} className={styles.barLabel}>{data.label}</div>
                            ))}
                        </div>
                        <div className={styles.chartLegend}>
                            <div className={styles.legendItem}><div className={styles.legendDot} style={{ background: 'var(--green)' }}></div>Доходи</div>
                            <div className={styles.legendItem}><div className={styles.legendDot} style={{ background: 'var(--red)' }}></div>Витрати</div>
                        </div>
                    </div>

                    {/* PIE CHARTS */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', flex: 1, minHeight: 0 }}>
                        <PieChartCard
                            title="Витрати за категоріями"
                            data={mockDashboardStats.expensePieChartData}
                        />
                        <PieChartCard
                            title="Доходи за категоріями"
                            data={mockDashboardStats.incomePieChartData}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}