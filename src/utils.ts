export type ReportPeriod = 'Today' | 'This week'

export function formatRupees(amount: number) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount)
}

export function isToday(dateValue: string, now = new Date()) {
  const date = new Date(dateValue)
  return !Number.isNaN(date.getTime()) &&
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate()
}

export function isThisWeek(dateValue: string, now = new Date()) {
  const date = new Date(dateValue)
  if (Number.isNaN(date.getTime())) return false
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const daysSinceMonday = (start.getDay() + 6) % 7
  start.setDate(start.getDate() - daysSinceMonday)
  const end = new Date(start)
  end.setDate(start.getDate() + 7)
  return date >= start && date < end
}

export function ordersForPeriod<T extends { createdAt: string }>(
  orders: T[],
  period: ReportPeriod,
  now = new Date(),
) {
  return orders.filter(order => period === 'Today'
    ? isToday(order.createdAt, now)
    : isThisWeek(order.createdAt, now))
}

export function getPeriodLabel(period: ReportPeriod, now = new Date()) {
  if (period === 'Today') {
    return new Intl.DateTimeFormat('en-IN', {
      weekday: 'long',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(now)
  }

  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  start.setDate(start.getDate() - ((start.getDay() + 6) % 7))
  const end = new Date(start)
  end.setDate(start.getDate() + 6)
  const formatDate = (date: Date) => new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
  }).format(date)

  return `${formatDate(start)} – ${formatDate(end)}, ${end.getFullYear()}`
}
