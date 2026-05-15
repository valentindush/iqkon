export type LogoType =
  | 'lettermark'
  | 'wordmark'
  | 'icon_mark'
  | 'combination_mark'
  | 'monogram'
  | 'emblem'
  | 'abstract_mark'
  | 'pictorial_mark';

export type LogoStyle =
  | 'minimal'
  | 'geometric'
  | 'bold'
  | 'rounded'
  | 'sharp'
  | 'outlined'
  | 'filled'
  | 'gradient'
  | 'duotone'
  | 'isometric'
  | 'monoline'
  | 'futuristic';

export interface GenerationInput {
  appName: string;
  description: string;
  category?: string;
  audience?: string;
  logoType: LogoType;
  style: LogoStyle;
  primaryColor: string;
  secondaryColor?: string;
  accentColor?: string;
}

export interface GenerationResult {
  svgs: string[];
  provider: 'claude' | 'recraft';
  model: string;
  durationMs: number;
}

export interface AIProvider {
  name: 'claude' | 'recraft';
  generate(input: GenerationInput, variationCount: number): Promise<GenerationResult>;
}
