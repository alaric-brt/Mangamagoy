// Loaded first in every casino page: visitors without a saved session go to the sign-in page before anything renders.
(function () {
  var ok = false;
  try {
    for (var i = 0; i < localStorage.length; i++) {
      var k = localStorage.key(i);
      if (/^sb-.+-auth-token$/.test(k)) {
        var s = JSON.parse(localStorage.getItem(k));
        if (s && s.access_token && s.refresh_token) { ok = true; break; }
      }
    }
  } catch (e) { ok = false; }
  if (!ok) location.replace('/auth');
})();
