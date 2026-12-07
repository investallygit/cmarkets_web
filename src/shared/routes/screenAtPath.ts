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
