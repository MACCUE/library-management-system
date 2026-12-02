const MS_PER_DAY = 1000 * 60 * 60 * 24;

export function calculateFine(
  dueDate: Date | string | null | undefined,
  returnDate: Date | string | null | undefined,
  ratePerDay = 1,
): number {
  if (!dueDate || !returnDate || ratePerDay <= 0) {
    return 0;
  }

  const due = new Date(dueDate).getTime();
  const returned = new Date(returnDate).getTime();

  if (Number.isNaN(due) || Number.isNaN(returned) || returned <= due) {
    return 0;
  }

  const overdueDays = Math.ceil((returned - due) / MS_PER_DAY);
  return Number((overdueDays * ratePerDay).toFixed(2));
}
