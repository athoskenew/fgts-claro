(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var elModo = $('modo');
  var pSaque = $('panel-saque');
  var pAcum = $('panel-acum');
  var resMain = $('res-main');
  var resSub = $('res-sub');
  var resGrid = $('res-grid');
  var fig = $('fig');
  var btnCopy = $('btn-copy');
  var lastCopy = '';

  var MESES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];

  function num(el) {
    if (!el) return NaN;
    var s = String(el.value || '').trim();
    if (!s) return NaN;
    if (s.indexOf(',') !== -1) {
      s = s.replace(/\./g, '').replace(',', '.');
    } else if (/^\d{1,3}(\.\d{3})+$/.test(s)) {
      s = s.replace(/\./g, '');
    }
    var n = parseFloat(s);
    return isFinite(n) ? n : NaN;
  }

  function moeda(v) {
    return 'R$ ' + Number(v || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function fmt(v, d) {
    return Number(v || 0).toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });
  }

  function tiles(arr) {
    return arr.map(function (t) {
      return '<div class="res-tile"><span>' + t[0] + '</span><strong>' + t[1] + '</strong></div>';
    }).join('');
  }

  function calcSaqueAniversario(saldo) {
    if (saldo <= 500) return { aliq: 0.50, adic: 0, valor: saldo * 0.50 };
    if (saldo <= 1000) return { aliq: 0.40, adic: 50, valor: saldo * 0.40 + 50 };
    if (saldo <= 5000) return { aliq: 0.30, adic: 150, valor: saldo * 0.30 + 150 };
    if (saldo <= 10000) return { aliq: 0.20, adic: 650, valor: saldo * 0.20 + 650 };
    if (saldo <= 15000) return { aliq: 0.15, adic: 1150, valor: saldo * 0.15 + 1150 };
    if (saldo <= 20000) return { aliq: 0.10, adic: 1900, valor: saldo * 0.10 + 1900 };
    return { aliq: 0.05, adic: 2900, valor: saldo * 0.05 + 2900 };
  }

  function janelaSaque(mesIdx) {
    var m1 = MESES[mesIdx % 12];
    var m3 = MESES[(mesIdx + 2) % 12];
    return m1 + ' a ' + m3;
  }

  function modoAtual() {
    return (elModo && elModo.value) === 'acumulo' ? 'acumulo' : 'saque';
  }

  function syncModo() {
    var m = modoAtual();
    if (pSaque) pSaque.hidden = m !== 'saque';
    if (pAcum) pAcum.hidden = m !== 'acumulo';
    calc();
  }

  function clearResult(msg) {
    resMain.textContent = '—';
    resSub.textContent = msg;
    resGrid.innerHTML = '';
    lastCopy = '';
    window.FgtsVisual.render(fig, null);
    if (window.Kit && Kit.show) Kit.show(null);
  }

  function calc() {
    if (modoAtual() === 'saque') {
      var saldo = num($('f-saldo'));
      var mesIdx = parseInt(($('f-mes') && $('f-mes').value) || '0', 10);
      if (!isFinite(mesIdx) || mesIdx < 0 || mesIdx > 11) mesIdx = 0;
      if (!(saldo > 0)) {
        clearResult('Informe o saldo total nas contas do FGTS para calcular o Saque-Aniversário.');
        return;
      }
      var r = calcSaqueAniversario(saldo);
      var valor = Math.min(saldo, Math.round(r.valor * 100) / 100);
      var restante = Math.max(0, saldo - valor);
      var pctTotal = (valor / saldo) * 100;
      var janela = janelaSaque(mesIdx);

      resMain.textContent = moeda(valor);
      resMain.setAttribute('data-peek-value', resMain.textContent);
      resSub.textContent = 'Faixa de ' + fmt(r.aliq * 100, 0) + '% + parcela adicional de ' + moeda(r.adic) + ' (' + fmt(pctTotal, 1) + '% do saldo)';
      resGrid.innerHTML = tiles([
        ['Alíquota da faixa', fmt(r.aliq * 100, 0) + '%'],
        ['Parcela adicional', moeda(r.adic)],
        ['Saldo restante no FGTS', moeda(restante)],
        ['Janela de saque anual', janela]
      ]);
      lastCopy = 'FGTS Claro — Saldo ' + moeda(saldo) + ': Saque-Aniversário de ' + moeda(valor) + ' (' + fmt(r.aliq * 100, 0) + '% + ' + moeda(r.adic) + '), saldo restante ' + moeda(restante) + ', janela ' + janela + '.';

      window.FgtsVisual.render(fig, {
        titulo: 'Divisão do saldo de ' + moeda(saldo),
        segs: [
          { l: 'Saque (' + fmt(pctTotal, 1) + '%)', v: valor, c: '#0284C7' },
          { l: 'Permanece no FGTS', v: restante, c: '#94A3B8' }
        ],
        rodape: 'Janela estimada: ' + janela + ' (do 1º dia útil do mês até o último dia útil do 2º mês seguinte).'
      });
      if (window.Kit && Kit.show) Kit.show({ mode: 'saque', valor: valor });
    } else {
      var sal = num($('a-sal'));
      var meses = num($('a-meses'));
      var ini = num($('a-ini'));
      var tipo = ($('a-tipo') && $('a-tipo').value) || '40';
      if (!isFinite(ini) || ini < 0) ini = 0;
      if (!(sal > 0) || !(meses > 0)) {
        clearResult('Informe o salário bruto mensal e o número de meses trabalhados.');
        return;
      }
      var depMes = sal * 0.08;
      var mInt = Math.min(600, Math.round(meses));
      var taxaMes = Math.pow(1.03, 1 / 12) - 1; // 3% a.a. base legal (sem TR variável)
      var saldoFinal = ini;
      for (var i = 0; i < mInt; i++) {
        saldoFinal = saldoFinal * (1 + taxaMes) + depMes;
      }
      var depTotal = depMes * mInt;
      var juros = Math.max(0, saldoFinal - ini - depTotal);
      var multaPct = tipo === '40' ? 0.40 : (tipo === '20' ? 0.20 : 0);
      var multa = saldoFinal * multaPct;
      var totalGeral = saldoFinal + multa;

      resMain.textContent = moeda(totalGeral);
      resMain.setAttribute('data-peek-value', resMain.textContent);
      resSub.textContent = 'Depósito de ' + moeda(depMes) + '/mês (8%) em ' + mInt + (mInt === 1 ? ' mês' : ' meses') + (multaPct > 0 ? ' + multa de ' + fmt(multaPct * 100, 0) + '%' : '');
      resGrid.innerHTML = tiles([
        ['Depósitos acumulados (8%)', moeda(depTotal)],
        ['Juros estimados (3% a.a.)', moeda(juros)],
        ['Saldo acumulado (sem multa)', moeda(saldoFinal)],
        ['Multa rescisória (' + fmt(multaPct * 100, 0) + '%)', multaPct > 0 ? moeda(multa) : 'Não aplicada']
      ]);
      lastCopy = 'FGTS Claro — Salário ' + moeda(sal) + ' por ' + mInt + ' meses: depósitos ' + moeda(depTotal) + ', juros est. ' + moeda(juros) + ', saldo ' + moeda(saldoFinal) + (multaPct > 0 ? ', multa (' + fmt(multaPct * 100, 0) + '%) ' + moeda(multa) + ', total ' + moeda(totalGeral) : '') + '.';

      var segs = [
        { l: 'Depósitos + inicial', v: ini + depTotal, c: '#0284C7' },
        { l: 'Juros (3% a.a.)', v: juros, c: '#0D9488' }
      ];
      if (multa > 0) segs.push({ l: 'Multa ' + fmt(multaPct * 100, 0) + '%', v: multa, c: '#F59E0B' });
      window.FgtsVisual.render(fig, {
        titulo: 'Composição do FGTS em ' + mInt + ' meses',
        segs: segs,
        rodape: 'Juros base de 3% a.a. (sem TR e sem distribuição anual de lucros da Caixa).'
      });
      if (window.Kit && Kit.show) Kit.show({ mode: 'acumulo', total: totalGeral });
    }
  }

  function exemplo() {
    if (modoAtual() === 'saque') {
      $('f-saldo').value = '12.500';
      $('f-mes').value = '2';
    } else {
      $('a-sal').value = '4.000';
      $('a-meses').value = '36';
      $('a-ini').value = '0';
      $('a-tipo').value = '40';
    }
    calc();
  }

  function limpar() {
    ['f-saldo', 'a-sal', 'a-meses', 'a-ini'].forEach(function (id) {
      var el = $(id);
      if (el) el.value = '';
    });
    calc();
  }

  if (btnCopy) {
    btnCopy.addEventListener('click', function () {
      if (!lastCopy) return;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(lastCopy).then(function () {
          if (window.Kit && Kit.toast) Kit.toast('Resumo copiado');
        });
      }
    });
  }

  if (elModo) {
    elModo.addEventListener('change', syncModo);
    elModo.addEventListener('ct-change', syncModo);
  }
  ['f-saldo', 'f-mes', 'a-sal', 'a-meses', 'a-ini', 'a-tipo'].forEach(function (id) {
    var el = $(id);
    if (!el) return;
    el.addEventListener('input', calc);
    el.addEventListener('change', calc);
  });

  if ($('btn-ex')) $('btn-ex').addEventListener('click', exemplo);
  if ($('btn-limpar')) $('btn-limpar').addEventListener('click', limpar);

  if (location.hash === '#acumulo' && elModo) elModo.value = 'acumulo';
  syncModo();
})();
