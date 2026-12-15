/** A quote's validity choices: the session's end, then each half hour before it still ahead. */
export function validityChoices(sessionEnd: string, now: number, count = 12): string[] {
  const end = Date.parse(sessionEnd)
  const step = 30 * 60_000
  const choices = [new Date(end).toISOString()]
  for (let at = end - step; at > now + 5 * 60_000 && choices.length < count; at -= step)
    choices.push(new Date(at).toISOString())
  return choices
}
