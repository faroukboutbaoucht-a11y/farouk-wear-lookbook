const video = document.querySelector('#clip');
const play = document.querySelector('#play');
const status = document.querySelector('#clip-status');
const picture = new Image();
const canvas = document.createElement('canvas');
canvas.width = 960;
canvas.height = 600;
const context = canvas.getContext('2d');
let frame, stream, time = 0, previous;
picture.src = 'campaign.png';

function stopFilm(finished) {
  cancelAnimationFrame(frame);
  frame = undefined;
  video.pause();
  play.textContent = finished ? 'Revoir le film' : 'Reprendre le film';
  if (finished) time = 0;
}

function drawFilm(now) {
  time += now - (previous ?? now);
  previous = now;
  const progress = Math.min(time / 7600, 1);
  const scale = Math.max(960 / picture.width, 600 / picture.height) * (1.02 + .17 * progress);
  const width = picture.width * scale;
  const height = picture.height * scale;
  context.fillStyle = '#100f15';
  context.fillRect(0, 0, 960, 600);
  context.globalAlpha = Math.max(0, Math.min(1, progress * 16, (1 - progress) * 16));
  context.drawImage(picture, (960 - width) * .65, (600 - height) * .45, width, height);
  context.fillStyle = '#dcff4e';
  context.font = '900 49px system-ui';
  context.fillText('FAROUK WEAR.', 40, 545);
  context.globalAlpha = 1;
  if (progress < 1) frame = requestAnimationFrame(drawFilm);
  else stopFilm(true);
}

play.addEventListener('click', async () => {
  if (frame !== undefined) {
    stopFilm(false);
    return;
  }
  play.disabled = true;
  try {
    await picture.decode();
    if (!stream) {
      stream = canvas.captureStream(24);
      video.srcObject = stream;
    }
    previous = undefined;
    frame = requestAnimationFrame(drawFilm);
    await video.play();
    play.textContent = 'Mettre en pause';
  } catch {
    stopFilm(false);
    play.textContent = 'Lire le film';
    status.textContent = 'Le film ne peut pas être lu sur cet appareil.';
  } finally {
    play.disabled = false;
  }
});

