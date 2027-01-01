import { TDoughnutChartData } from '../types'

export const profitBackground = 'primary'
export const expensesBackground = 'backgroundCardPrimary'
export const earningsBackground = 'secondary'

export const doughnutChartData: TDoughnutChartData = {
  labels: ['Profit', 'Expenses'],
  datasets: [
    {
      label: 'Yearly Breakdown',
      backgroundColor: [profitBackground, earningsBackground],
      data: [432, 167],
    },
  ],
}
