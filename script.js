const tracks = [
  {
    title: 'SoundHelix Song 1',
    artist: 'T. Schürger',
    src: 'music/SoundHelix-Song-1.mp3',
    style: 'thumb-one'
  },
  {
    title: 'SoundHelix Song 2',
    artist: 'T. Schürger',
    src: 'music/SoundHelix-Song-2.mp3',
    style: 'thumb-two'
  },
  {
    title: 'SoundHelix Song 3',
    artist: 'T. Schürger',
    src: 'music/SoundHelix-Song-3.mp3',
    style: 'thumb-three'
  },
  {
    title: 'SoundHelix Song 4',
    artist: 'T. Schürger',
    src: 'music/SoundHelix-Song-4.mp3',
    style: 'thumb-four'
  },
  {
    title: 'SoundHelix Song 5',
    artist: 'T. Schürger',
    src: 'music/SoundHelix-Song-5.mp3',
    style: 'thumb-five'
  },
  {
    title: 'SoundHelix Song 6',
    artist: 'T. Schürger',
    src: 'music/SoundHelix-Song-6.mp3',
    style: 'thumb-six'
  }
];

const audio = document.querySelector('#audio');
const player = document.querySelector('.now-playing');
const playlist = document.querySelector('#playlist');
const title = document.querySelector('#track-title');
const artist = document.querySelector('#track-artist');
const duration = document.querySelector('#duration');
const currentTime = document.querySelector('#current-time');
const progress = document.querySelector('#progress');
const volume = document.querySelector('#volume');
const volumeValue = document.querySelector('#volume-value');
const message = document.querySelector('#player-message');
const playButton = document.querySelector('#play-button');
const autoplayButton = document.querySelector('#autoplay-button');
const shuffleButton = document.querySelector('#shuffle-button');
const likeButton = document.querySelector('#like-button');

let currentTrack = 0;
let autoplay = false;
let shuffle = false;

function formatTime(seconds) {
  if (!Number.isFinite(seconds)) return '0:00';
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60);
  return `${minutes}:${String(remainingSeconds).padStart(2, '0')}`;
}

function updateRange(input, percentage) {
  input.style.setProperty('--range-progress', `${percentage}%`);
}

function renderPlaylist() {
  playlist.innerHTML = '';
  tracks.forEach((track, index) => {
    const item = document.createElement('button');
    item.type = 'button';
    item.className = `playlist-item${index === currentTrack ? ' active' : ''}`;
    item.setAttribute('aria-current', index === currentTrack ? 'true' : 'false');
    item.setAttribute('aria-label', `Play ${track.title} by ${track.artist}`);
    item.innerHTML = `
      <span class="track-thumb ${track.style}" aria-hidden="true"><span>0${index + 1}</span></span>
      <span class="playlist-text"><strong></strong><small></small></span>
      <span class="track-duration">${index === currentTrack ? 'NOW' : '♪'}</span>
      <span class="track-status" aria-hidden="true"><i></i><i></i><i></i></span>
    `;
    item.querySelector('strong').textContent = track.title;
    item.querySelector('small').textContent = track.artist;
    item.addEventListener('click', () => loadTrack(index, true));
    playlist.append(item);
  });
  document.querySelector('#playlist-count').textContent = String(tracks.length).padStart(2, '0');
  document.querySelector('#total-duration').textContent = `${String(tracks.length).padStart(2, '0')} TRACKS`;
  document.querySelector('#art-number').textContent = String(currentTrack + 1).padStart(2, '0');
}

function loadTrack(index, shouldPlay = false) {
  currentTrack = (index + tracks.length) % tracks.length;
  const track = tracks[currentTrack];
  title.textContent = track.title;
  artist.textContent = track.artist;
  audio.src = track.src;
  audio.load();
  progress.value = 0;
  currentTime.textContent = '0:00';
  duration.textContent = '0:00';
  updateRange(progress, 0);
  message.textContent = '';
  renderPlaylist();
  if (shouldPlay) playTrack();
}

async function playTrack() {
  message.textContent = '';
  try {
    await audio.play();
  } catch (error) {
    if (error.name !== 'AbortError') {
      message.textContent = 'Could not play this track. Try another track.';
    }
  }
}

function stepTrack(direction) {
  if (shuffle && tracks.length > 1) {
    let nextIndex = currentTrack;
    while (nextIndex === currentTrack) nextIndex = Math.floor(Math.random() * tracks.length);
    loadTrack(nextIndex, true);
    return;
  }
  loadTrack(currentTrack + direction, true);
}

document.querySelector('#previous-button').addEventListener('click', () => {
  if (audio.currentTime > 3) {
    audio.currentTime = 0;
    return;
  }
  stepTrack(-1);
});
document.querySelector('#next-button').addEventListener('click', () => stepTrack(1));
playButton.addEventListener('click', () => {
  if (audio.paused) playTrack();
  else audio.pause();
});

audio.addEventListener('play', () => {
  player.classList.add('is-playing');
  playButton.setAttribute('aria-label', 'Pause');
});
audio.addEventListener('pause', () => {
  player.classList.remove('is-playing');
  playButton.setAttribute('aria-label', 'Play');
});
audio.addEventListener('loadedmetadata', () => {
  duration.textContent = formatTime(audio.duration);
});
audio.addEventListener('timeupdate', () => {
  currentTime.textContent = formatTime(audio.currentTime);
  if (Number.isFinite(audio.duration) && audio.duration > 0) {
    const percentage = (audio.currentTime / audio.duration) * 100;
    progress.value = percentage;
    updateRange(progress, percentage);
  }
});
audio.addEventListener('ended', () => {
  if (autoplay) stepTrack(1);
});
audio.addEventListener('error', () => {
  if (audio.error) message.textContent = 'Audio file unavailable. Keep the music folder beside this page.';
});

progress.addEventListener('input', () => {
  updateRange(progress, Number(progress.value));
  if (Number.isFinite(audio.duration)) audio.currentTime = (Number(progress.value) / 100) * audio.duration;
});
volume.addEventListener('input', () => {
  audio.volume = Number(volume.value);
  volumeValue.textContent = `${Math.round(audio.volume * 100)}%`;
  updateRange(volume, audio.volume * 100);
});
autoplayButton.addEventListener('click', () => {
  autoplay = !autoplay;
  autoplayButton.setAttribute('aria-pressed', String(autoplay));
  autoplayButton.setAttribute('aria-label', `Autoplay ${autoplay ? 'on' : 'off'}`);
});
shuffleButton.addEventListener('click', () => {
  shuffle = !shuffle;
  shuffleButton.setAttribute('aria-pressed', String(shuffle));
});
likeButton.addEventListener('click', () => {
  const liked = likeButton.getAttribute('aria-pressed') !== 'true';
  likeButton.setAttribute('aria-pressed', String(liked));
  likeButton.setAttribute('aria-label', liked ? 'Unlike track' : 'Like track');
});
document.querySelector('#queue-button').addEventListener('click', () => {
  playlist.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
});

audio.volume = Number(volume.value);
updateRange(volume, audio.volume * 100);
updateRange(progress, 0);
renderPlaylist();
loadTrack(0);
