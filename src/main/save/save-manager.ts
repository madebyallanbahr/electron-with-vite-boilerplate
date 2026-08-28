import { app } from 'electron'
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { createEmptySave, CURRENT_SAVE_VERSION, type SaveData } from '@shared/save-types'

/**
 * Local JSON save file under Electron's per-OS userData directory. This is
 * intentionally storefront-independent — none of Steam Cloud, itch's lack
 * of cloud saves, or Epic's cloud saves change how a local save is read or
 * written. If you later add Steam Cloud, layer it on top of this (write
 * locally first, then mirror via ISteamRemoteStorage) rather than
 * replacing it, so the game still works offline/outside that store.
 */
export class SaveManager {
  private readonly filePath: string

  constructor(userDataPath: string = app.getPath('userData')) {
    this.filePath = join(userDataPath, 'saves', 'save.json')
  }

  async load(): Promise<SaveData> {
    try {
      const raw = await readFile(this.filePath, 'utf-8')
      const parsed = JSON.parse(raw) as SaveData
      return migrate(parsed)
    } catch {
      return createEmptySave()
    }
  }

  async save(data: SaveData): Promise<void> {
    await mkdir(join(this.filePath, '..'), { recursive: true })
    const withTimestamp: SaveData = { ...data, updatedAt: new Date().toISOString() }
    await writeFile(this.filePath, JSON.stringify(withTimestamp, null, 2), 'utf-8')
  }

  async delete(): Promise<void> {
    await rm(this.filePath, { force: true })
  }
}

function migrate(data: SaveData): SaveData {
  if (data.version === CURRENT_SAVE_VERSION) return data
  // Add version-by-version migrations here as the save shape evolves.
  return { ...createEmptySave(), ...data, version: CURRENT_SAVE_VERSION }
}
