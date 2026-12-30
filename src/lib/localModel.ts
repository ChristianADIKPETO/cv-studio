import type { AppConfig } from '@mlc-ai/web-llm'
import type { ChatModel } from './chat'

interface LocalModelEntry {
  id: string
  dir: string
  lib: string
  vram: number
}

export interface LocalModelConfig {
  local: true
  models: LocalModelEntry[]
}

let cached: LocalModelConfig | null | undefined

/** Détecte la version portable : un fichier model-config.json est présent à côté de index.html. */
export async function getLocalModelConfig(): Promise<LocalModelConfig | null> {
  if (cached !== undefined) return cached
  try {
    const response = await fetch('./model-config.json', { cache: 'no-store' })
    if (!response.ok) throw new Error('missing config')
    const data = (await response.json()) as LocalModelConfig
    cached = data?.local === true && Array.isArray(data.models) ? data : null
  } catch {
    cached = null
  }
  return cached
}

/** Construit une configuration WebLLM pointant vers les fichiers du dossier portable. */
export function appConfigFromLocal(config: LocalModelConfig): AppConfig {
  const origin = window.location.origin
  return {
    cacheBackend: 'cache',
    model_list: config.models.map((model) => ({
      model: `${origin}/models/${encodeURIComponent(model.dir)}/resolve/main/`,
      model_id: model.id,
      model_lib: `${origin}/models/libs/${encodeURIComponent(model.lib)}`,
      vram_required_MB: model.vram,
      low_resource_required: true,
      overrides: { context_window_size: 2048 },
    })),
  }
}

/** En mode portable, on ne propose que les modèles réellement présents dans le dossier. */
export function availableModels(models: ChatModel[], config: LocalModelConfig | null): ChatModel[] {
  if (!config) return models
  return models.filter((model) => config.models.some((entry) => entry.id === model.id))
}
