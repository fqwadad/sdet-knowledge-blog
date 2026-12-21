export const defaultCoverTimeZone = 'Asia/Shanghai'

export const coverTimeOptions = [
  { value: defaultCoverTimeZone, label: '中国时间' },
  { value: 'device', label: '跟随设备' },
  { value: 'Asia/Tokyo', label: '东京' },
  { value: 'Europe/London', label: '伦敦' },
  { value: 'America/Los_Angeles', label: '洛杉矶' },
] as const

export type CoverTimeZone = (typeof coverTimeOptions)[number]['value']
export type CoverPeriod = 'dawn' | 'day' | 'dusk' | 'night'

export function getCoverTimeZone(value: unknown): CoverTimeZone {
  return coverTimeOptions.find((option) => option.value === value)?.value ?? defaultCoverTimeZone
}

export function getCoverPeriod(time: Date, zone: CoverTimeZone): CoverPeriod {
  const hour =
    zone === 'device'
      ? time.getHours()
      : Number(
          new Intl.DateTimeFormat('en-GB', {
            timeZone: zone,
            hour: '2-digit',
            hourCycle: 'h23',
          }).format(time),
        )

  if (hour < 5 || hour >= 20) return 'night'
  if (hour < 9) return 'dawn'
  if (hour < 17) return 'day'
  return 'dusk'
}
