(function initHeroTicker() {
  const button = document.getElementById('hero-ticker-toggle');
  const track = document.getElementById('hero-ticker-track');
  if (!button || !track) return;
  button.hidden = false;
  track.classList.add('is-running');
  button.addEventListener('click', () => {
    const paused = button.getAttribute('aria-pressed') !== 'true';
    button.setAttribute('aria-pressed', String(paused));
    button.setAttribute('aria-label', paused ? 'Reanudar anuncio' : 'Pausar anuncio');
    button.textContent = paused ? '▶' : 'Ⅱ';
    track.classList.toggle('is-paused', paused);
  });
})();

(async () => {
  await window.eaIntroReady;
  const deadline = document.getElementById('promo-deadline');
  if (!deadline) return;

  const endsAt = Date.parse(deadline.dateTime);
  if (!Number.isFinite(endsAt) || Date.now() >= endsAt) return;

  const defaultPromo = document.getElementById('promo-default');
  const offer = document.getElementById('promo-offer');
  const clock = document.getElementById('promo-clock');
  const link = document.getElementById('promo-link');
  const dialog = document.getElementById('promo-dialog');
  const values = dialog.querySelectorAll('[data-promo-value]');
  const seenKey = `ea-promo-seen:${deadline.dateTime}`;
  let tick;

  function updateCountdown() {
    window.clearTimeout(tick);
    const remaining = endsAt - Date.now();
    if (remaining <= 0) {
      offer.hidden = true;
      defaultPromo.hidden = false;
      if (dialog.open) dialog.close();
      document.removeEventListener('visibilitychange', updateCountdown);
      window.removeEventListener('pageshow', updateCountdown);
      return;
    }

    const seconds = Math.ceil(remaining / 1000);
    const parts = [
      Math.floor(seconds / 86400),
      Math.floor(seconds / 3600) % 24,
      Math.floor(seconds / 60) % 60,
      seconds % 60,
    ].map(value => String(value).padStart(2, '0'));
    const [days, hours, minutes, secondsLeft] = parts;

    clock.textContent = `${days}d · ${hours}h · ${minutes}min · ${secondsLeft}s`;
    clock.setAttribute('aria-label', `${days} días, ${hours} horas, ${minutes} minutos y ${secondsLeft} segundos`);
    values.forEach((element, index) => { element.textContent = parts[index]; });

    tick = window.setTimeout(updateCountdown, remaining % 1000 || 1000);
  }

  defaultPromo.hidden = true;
  offer.hidden = false;
  document.addEventListener('visibilitychange', updateCountdown);
  window.addEventListener('pageshow', updateCountdown);
  updateCountdown();

  if (offer.hidden || typeof dialog.showModal !== 'function') return;

  let seen = false;
  try { seen = sessionStorage.getItem(seenKey) === '1'; } catch {}
  if (seen) return;

  dialog.addEventListener('close', () => {
    if (!offer.hidden && document.activeElement === document.body) link.focus({ preventScroll: true });
  });
  document.getElementById('promo-cta').addEventListener('click', () => dialog.close());
  dialog.showModal();
  try { sessionStorage.setItem(seenKey, '1'); } catch {}
})();

(() => {
  const showreel = document.getElementById('showreel');
  if (!showreel) return;

  const status = showreel.querySelector('.sr-status');
  let requested = false;
  showreel.addEventListener('toggle', () => {
    if (!showreel.open) return;
    showreel.scrollIntoView({ block: 'start' });
    if (requested) return;

    requested = true;
    status.textContent = 'Cargando showreel…';
    const script = document.createElement('script');
    script.src = './intro.js';
    script.addEventListener('error', () => {
      script.remove();
      requested = false;
      status.textContent = 'No se pudo cargar el showreel. Ciérralo y vuelve a abrirlo para reintentar.';
    }, { once: true });
    document.head.appendChild(script);
  });
  document.querySelectorAll('a[href="#showreel"]').forEach(link => {
    link.addEventListener('click', event => {
      event.preventDefault();
      showreel.open = true;
      showreel.querySelector('summary').focus({ preventScroll: true });
      showreel.scrollIntoView({ block: 'start' });
    });
  });
})();

const formatTime = seconds => {
  if (!Number.isFinite(seconds)) return '0:00';
  const minutes = Math.floor(seconds / 60);
  const remainder = Math.floor(seconds % 60).toString().padStart(2, '0');
  return `${minutes}:${remainder}`;
};

