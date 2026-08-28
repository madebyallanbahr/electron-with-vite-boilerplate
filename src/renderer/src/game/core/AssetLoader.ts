import { Assets, type UnresolvedAsset } from 'pixi.js'

export interface AssetBundle {
  name: string
  assets: UnresolvedAsset[]
}

const bundles: AssetBundle[] = [
  {
    name: 'gameplay',
    assets: []
  }
]

let registered = false

export const AssetLoader = {
  registerBundles(): void {
    if (registered) return
    for (const bundle of bundles) Assets.addBundle(bundle.name, bundle.assets)
    registered = true
  },

  async loadBundle(name: string, onProgress?: (ratio: number) => void): Promise<void> {
    this.registerBundles()
    await Assets.loadBundle(name, onProgress)
  }
}
