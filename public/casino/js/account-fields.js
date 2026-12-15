export function needsUsername(mode, username) {
  return mode === 'signup' && !username.trim();
}