document.querySelectorAll('[data-video-player]').forEach(player => {
  const video = player.querySelector('.media-video');
  const play = player.querySelector('.media-play');
  const progress = player.querySelector('.media-progress');
  const current = player.querySelector('.media-current');
  const duration = player.querySelector('.media-duration');
  const mute = player.querySelector('.media-mute');
  const volume = player.querySelector('.media-volume');
  const fullscreen = player.querySelector('.media-fullscreen');

  const updatePlayState = () => {
    const playing = !video.paused;
    player.classList.toggle('is-playing', playing);
    play.setAttribute('aria-label', playing ? 'Pausar video' : 'Reproducir video');
    play.setAttribute('aria-pressed', String(playing));
    play.firstElementChild.textContent = playing ? '❚❚' : '▶';
  };
  const updateProgress = () => {
    const percentage = video.duration ? (video.currentTime / video.duration) * 100 : 0;
    progress.value = percentage;
    current.textContent = formatTime(video.currentTime);
  };
  const updateMuteState = () => {
    const muted = video.muted || video.volume === 0;
    mute.setAttribute('aria-label', muted ? 'Activar sonido' : 'Silenciar video');
    mute.setAttribute('aria-pressed', String(muted));
    mute.firstElementChild.textContent = muted ? '🔇' : '🔊';
  };

  play.addEventListener('click', () => video.paused ? video.play() : video.pause());
  video.addEventListener('click', () => video.paused ? video.play() : video.pause());
  video.addEventListener('play', updatePlayState);
  video.addEventListener('pause', updatePlayState);
  video.addEventListener('timeupdate', updateProgress);
  video.addEventListener('loadedmetadata', () => {
    duration.textContent = formatTime(video.duration);
    updateProgress();
  });
  progress.addEventListener('input', () => {
    if (video.duration) video.currentTime = (Number(progress.value) / 100) * video.duration;
  });
  mute.addEventListener('click', () => {
    video.muted = !video.muted;
    if (!video.muted && video.volume === 0) {
      video.volume = 0.7;
      volume.value = '0.7';
    }
    updateMuteState();
  });
  volume.addEventListener('input', () => {
    video.volume = Number(volume.value);
    video.muted = video.volume === 0;
    updateMuteState();
  });
  fullscreen.addEventListener('click', () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else player.requestFullscreen?.();
  });
  video.addEventListener('volumechange', updateMuteState);
  updatePlayState();
  updateMuteState();
});

// Tu número de WhatsApp (código de país + número, sin + ni espacios)
const WHATSAPP = '34604106763';
document.querySelectorAll('a[href^="https://wa.me/"]').forEach(a => { a.href = a.href.replace(/wa\.me\/\d+/, 'wa.me/' + WHATSAPP); });
const root = document.documentElement;
let saved = null;
try { saved = localStorage.getItem('ea-theme'); } catch {}
const dark = saved ? saved === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
if (dark) root.setAttribute('data-theme', 'dark'); else root.removeAttribute('data-theme');
const btn = document.getElementById('themeToggle');
if (btn) btn.addEventListener('click', () => {
  const isDark = root.getAttribute('data-theme') === 'dark';
  if (isDark) root.removeAttribute('data-theme'); else root.setAttribute('data-theme', 'dark');
  localStorage.setItem('ea-theme', isDark ? 'light' : 'dark');
});
// Si falla una imagen local con data-fallback, usa la de respaldo; si no, la oculta
const hide = img => {
  if (img.dataset.fallback && img.src !== img.dataset.fallback) { img.src = img.dataset.fallback; return; }
  img.style.display = 'none';
};
document.querySelectorAll('img').forEach(img => {
  if (img.complete && img.naturalWidth === 0) hide(img);
  img.addEventListener('error', () => hide(img));
});

(() => {
  const banner = document.getElementById('cookie-banner');
  if (!banner) return;
  const key = 'ea-cookie-consent-v1';
  const errorMessage = document.getElementById('cookie-error');
  let consent = null;
  let analyticsLoaded = false;
  const showStorageError = error => {
    console.error('No se pudo guardar la decisión de cookies.', error);
    if (!errorMessage) return;
    errorMessage.textContent = 'No pudimos guardar tu decisión en este navegador. Revisa la configuración de almacenamiento e inténtalo de nuevo.';
    errorMessage.hidden = false;
  };
  try { consent = localStorage.getItem(key); } catch (error) { showStorageError(error); }
  const loadAnalytics = () => {
    if (analyticsLoaded) return;
    analyticsLoaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', 'G-W7C3LJLS1P');
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=G-W7C3LJLS1P';
    document.head.appendChild(script);
  };
  const save = value => {
    try { localStorage.setItem(key, value); } catch (error) {
      showStorageError(error);
      return;
    }
    banner.hidden = true;
    if (value === 'accepted') loadAnalytics();
  };
  if (consent === 'accepted') loadAnalytics();
  if (consent !== 'accepted' && consent !== 'rejected') banner.hidden = false;
  document.getElementById('cookie-accept')?.addEventListener('click', () => save('accepted'));
  document.getElementById('cookie-reject')?.addEventListener('click', () => save('rejected'));
})();
