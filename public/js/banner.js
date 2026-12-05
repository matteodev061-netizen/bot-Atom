// Bandeau d'annonce piloté depuis la console admin. Aucun bandeau tant qu'aucun n'est publié :
// le script s'arrête sans bruit. Le texte est inséré en textContent (jamais en HTML).
(function () {
  var CLE = 'kairo-banner-hidden';
  function lienSur(v) {
    v = String(v || '').trim();
    if (!v || v.indexOf(String.fromCharCode(92)) !== -1 || /%5c/i.test(v) || v.indexOf('//') === 0) return '';
    if (v.charAt(0) === '/') return v;
    return /^https?:\/\//i.test(v) ? v : '';
  }
  fetch('/api/banner', { credentials: 'same-origin' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (b) {
    if (!b || !b.enabled || !b.message) return;
    try { if (b.id && localStorage.getItem(CLE) === String(b.id)) return; } catch (e) { /* stockage bloqué */ }
    var niveau = ['info', 'warn', 'danger'].indexOf(b.level) >= 0 ? b.level : 'info';
    var barre = document.createElement('div');
    barre.className = 'site-banner site-banner--' + niveau;
    barre.setAttribute('role', 'status');
    var dedans = document.createElement('div');
    dedans.className = 'sb-inner';
    var tag = document.createElement('span');
    tag.className = 'sb-tag';
    tag.textContent = { info: 'Info', warn: 'Attention', danger: 'Urgent' }[niveau];
    var msg = document.createElement('span');
    msg.className = 'sb-msg';
    msg.textContent = b.message;
    dedans.appendChild(tag); dedans.appendChild(msg);
    var href = lienSur(b.link);
    if (href) {
      var a = document.createElement('a');
      a.className = 'sb-link'; a.href = href; a.textContent = b.linkLabel || 'En savoir plus';
      if (href.charAt(0) !== '/') { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
      dedans.appendChild(a);
    }
    if (b.dismissible) {
      var x = document.createElement('button');
      x.type = 'button'; x.className = 'sb-close'; x.setAttribute('aria-label', 'Masquer l’annonce'); x.textContent = '×';
      x.addEventListener('click', function () {
        try { localStorage.setItem(CLE, String(b.id || '')); } catch (e) { /* navigation privée */ }
        barre.remove();
      });
      dedans.appendChild(x);
    }
    barre.appendChild(dedans);
    document.body.insertBefore(barre, document.body.firstChild);
  }).catch(function () { /* pas de bandeau si l'API ne répond pas */ });
})();
