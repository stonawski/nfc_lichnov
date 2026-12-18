import { describe, expect, it } from 'vitest'

import { tabId, tabPanelId, tabPanelProps } from '@/components/ui/tab-ids'

describe('tab ids', () => {
  it('ties a tab to its panel', () => {
    const panel = tabPanelProps('zapasy', 'muzi')
    expect(panel.id).toBe(tabPanelId('zapasy', 'muzi'))
    expect(panel['aria-labelledby']).toBe(tabId('zapasy', 'muzi'))
    expect(panel.role).toBe('tabpanel')
  })

  it('keeps ids of different prefixes and items apart', () => {
    expect(tabId('a', 'x')).not.toBe(tabId('b', 'x'))
    expect(tabId('a', 'x')).not.toBe(tabPanelId('a', 'x'))
  })
})
