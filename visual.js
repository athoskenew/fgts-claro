(function () {
  'use strict';
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  window.FgtsVisual = {
    render: function (el, data) {
      if (!el) return;
      if (!data) {
        el.innerHTML = '<svg viewBox="0 0 420 120" role="img" aria-label="Resumo visual do FGTS">' +
          '<rect x="16" y="16" width="388" height="88" rx="10" fill="#F0F9FF" stroke="#7DD3FC" stroke-dasharray="5 4"/>' +
          '<text x="210" y="64" text-anchor="middle" font-size="13" fill="#0369A1" font-family="Inter,sans-serif">Preencha os campos para ver a divisão do seu FGTS</text>' +
          '</svg>';
        return;
      }
      var segs = data.segs || [];
      var total = 0;
      for (var i = 0; i < segs.length; i++) total += Math.max(0, segs[i].v || 0);
      if (!(total > 0)) total = 1;
      var x0 = 20, y0 = 42, w = 380, h = 28;
      var curX = x0;
      var bars = '';
      var legend = '';
      var lx = 20;
      for (var j = 0; j < segs.length; j++) {
        var s = segs[j];
        var sw = (Math.max(0, s.v || 0) / total) * w;
        if (sw > 0.5) {
          bars += '<rect x="' + curX.toFixed(1) + '" y="' + y0 + '" width="' + sw.toFixed(1) + '" height="' + h + '" rx="4" fill="' + s.c + '"/>';
          curX += sw;
        }
        legend += '<rect x="' + lx + '" y="84" width="10" height="10" rx="2" fill="' + s.c + '"/>' +
          '<text x="' + (lx + 15) + '" y="93" font-size="11" fill="#334155" font-family="Inter,sans-serif">' + esc(s.l) + '</text>';
        lx += 128;
      }
      el.innerHTML = '<svg viewBox="0 0 420 124" role="img" aria-label="' + esc(data.titulo) + '">' +
        '<text x="20" y="24" font-size="12.5" font-weight="600" fill="#0F172A" font-family="Inter,sans-serif">' + esc(data.titulo) + '</text>' +
        '<rect x="' + x0 + '" y="' + y0 + '" width="' + w + '" height="' + h + '" rx="6" fill="#E2E8F0"/>' +
        bars + legend +
        '<text x="20" y="114" font-size="11" fill="#64748B" font-family="Inter,sans-serif">' + esc(data.rodape || '') + '</text>' +
        '</svg>';
    }
  };
})();
