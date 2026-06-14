import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import { STARS, CONSTELLATIONS } from '../data/stars'
import type { Star } from '../types'

export type ThemeMode = 'default' | 'eye-care'

export interface ThemeColors {
  sidebarBg: string
  sidebarSurface: string
  sidebarSurfaceHover: string
  textPrimary: string
  textSecondary: string
  textMuted: string
  accent: string
  accentSecondary: string
  canvasBg: string
  starDim: string
  grid: string
  constLine: string
  horizon: string
  label: string
  constLabel: string
}

const THEMES: Record<ThemeMode, ThemeColors> = {
  default: {
    sidebarBg: '#111827',
    sidebarSurface: '#1f2937',
    sidebarSurfaceHover: '#374151',
    textPrimary: '#ffffff',
    textSecondary: '#d1d5db',
    textMuted: '#9ca3af',
    accent: '#60a5fa',
    accentSecondary: '#fbbf24',
    canvasBg: '#000814',
    starDim: 'rgba(255,255,255,0.4)',
    grid: 'rgba(100,100,200,0.15)',
    constLine: 'rgba(100,180,255,0.4)',
    horizon: 'rgba(0,200,100,0.3)',
    label: 'rgba(200,200,255,0.7)',
    constLabel: 'rgba(100,180,255,0.8)'
  },
  'eye-care': {
    sidebarBg: '#1a1a2e',
    sidebarSurface: '#252542',
    sidebarSurfaceHover: '#30305a',
    textPrimary: '#c9c9d4',
    textSecondary: '#a8a8b8',
    textMuted: '#7a7a8a',
    accent: '#8ab4f8',
    accentSecondary: '#f0c674',
    canvasBg: '#0f0f1a',
    starDim: 'rgba(180,180,200,0.35)',
    grid: 'rgba(120,120,180,0.12)',
    constLine: 'rgba(130,160,220,0.35)',
    horizon: 'rgba(80,180,140,0.25)',
    label: 'rgba(170,170,210,0.65)',
    constLabel: 'rgba(130,160,220,0.75)'
  }
}

export const useSkyStore = defineStore('sky', () => {
  const viewDate = ref(new Date())
  const zoom = ref(1.0)
  const panX = ref(0)
  const panY = ref(0)
  const showLabels = ref(true)
  const showConstLines = ref(true)
  const showGrid = ref(true)
  const selectedStar = ref<Star | null>(null)
  const searchQuery = ref('')
  const latitude = ref(39.9) // Beijing default
  const theme = ref<ThemeMode>('default')

  const themeColors = computed(() => THEMES[theme.value])

  function toggleTheme() {
    theme.value = theme.value === 'default' ? 'eye-care' : 'default'
  }

  const localSiderealTime = computed(() => {
    const d = viewDate.value
    const jd = d.getTime() / 86400000 + 2440587.5
    const T = (jd - 2451545.0) / 36525.0
    let lst = 280.46061837 + 360.98564736629 * (jd - 2451545.0) + T * T * (0.000387933 - T / 38710000)
    lst = ((lst % 360) + 360) % 360
    return lst / 15 // convert to hours
  })

  const filteredStars = computed(() => {
    if (!searchQuery.value) return []
    const q = searchQuery.value.toLowerCase()
    return STARS.filter(s => s.name.toLowerCase().includes(q)).slice(0, 5)
  })

  function projectStar(ra: number, dec: number, cx: number, cy: number, scale: number): [number, number] {
    const ha = (localSiderealTime.value - ra) * 15 * Math.PI / 180
    const decRad = dec * Math.PI / 180
    const latRad = latitude.value * Math.PI / 180

    const alt = Math.asin(Math.sin(decRad) * Math.sin(latRad) + Math.cos(decRad) * Math.cos(latRad) * Math.cos(ha))
    const az = Math.atan2(-Math.cos(decRad) * Math.sin(ha), Math.sin(decRad) * Math.cos(latRad) - Math.cos(decRad) * Math.sin(latRad) * Math.cos(ha))

    if (alt < -0.1) return [-999, -999] // below horizon

    const r = (Math.PI / 2 - alt) * scale * 0.45
    const x = cx + panX.value + r * Math.sin(az)
    const y = cy + panY.value - r * Math.cos(az)
    return [x, y]
  }

  function starRadius(mag: number): number {
    return Math.max(1, 5 - mag) * zoom.value
  }

  function spectralColor(spectral: string): string {
    const colors: Record<string, string> = {
      'O': '#9bb0ff', 'B': '#aabfff', 'A': '#cad7ff',
      'F': '#f8f7ff', 'G': '#fff4ea', 'K': '#ffd2a1', 'M': '#ffcc6f'
    }
    return colors[spectral] || '#ffffff'
  }

  function selectStar(x: number, y: number, cx: number, cy: number, scale: number) {
    let closest: Star | null = null
    let minDist = 20
    for (const star of STARS) {
      const [sx, sy] = projectStar(star.ra, star.dec, cx, cy, scale)
      const dist = Math.hypot(sx - x, sy - y)
      if (dist < minDist) { minDist = dist; closest = star }
    }
    selectedStar.value = closest
  }

  return {
    viewDate, zoom, panX, panY, showLabels, showConstLines, showGrid,
    selectedStar, searchQuery, latitude, theme, themeColors, localSiderealTime, filteredStars,
    projectStar, starRadius, spectralColor, selectStar, toggleTheme,
    STARS, CONSTELLATIONS
  }
})
