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
const saved = localStorage.getItem('ea-theme');
const dark = saved ? saved === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
if (dark) root.setAttribute('data-theme', 'dark');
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
