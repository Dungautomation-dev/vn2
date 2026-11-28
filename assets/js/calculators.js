(function () {
  document.querySelectorAll('.calc-tab').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var target = btn.getAttribute('data-tab');
      document.querySelectorAll('.calc-tab').forEach(function (b) { b.classList.remove('active'); });
      document.querySelectorAll('.calc-panel').forEach(function (p) { p.classList.remove('active'); });
      btn.classList.add('active');
      var panel = document.getElementById(target);
      if (panel) panel.classList.add('active');
    });
  });

  function roundCable(i) {
    var sizes = [2.5, 4, 6, 10, 16, 25, 35, 50, 70, 95, 120, 150, 185, 240];
    for (var k = 0; k < sizes.length; k++) {
      if (i <= sizes[k]) return sizes[k];
    }
    return '>240';
  }

  // 1. Motor Selection (3P & 1P)
  window.calcMotor = function () {
    var p3 = parseFloat(document.getElementById('m-p3').value) || 0;
    var u3 = parseFloat(document.getElementById('m-u3').value) || 380;
    var cos3 = parseFloat(document.getElementById('m-cos3').value) || 0.8;
    var eff3 = (parseFloat(document.getElementById('m-eff3').value) || 90) / 100;
    var idm3 = (p3 * 1000) / (Math.sqrt(3) * u3 * cos3 * eff3);

    document.getElementById('m-idm3').textContent = idm3.toFixed(2);
    document.getElementById('m-ct3').textContent = (idm3 * 1.5).toFixed(1);
    document.getElementById('m-rln3').textContent = (idm3 * 1.1).toFixed(1);
    document.getElementById('m-wire3').textContent = roundCable(idm3 / 6);

    var p1 = parseFloat(document.getElementById('m-p1').value) || 0;
    var u1 = parseFloat(document.getElementById('m-u1').value) || 220;
    var cos1 = parseFloat(document.getElementById('m-cos1').value) || 0.9;
    var eff1 = (parseFloat(document.getElementById('m-eff1').value) || 95) / 100;
    var idm1 = (p1 * 1000) / (u1 * cos1 * eff1);

    document.getElementById('m-idm1').textContent = idm1.toFixed(2);
    document.getElementById('m-ct1').textContent = (idm1 * 1.5).toFixed(1);
    document.getElementById('m-rln1').textContent = (idm1 * 1.1).toFixed(1);
    document.getElementById('m-wire1').textContent = roundCable(idm1 / 6);
  };

  window.calcStarDelta = function () {
    var idm = parseFloat(document.getElementById('m-idm3').textContent);
    if (!idm) {
      window.calcMotor();
      idm = parseFloat(document.getElementById('m-idm3').textContent);
    }
    var main = idm;
    var delta = idm;
    var star = idm * 0.58;
    var rlnMin = 1.1 * idm / 2;
    var rlnMax = 1.3 * idm / 2;
    document.getElementById('sd-idm').textContent = idm.toFixed(2);
    document.getElementById('sd-main').textContent = main.toFixed(1) + ' A';
    document.getElementById('sd-delta').textContent = delta.toFixed(1) + ' A';
    document.getElementById('sd-star').textContent = star.toFixed(1) + ' A';
    document.getElementById('sd-rln').textContent = rlnMin.toFixed(1) + ' → ' + rlnMax.toFixed(1) + ' A';
    document.getElementById('sd-panel').style.display = 'block';
  };

  // 2. Basic Electrical & Analog Scaling (inspired by thietketudien.vn/cong-cu#co-ban)
  window.calcBasicElec = function () {
    var phase = document.getElementById('be-phase').value;
    var pKw = parseFloat(document.getElementById('be-kw').value) || 0;
    var u = parseFloat(document.getElementById('be-u').value) || (phase === '3' ? 380 : 220);
    var cosphi = parseFloat(document.getElementById('be-cos').value) || 0.85;
    var eff = (parseFloat(document.getElementById('be-eff').value) || 92) / 100;

    var iLoad = phase === '3'
      ? (pKw * 1000) / (Math.sqrt(3) * u * cosphi * eff)
      : (pKw * 1000) / (u * cosphi * eff);
    var sKva = pKw / cosphi;
    var qKvar = Math.sqrt(Math.max(0, sKva * sKva - pKw * pKw));
    var hp = pKw / 0.7457;

    document.getElementById('be-res').innerHTML =
      '<strong>Dòng điện tải (I):</strong> ' + iLoad.toFixed(2) + ' A &nbsp;|&nbsp; ' +
      '<strong>Công suất biểu kiến (S):</strong> ' + sKva.toFixed(2) + ' kVA &nbsp;|&nbsp; ' +
      '<strong>Công suất phản kháng (Q):</strong> ' + qKvar.toFixed(2) + ' kVAr &nbsp;|&nbsp; ' +
      '<strong>Mã lực:</strong> ' + hp.toFixed(2) + ' HP';
  };

  window.calcAnalog = function () {
    var sigMin = parseFloat(document.getElementById('an-smin').value) || 4;
    var sigMax = parseFloat(document.getElementById('an-smax').value) || 20;
    var engMin = parseFloat(document.getElementById('an-emin').value) || 0;
    var engMax = parseFloat(document.getElementById('an-emax').value) || 100;
    var raw = parseFloat(document.getElementById('an-val').value) || 12;
    var out = ((raw - sigMin) / (sigMax - sigMin)) * (engMax - engMin) + engMin;
    var pct = ((raw - sigMin) / (sigMax - sigMin)) * 100;
    document.getElementById('an-res').innerHTML =
      '<strong>Giá trị quy đổi:</strong> ' + out.toFixed(2) + ' (' + pct.toFixed(1) + '% thang đo)';
  };

  // 3. Cable Sizing & Voltage Drop
  window.calcCable = function () {
    var phase = document.getElementById('c-phase').value;
    var pKw = parseFloat(document.getElementById('c-power').value) || 0;
    var len = parseFloat(document.getElementById('c-len').value) || 0;
    var cosphi = parseFloat(document.getElementById('c-cos').value) || 0.85;
    var u = phase === '3' ? 380 : 220;
    var iLoad = phase === '3' ? (pKw * 1000) / (Math.sqrt(3) * u * cosphi) : (pKw * 1000) / (u * cosphi);
    var sizes = [
      { s: 1.5, iz: 16 }, { s: 2.5, iz: 22 }, { s: 4, iz: 30 }, { s: 6, iz: 39 },
      { s: 10, iz: 54 }, { s: 16, iz: 72 }, { s: 25, iz: 95 }, { s: 35, iz: 118 },
      { s: 50, iz: 145 }, { s: 70, iz: 185 }, { s: 95, iz: 225 }, { s: 120, iz: 260 },
      { s: 150, iz: 300 }, { s: 185, iz: 345 }, { s: 240, iz: 405 }
    ];
    var rho = 0.0175;
    var picked = sizes[sizes.length - 1];
    for (var i = 0; i < sizes.length; i++) {
      if (sizes[i].iz >= iLoad * 1.15) {
        var du = phase === '3'
          ? (Math.sqrt(3) * iLoad * len * rho * cosphi) / sizes[i].s
          : (2 * iLoad * len * rho * cosphi) / sizes[i].s;
        if ((du / u) * 100 <= 3.0) { picked = sizes[i]; break; }
      }
    }
    var duFinal = phase === '3'
      ? (Math.sqrt(3) * iLoad * len * rho * cosphi) / picked.s
      : (2 * iLoad * len * rho * cosphi) / picked.s;
    var pct = (duFinal / u) * 100;
    document.getElementById('c-res').innerHTML =
      '<strong>Dòng định mức (I):</strong> ' + iLoad.toFixed(2) + ' A<br>' +
      '<strong>Tiết diện dây đồng (Cu/XLPE/PVC) đề xuất:</strong> ' + picked.s + ' mm² (Icp ≈ ' + picked.iz + ' A)<br>' +
      '<strong>Sụt áp ước tính (ΔU):</strong> ' + duFinal.toFixed(2) + ' V (' + pct.toFixed(2) + '%)';
  };

  // 4. Breaker & Contactor Selector
  window.calcBreaker = function () {
    var phase = document.getElementById('b-phase').value;
    var pKw = parseFloat(document.getElementById('b-power').value) || 0;
    var type = document.getElementById('b-type').value;
    var u = phase === '3' ? 380 : 220;
    var iLoad = phase === '3' ? (pKw * 1000) / (Math.sqrt(3) * u * 0.85) : (pKw * 1000) / (u * 0.85);
    var factor = type === 'motor' ? 1.5 : 1.25;
    var std = [6, 10, 16, 20, 25, 32, 40, 50, 63, 80, 100, 125, 160, 200, 250, 320, 400, 630];
    var cb = std.find(function (v) { return v >= iLoad * factor; }) || 630;
    var cont = std.find(function (v) { return v >= iLoad * 1.15; }) || 630;
    var kind = cb <= 63 ? 'MCB' : 'MCCB';
    document.getElementById('b-res').innerHTML =
      '<strong>Dòng làm việc (I):</strong> ' + iLoad.toFixed(2) + ' A<br>' +
      '<strong>Aptomat đề xuất:</strong> ' + kind + ' ' + cb + ' A (' + (phase === '3' ? '3P/4P' : '1P/2P') + ')<br>' +
      (type === 'motor' ? '<strong>Contactor (AC-3) đề xuất:</strong> ≥ ' + cont + ' A | <strong>Rơ le nhiệt chỉnh:</strong> ~' + iLoad.toFixed(1) + ' A' : '<strong>Phụ tải thuần trở / chiếu sáng</strong>');
  };

  // 5. Capacitor Bank (cos phi)
  window.calcCapacitor = function () {
    var p = parseFloat(document.getElementById('k-power').value) || 0;
    var c1 = parseFloat(document.getElementById('k-c1').value) || 0.72;
    var c2 = parseFloat(document.getElementById('k-c2').value) || 0.95;
    var t1 = Math.tan(Math.acos(Math.min(0.999, Math.max(0.1, c1))));
    var t2 = Math.tan(Math.acos(Math.min(0.999, Math.max(0.1, c2))));
    var qc = p * (t1 - t2);
    document.getElementById('k-res').innerHTML =
      '<strong>Dung lượng tụ bù cần thiết (Qc):</strong> ' + Math.max(0, qc).toFixed(2) + ' kVAr<br>' +
      '<strong>Gợi ý cấp tụ:</strong> Chia ' + Math.ceil(Math.max(5, qc) / 10) + ' cấp × 10 kVAr (hoặc bộ tụ 5–15 kVAr) với bộ điều khiển hệ số công suất.';
  };
})();
