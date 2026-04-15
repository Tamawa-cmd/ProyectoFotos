const book = document.getElementById('book');
const pageCounter = document.getElementById('page-counter');
let currentPageIndex = 0;
const TOTAL_PAGES = 6; // cover + 5 spreads
const MAX_PER_PAGE = 4;

const patterns = ['pat-dots', 'pat-stripe', 'pat-heart', 'pat-bow', 'pat-dots', 'pat-stripe', 'pat-heart'];
const stickers = ['😻', '🐰', '💕', '🌸', '✨', '🎀', '🧸', '⭐', '💖', '🌷', '🦋', '🎵', '🍓', '🎀', '🐾'];

let pages = [];

function initBook() {
  book.innerHTML = '';
  for (let i = 0; i < TOTAL_PAGES; i++) {
    const page = document.createElement('div');
    page.className = 'page';
    page.style.zIndex = TOTAL_PAGES - i;

    const front = document.createElement('div');
    const back = document.createElement('div');

    if (i === 0) {
      // Cover
      front.className = 'page-face front cover-face';
      front.innerHTML = `
        <span class="cover-bow" style="top:14px;left:18px;font-size:28px;">🎀</span>
        <span class="cover-bow" style="bottom:14px;right:18px;font-size:24px;transform:rotate(20deg);">🌸</span>
        <span class="cover-bow" style="top:14px;right:22px;font-size:22px;">✨</span>
        <div class="cover-inner">
          <div class="cover-ears">👂🏻　👂🏻</div>
          <img src="img/myMelody.png" alt="My Melody" class="cover-bunny">
          <input type="text" class="cover-title-input" value="Mi Álbum💕" spellcheck="false">
          <div class="cover-hint">✨ Toca para abrir ✨</div>
        </div>
      `;
      back.className = `page-face back ${patterns[1]}`;
      back.id = 'page-content-1';
      addEmptyHint(back);
    } else {
      front.className = `page-face front ${patterns[i % patterns.length]}`;
      front.id = `page-content-${i * 2}`;
      addEmptyHint(front);
      back.className = `page-face back ${patterns[(i + 1) % patterns.length]}`;
      back.id = `page-content-${i * 2 + 1}`;
      addEmptyHint(back);
    }

    page.appendChild(front);
    page.appendChild(back);
    book.appendChild(page);
  }

  pages = document.querySelectorAll('.page');

  // Cover click opens
  pages[0].querySelector('.cover-face').addEventListener('click', (e) => {
    if (e.target.tagName !== 'INPUT' && currentPageIndex === 0) nextPage();
  });
}

function addEmptyHint(container) {
  const hint = document.createElement('div');
  hint.className = 'page-empty-hint';
  hint.innerHTML = `<div class="hint-icon">🌸</div><p>Agrega fotos<br>para llenar esta página</p>`;
  container.appendChild(hint);
}

function removeEmptyHint(container) {
  const hint = container.querySelector('.page-empty-hint');
  if (hint) hint.remove();
}

function updateZIndexes() {
  pages.forEach((page, i) => {
    page.style.zIndex = page.classList.contains('flipped') ? i + 1 : TOTAL_PAGES - i;
  });
}

function updateCounter() {
  if (currentPageIndex === 0) {
    pageCounter.textContent = 'Portada ✨';
  } else {
    const left = currentPageIndex * 2 - 1;
    const right = currentPageIndex * 2;
    pageCounter.textContent = `Páginas ${left} – ${right}`;
  }
}

function nextPage() {
  if (currentPageIndex < pages.length - 1) {
    pages[currentPageIndex].classList.add('flipped');
    currentPageIndex++;
    setTimeout(updateZIndexes, 450);
    updateCounter();
  }
}

function prevPage() {
  if (currentPageIndex > 0) {
    currentPageIndex--;
    pages[currentPageIndex].classList.remove('flipped');
    updateZIndexes();
    updateCounter();
  }
}

function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2800);
}

// Photo upload
document.getElementById('photo-upload').addEventListener('change', function(e) {
  const files = Array.from(e.target.files);
  files.forEach(file => {
    const reader = new FileReader();
    reader.onload = ev => addPolaroid(ev.target.result);
    reader.readAsDataURL(file);
  });
  e.target.value = '';
});

