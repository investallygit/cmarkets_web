import { matchPath } from 'react-router'
import { SCREENS, type ScreenDefinition } from './screens'

/**
 * The screen a path opens, as the router matches it: its own path, or its routes below it
 * (`routePattern`); null for a path no screen has. Window ① of the RFQ names where the trader goes
 * ("You are about to leave RFQ Trading for EQS Analysis").
 */
export function screenAtPath(pathname: string): ScreenDefinition | null {
  return (
    SCREENS.find(
      (screen) =>
        matchPath({ path: screen.path, end: true }, pathname) !== null ||
        (screen.routePattern !== undefined &&
          matchPath({ path: screen.routePattern, end: true }, pathname) !== null),
    ) ?? null
  )
}

/**
 * The menu entry a screen outside the menu lights, as its mockup draws it: AUC, BEAC and DEBT
 * light YCRV (decision 61), LIQ EQS (decision 74), BT PORT (decision 75); null for any other path.
 */
export function menuParentOf(pathname: string): string | null {
  const screen = screenAtPath(pathname)
  return screen && !screen.inMenu && screen.menuCode ? screen.menuCode : null
}
