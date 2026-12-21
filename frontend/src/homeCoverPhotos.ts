import coverDawn from './assets/cover-dawn.jpg'
import coverDay from './assets/cover-day.jpg'
import coverDusk from './assets/cover-dusk.jpg'
import coverNight from './assets/cover-night.jpg'
import type { CoverPeriod } from './homeCoverTime'

interface CoverPhoto {
  src: string
  place: string
  timeLabel: string
  captureTime?: string
  photographer: string
  sourceUrl: string
  license: string
  licenseUrl?: string
}

export const coverPhotos: Record<CoverPeriod, CoverPhoto> = {
  dawn: {
    src: coverDawn,
    place: '老挝 · 万荣',
    timeLabel: '清晨',
    captureTime: '06:02',
    photographer: 'Basile Morin',
    sourceUrl:
      'https://commons.wikimedia.org/wiki/File:Karst_peaks_mist_and_colorful_clouds_at_sunrise_seen_from_Mount_Nam_Xay_in_Vang_Vieng_Laos.jpg',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
  },
  day: {
    src: coverDay,
    place: '加拿大 · 梦莲湖',
    timeLabel: '白天',
    photographer: 'Gorgo',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Moraine_Lake_17092005.jpg',
    license: '公有领域',
  },
  dusk: {
    src: coverDusk,
    place: '捷克 · 利普诺湖',
    timeLabel: '黄昏',
    captureTime: '20:17',
    photographer: 'Jan Fidler',
    sourceUrl:
      'https://commons.wikimedia.org/wiki/File:Colorful_idyllic_sunset_landscape_at_lake_Lipno.jpg',
    license: 'CC BY 2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/',
  },
  night: {
    src: coverNight,
    place: '美国 · 阿拉斯加熊湖',
    timeLabel: '夜晚',
    photographer: 'Joshua Strang（美国空军）',
    sourceUrl:
      'https://commons.wikimedia.org/wiki/File:Aurora_borealis_over_Eielson_Air_Force_Base,_Alaska.jpg',
    license: '公有领域',
  },
}