function addPolaroid(imgSrc) {
  if (currentPageIndex === 0) nextPage();
  setTimeout(() => _placePolaroid(imgSrc), currentPageIndex === 0 ? 700 : 0);
}

function _placePolaroid(imgSrc) {
  const leftId = `page-content-${currentPageIndex * 2 - 1}`;
  const rightId = `page-content-${currentPageIndex * 2}`;

  let target = document.getElementById(leftId);
  const photoCount = (el) => el ? el.querySelectorAll('.polaroid').length : 0;

  if (!target || photoCount(target) >= MAX_PER_PAGE) {
    target = document.getElementById(rightId);
  }
  if (!target || photoCount(target) >= MAX_PER_PAGE) {
    if (currentPageIndex < TOTAL_PAGES - 1) {
      nextPage();
      setTimeout(() => _placePolaroid(imgSrc), 750);
      return;
    } else {
      showToast('¡El álbum está lleno de dulces recuerdos! 💕📖');
      return;
    }
  }

  // Remove empty hint
  removeEmptyHint(target);

  const polaroid = document.createElement('div');
  polaroid.className = 'polaroid';
  const rot = (Math.random() * 12 - 6).toFixed(1);
  polaroid.style.setProperty('--r', rot);

  const img = document.createElement('img');
  img.src = imgSrc;
  img.draggable = false;

  const caption = document.createElement('input');
  caption.className = 'polaroid-caption';
  caption.type = 'text';
  caption.placeholder = '✍️ escribe algo cute...';

  polaroid.appendChild(img);
  polaroid.appendChild(caption);
  target.appendChild(polaroid);

  img.addEventListener('click', (e) => {
    e.stopPropagation();
    openModal(imgSrc, caption.value);
  });

  maybeAddSticker(polaroid);
  showToast('¡Foto añadida! 🌸');
}

function openModal(src, captionText) {
  const modal = document.getElementById('photo-modal');
  const modalImg = document.getElementById('modal-img');
  const modalCaption = document.getElementById('modal-caption');
  modalImg.src = src;
  modalCaption.textContent = captionText || 'Toca fuera para cerrar';
  modal.classList.remove('hidden');
}

function closeModal() {
  document.getElementById('photo-modal').classList.add('hidden');
}

function modalClick(event) {
  if (event.target.id === 'photo-modal') closeModal();
}

function maybeAddSticker(polaroid) {
  if (Math.random() > 0.3) {
    const s = document.createElement('div');
    s.className = 'sticker';
    s.innerText = stickers[Math.floor(Math.random() * stickers.length)];
    const side = Math.random() > 0.5;
    s.style.left = (side ? -14 : 88) + '%';
    s.style.top = (Math.random() * 75 + 5) + '%';
    polaroid.appendChild(s);
  }
}

// Test photo
function addTestPhoto() {
  const colors = ['#f7a8c4','#c49bd8','#a8d8f7','#f7d8a8','#b8f7a8'];
  const labels = ['🌸 Momento lindo','🐰 My Melody','💕 Recuerdo','✨ Especial','🎀 Favorito'];
  const idx = Math.floor(Math.random() * colors.length);
  const c = document.createElement('canvas');
  c.width = 300; c.height = 260;
  const ctx = c.getContext('2d');
  ctx.fillStyle = colors[idx];
  ctx.fillRect(0, 0, 300, 260);
  ctx.font = 'bold 80px serif';
  ctx.textAlign = 'center';
  ctx.fillText(['🐰','🌸','💕','🎀','✨'][idx], 150, 140);
  ctx.font = 'bold 22px sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.fillText(labels[idx], 150, 210);
  addPolaroid(c.toDataURL());
}

// Music
const bgMusic = document.getElementById('bg-music');
const musicBtn = document.getElementById('music-btn');
let isPlaying = false;

function toggleMusic() {
  if (isPlaying) {
    bgMusic.pause();
    musicBtn.textContent = '🎵';
    musicBtn.classList.remove('playing');
  } else {
    bgMusic.play().catch(() => {});
    musicBtn.textContent = '🎶';
    musicBtn.classList.add('playing');
  }
  isPlaying = !isPlaying;
}

// Init
initBook();
updateCounter();