export const mockDashboardStats = {
    balance: 14320,
    balanceChange: 840,
    income: 28500,
    expense: 14180,
    savedPercent: 49.8,
    barChartData: [
        { label: 'Пн', incomeHeight: '40%', expenseHeight: '20%' },
        { label: 'Вв', incomeHeight: '10%', expenseHeight: '50%' },
        { label: 'Ср', incomeHeight: '80%', expenseHeight: '30%' },
        { label: 'Чт', incomeHeight: '20%', expenseHeight: '60%' },
        { label: 'Пт', incomeHeight: '60%', expenseHeight: '40%' },
        { label: 'Сб', incomeHeight: '15%', expenseHeight: '90%' },
        { label: 'Нд', incomeHeight: '5%', expenseHeight: '30%' },
    ],
    expensePieChartData: [
        { category: 'Їжа', percent: 35, color: 'var(--red)' },
        { category: 'Оренда', percent: 25, color: 'var(--accent2)' },
        { category: 'Розваги', percent: 20, color: 'var(--accent4)' },
        { category: 'Інше', percent: 20, color: 'var(--accent3)' },
    ],
    incomePieChartData: [
        { category: 'Зарплата', percent: 70, color: 'var(--green)' },
        { category: 'Фріланс', percent: 20, color: 'var(--accent3)' },
        { category: 'Подарунки', percent: 10, color: 'var(--accent4)' },
    ]
};
