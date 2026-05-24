export function getLoginRedirect(isAuthenticated: boolean) {
  return isAuthenticated ? '/dashboard' : '/login'
}
