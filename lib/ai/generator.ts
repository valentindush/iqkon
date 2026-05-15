import { ClaudeProvider } from './providers/claude';
import { RecraftProvider } from './providers/recraft';
import type { AIProvider, GenerationInput, GenerationResult } from './providers/types';

export type ProviderName = 'claude' | 'recraft';

const providers: Record<ProviderName, AIProvider> = {
  claude: new ClaudeProvider(),
  recraft: new RecraftProvider(),
};

export async function generateLogos(
  input: GenerationInput,
  options: { provider?: ProviderName; variationCount?: number } = {}
): Promise<GenerationResult> {
  const providerName = options.provider ?? getDefaultProvider();
  const variationCount = options.variationCount ?? 4;
  return providers[providerName].generate(input, variationCount);
}

function getDefaultProvider(): ProviderName {
  return (process.env.DEFAULT_AI_PROVIDER as ProviderName | undefined) ?? 'claude';
}
