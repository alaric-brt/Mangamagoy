const top = document.querySelector('.top');
if (top) {
  const link = document.createElement('a'); link.className = 'acct'; link.href = '/compte'; link.textContent = '👤 Mon compte';
  const out = document.createElement('a'); out.className = 'acct'; out.id = 'logout'; out.href = '/deconnexion'; out.textContent = '🚪 Déconnexion';
  top.append(link, out);
}
if (document.getElementById('authbox')) window.location.replace('/compte' + window.location.hash);
