import React from 'react';
import styles from './dashboard.module.css';

export interface PieChartItem {
    category: string;
    percent: number;
    color: string;
}

interface PieChartCardProps {
    title: string;
    icon?: React.ReactNode;
    data: PieChartItem[];
}

export default function PieChartCard({ title, icon, data }: PieChartCardProps) {
    let currentPercent = 0;
    const gradientStops = data.map(item => {
        const start = currentPercent;
        const end = currentPercent + item.percent;
        currentPercent = end;
        return `${item.color} ${start}% ${end}%`;
    }).join(', ');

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
                ></div>
                <div className={styles.pieLegend}>
                    {data.map((item, idx) => (
                        <div key={idx} className={styles.pieRow}>
                            <div className={styles.pieDot} style={{ borderColor: item.color }}></div>
                            <div className={styles.pieName}>{item.category}</div>
                            <div className={styles.piePct}>{item.percent}%</div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
