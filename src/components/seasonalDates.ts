const ecuadorCalendar = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'America/Guayaquil', year: 'numeric', month: 'numeric', day: 'numeric',
});

export function seasonalDates(date: Date) {
  const parts = ecuadorCalendar.formatToParts(date);
  const read = (type: string) => Number(parts.find(part => part.type === type)?.value);
  const year = read('year'), month = read('month'), day = read('day');
  const seasonYear = month === 1 ? year - 1 : year;
  const today = Date.UTC(year, month - 1, day);
  const journeyStart = Date.UTC(seasonYear, 11, 21);
  const journeyEnd = Date.UTC(seasonYear + 1, 0, 6);
  const journey = Math.min(1, Math.max(0, (today - journeyStart) / (journeyEnd - journeyStart)));
  return {
    christmasSeason: month === 11 || month === 12 || (month === 1 && day <= 6),
    born: month === 12 && day >= 25 || month === 1 && day <= 6,
    monigote: month === 12 && day >= 26,
    burning: month === 12 && day === 31,
    newYearCelebration: month === 12 && day === 31 || month === 1 && day === 1,
    newYear: seasonYear + 1,
    journey,
  };
}
