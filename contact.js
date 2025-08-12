document.addEventListener('DOMContentLoaded', () => {
  const btnLocate = document.getElementById('btnLocate');
  const locText = document.getElementById('locText');
  const mapFrame = document.getElementById('mapFrame');
  const btnSubscribe = document.getElementById('btnSubscribe');
  const msgEmail = document.getElementById('msgEmail');

  btnSubscribe?.addEventListener('click', () => {
    if (!msgEmail.value) return;
    const prev = btnSubscribe.textContent;
    btnSubscribe.disabled = true;
    btnSubscribe.textContent = 'Thanks!';
    setTimeout(() => { btnSubscribe.disabled = false; btnSubscribe.textContent = prev; msgEmail.value = ''; }, 1200);
  });

  btnLocate?.addEventListener('click', () => {
    if (!navigator.geolocation) { locText.textContent = 'Geolocation not supported.'; return; }
    locText.textContent = 'Locating…';
    navigator.geolocation.getCurrentPosition((pos) => {
      const { latitude, longitude } = pos.coords;
      locText.textContent = `Your location: ${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
      mapFrame.src = `https://www.google.com/maps?q=${latitude},${longitude}&hl=auto&z=12&output=embed`;
    }, (err) => {
      locText.textContent = `Unable to retrieve location (${err.code})`;
    }, { enableHighAccuracy: true, timeout: 10000, maximumAge: 30000 });
  });
});


