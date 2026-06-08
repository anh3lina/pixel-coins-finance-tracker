import React from 'react';
import styles from './dashboard.module.css';
import type { PieSlice } from '../../services/api';

interface PieChartCardProps {
    title: string;
    icon?: React.ReactNode;
    data: PieSlice[];
    isLoading?: boolean;
}

export default function PieChartCard({ title, icon, data, isLoading }: PieChartCardProps) {
    if (isLoading) {
        return (
            <div className={styles.chartCard} style={{ flex: 1 }}>
                <div className={styles.chartCardTitle}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        {icon}
                        <span>{title}</span>
                    </div>
                </div>
                <div className={styles.pieEmpty}>⏳ Завантаження...</div>
            </div>
        );
    }

    if (data.length === 0) {
        return (
            <div className={styles.chartCard} style={{ flex: 1 }}>
                <div className={styles.chartCardTitle}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        {icon}
                        <span>{title}</span>
                    </div>
                </div>
                <div className={styles.pieEmpty}>Немає даних за цей період</div>
            </div>
        );
    }

    let currentPercent = 0;
    const gradientStops = data.map(item => {
        const start = currentPercent;
        const end = currentPercent + item.percent;
        currentPercent = end;
        return `${item.color} ${start}% ${end}%`;
    }).join(', ');

    const fmtAmt = (n: number) =>
        '₴' + n.toLocaleString('uk-UA', { minimumFractionDigits: 0, maximumFractionDigits: 0 });

    return (
        <div className={styles.chartCard} style={{ flex: 1 }}>
            <div className={styles.chartCardTitle}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {icon}
                    <span>{title}</span>
                </div>
            </div>
            <div className={styles.pieWrap}>
                <div
                    className={styles.pieCanvasWrap}
                    style={{ background: `conic-gradient(${gradientStops})` }}
                />
                <div className={styles.pieLegend}>
                    {data.map((item, idx) => (
                        <div
                            key={idx}
                            className={styles.pieRow}
                            title={`${item.emoji} ${item.category}: ${fmtAmt(item.amount)}`}
                        >
                            <div className={styles.pieDot} style={{ background: item.color, borderColor: item.color }} />
                            <div className={styles.pieEmoji}>{item.emoji}</div>
                            <div className={styles.pieName}>{item.category}</div>
                            <div className={styles.piePct}>{item.percent}%</div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
