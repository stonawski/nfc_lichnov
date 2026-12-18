/** Ids that tie a tab (./tabs) to its panel. Plain functions, usable on the server too. */

export function tabId(prefix: string, id: string): string {
  return `${prefix}-zalozka-${id}`
}

export function tabPanelId(prefix: string, id: string): string {
  return `${prefix}-panel-${id}`
}

/** Props for the panel of a tab: spread them on the element that shows the tab's content. */
export function tabPanelProps(prefix: string, id: string) {
  return {
    id: tabPanelId(prefix, id),
    role: 'tabpanel',
    'aria-labelledby': tabId(prefix, id),
    tabIndex: 0,
  } as const
}
