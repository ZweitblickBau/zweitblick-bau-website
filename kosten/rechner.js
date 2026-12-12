/* Zweitblick Bau – Kostenrechner mit Angebotspreis-Ampel. Erwartet window.ZB = {calc, area, gewerk, checkliste} */
(function(){
  var $ = function(id){ return document.getElementById(id); };
  var eur = function(n){ return (Math.round(n/100)*100).toLocaleString('de-DE') + ' €'; };
  var form = $('rf'), lo = 0, hi = 0;
  var GELB = 0.85, ROT = 1.10; // Ampel: unter 85 % der Untergrenze gelb, über 110 % der Obergrenze rot
  function vals(){
    var v = {};
    form.querySelectorAll('input,select').forEach(function(el){
      if (!el.name || el.name === 'preis') return;
      if (el.type === 'radio') { if (el.checked) v[el.name] = +el.value; return; }
      v[el.name] = el.tagName === 'SELECT' ? el.value.split(',').map(Number) : Math.max(0, +el.value || 0);
      var o = $(el.name + '-v'); if (o) o.textContent = el.value;
    });
    return v;
  }
  function run(){
    var v = vals(), parts = ZB.calc(v).filter(function(p){ return p[2] > 0; });
    lo = parts.reduce(function(s,p){ return s + p[1]; }, 0);
    hi = parts.reduce(function(s,p){ return s + p[2]; }, 0);
    $('sum').textContent = eur(lo) + ' bis ' + eur(hi);
    var a = ZB.area ? ZB.area(v) : 0;
    $('sub').textContent = a ? 'Bei ca. ' + a + ' m² ' + ZB.flaeche + ', also ' + Math.round(lo/a) + ' bis ' + Math.round(hi/a) + ' € pro m²' : '';
    var max = Math.max.apply(null, parts.map(function(p){ return p[2]; }));
    $('bars').innerHTML = parts.sort(function(x,y){ return y[2]-x[2]; }).map(function(p){
      return '<div class="bar"><span>' + p[0] + '</span><i style="width:' + (p[2]/max*100).toFixed(1) + '%"></i><b>' + eur((p[1]+p[2])/2) + '</b></div>';
    }).join('');
    ampel();
  }
  function ampel(){
    var box = $('verdict'), p = +String($('preis').value).replace(/[^\d]/g,'');
    if (!p) { box.className = 'verdict'; return; }
    var cls, t, x;
    if (p < lo * GELB) {
      cls = 'y'; t = 'Auffällig günstig';
      x = 'Ihr Angebot liegt unter der üblichen Spanne. Das kann ein guter Preis sein. Oft fehlen aber Positionen wie Gerüst, Entsorgung oder Anschlüsse, die später als Nachtrag kommen.';
    } else if (p > hi * ROT) {
      cls = 'r'; t = 'Über dem üblichen Rahmen';
      x = 'Ihr Angebot liegt über der Spanne. Häufigster Grund sind zu groß angesetzte Mengen. Echter Fall: Ein Dach wurde mit 120 m² angeboten und mit über 146 m² abgerechnet.';
    } else {
      cls = 'g'; t = 'Im üblichen Rahmen';
      x = 'Der Gesamtpreis wirkt plausibel. Ob Mengen, Positionen und Vertragsbedingungen stimmen, sieht man erst im Detail.';
    }
    box.className = 'verdict show ' + cls;
    box.innerHTML = '<b>' + t + '</b>' + x +
      '<br><a class="btn" href="../#check">Angebot prüfen lassen, ab 179 €</a><a class="btn ghost" href="' + ZB.checkliste + '">Selbst prüfen: Checkliste 19 €</a>';
  }
  form.addEventListener('input', run);
  form.addEventListener('change', run);
  form.addEventListener('submit', function(e){ e.preventDefault(); });
  run();
})();
