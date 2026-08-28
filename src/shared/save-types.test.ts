import { describe, expect, it } from 'vitest'
import { createEmptySave, CURRENT_SAVE_VERSION } from './save-types'

describe('createEmptySave', () => {
  it('stamps the current save version', () => {
    expect(createEmptySave().version).toBe(CURRENT_SAVE_VERSION)
  })

  it('starts with a blank, valid payload', () => {
    expect(createEmptySave().payload).toEqual({
      level: 'boot',
      score: 0,
      unlockedAchievements: []
    })
  })

  it('stamps updatedAt as a parseable ISO timestamp', () => {
    const save = createEmptySave()
    expect(Number.isNaN(Date.parse(save.updatedAt))).toBe(false)
  })
})
