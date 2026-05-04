export interface AppConfig {
  bars: number;
  xStep: number;
  yStep: number;
  diagonalX: number;
  diagonalY: number;
  peakHeight: number;
  plateau: number;
  steepDrop: number;
  steepRange: number;
  gentleDrop: number;
  floor: number;
  brightness: number;
  pitch: number;
  yaw: number;
  dragDamping: number;
  dragElastic: number;
  showGlow: boolean;
  interactiveHover: boolean;
  visualMode: 'W' | 'W/O';
  trailDensity: number;
  trailSpeed: number;
  colorStart: string;
  colorEnd: string;
  colorMode: 'monochrome' | 'gradient' | 'height';
  offsetX: number;
  offsetY: number;
}

export const defaultConfig: AppConfig = {
  bars: 15,
  xStep: 8.45,
  yStep: 4.23,
  diagonalX: 116,
  diagonalY: 58,
  peakHeight: 127,
  plateau: 0.0,
  steepDrop: 30,
  steepRange: 3.0,
  gentleDrop: 7.0,
  floor: 12.0,
  brightness: 1.0,
  pitch: 60,
  yaw: -45,
  dragDamping: 35,
  dragElastic: 0.15,
  showGlow: true,
  interactiveHover: true,
  visualMode: 'W',
  trailDensity: 0.5,
  trailSpeed: 1,
  colorStart: '#5e6ad2',
  colorEnd: '#a5b4fc',
  colorMode: 'monochrome',
  offsetX: 0,
  offsetY: 0,
};

export const presets: Record<string, AppConfig> = {
  isometric: { ...defaultConfig },
  flat: {
    ...defaultConfig,
    showGlow: false,
    interactiveHover: false,
    visualMode: 'W/O',
    plateau: 10,
    floor: 20,
    peakHeight: 20,
    colorStart: '#94a3b8',
    colorMode: 'monochrome',
  },
  stack: {
    ...defaultConfig,
    xStep: 0,
    yStep: 0,
    bars: 24,
    peakHeight: 200,
    plateau: 2,
    steepDrop: 10,
    gentleDrop: 40,
    pitch: 75,
    yaw: -15,
    dragDamping: 50,
    dragElastic: 0.08,
    colorStart: '#f87171',
    colorEnd: '#fcd34d',
    colorMode: 'gradient',
  },
  spread: {
    ...defaultConfig,
    xStep: 20,
    yStep: 5,
    bars: 12,
    peakHeight: 150,
    steepDrop: 45,
    pitch: 45,
    yaw: -60,
    dragDamping: 20,
    dragElastic: 0.35,
    colorStart: '#34d399',
    colorEnd: '#60a5fa',
    colorMode: 'height',
  },
  wave: {
    ...defaultConfig,
    bars: 40,
    xStep: 8,
    yStep: 0,
    peakHeight: 120,
    plateau: 0,
    floor: 40,
    steepDrop: 20,
    pitch: 50,
    yaw: 0,
    dragDamping: 45,
    dragElastic: 0.1,
    colorStart: '#818cf8',
    colorEnd: '#c084fc',
    colorMode: 'gradient',
  },
  tower: {
    ...defaultConfig,
    bars: 8,
    xStep: 45,
    yStep: 15,
    peakHeight: 400,
    plateau: 1,
    floor: 20,
    pitch: 60,
    yaw: -30,
    dragDamping: 20,
    dragElastic: 0.05,
    colorStart: '#fbbf24',
    colorMode: 'monochrome',
  }
};
