(function () {
  'use strict';

  const menuToggle = document.getElementById('menuToggle');
  const appNav = document.getElementById('appNav');
  const pingBtn = document.getElementById('pingBtn');
  const pingResult = document.getElementById('pingResult');
  const onlineStatus = document.getElementById('onlineStatus');
  const screenSize = document.getElementById('screenSize');
  const userAgent = document.getElementById('userAgent');
  const year = document.getElementById('year');

  menuToggle.addEventListener('click', () => {
    const isOpen = appNav.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    appNav.setAttribute('aria-hidden', String(!isOpen));
  });

  appNav.addEventListener('click', (e) => {
    if (e.target.classList.contains('nav-link')) {
      document.querySelectorAll('.nav-link').forEach((l) => l.classList.remove('active'));
      e.target.classList.add('active');
      if (window.innerWidth < 640) {
        appNav.classList.remove('open');
        menuToggle.setAttribute('aria-expanded', 'false');
        appNav.setAttribute('aria-hidden', 'true');
      }
    }
  });

  function updateOnline() {
    const online = navigator.onLine;
    onlineStatus.textContent = online ? 'Có kết nối' : 'Mất kết nối';
    onlineStatus.style.color = online ? '#2e7d32' : '#c62828';
  }

  function updateScreen() {
    screenSize.textContent = `${window.innerWidth} × ${window.innerHeight}`;
  }

  pingBtn.addEventListener('click', async () => {
    pingResult.textContent = 'Đang kiểm tra…';
    pingResult.className = 'status';
    const start = performance.now();
    try {
      if (!navigator.onLine) throw new Error('offline');
      const res = await fetch(window.location.href, { method: 'HEAD', cache: 'no-store' });
      if (!res.ok) throw new Error('http ' + res.status);
      const ms = Math.round(performance.now() - start);
      pingResult.textContent = `Kết nối OK (${ms} ms)`;
      pingResult.className = 'status ok';
    } catch (err) {
      pingResult.textContent = 'Không kết nối được: ' + err.message;
      pingResult.className = 'status err';
    }
  });

  window.addEventListener('online', updateOnline);
  window.addEventListener('offline', updateOnline);
  window.addEventListener('resize', updateScreen);

  updateOnline();
  updateScreen();
  userAgent.textContent = navigator.userAgent;
  year.textContent = new Date().getFullYear();
})();
