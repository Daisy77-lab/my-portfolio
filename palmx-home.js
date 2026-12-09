(() => {
  'use strict';
  const root = document.getElementById('palmx-home');
  if (!root) return;
  const viewer = root.querySelector('.palmx-cover-viewer');
  const caption = viewer.querySelector('p');
  const image = viewer.querySelector('img');
  const close = viewer.querySelector('button');
  let opener = null;
  let previousOverflow = '';
  root.querySelectorAll('.palmx-cover-screen').forEach(button => {
    button.addEventListener('click', () => {
      const original = button.querySelector('img');
      opener = button;
      image.src = original.dataset.fullSrc || original.src;
      image.alt = original.alt;
      caption.textContent = button.querySelector('.palmx-cover-label').textContent;
      previousOverflow = document.body.style.overflow;
      viewer.showModal();
      document.body.style.overflow = 'hidden';
      close.focus();
    });
  });
  close.addEventListener('click', () => viewer.close());
  viewer.addEventListener('close', () => {
    document.body.style.overflow = previousOverflow;
    if (opener) opener.focus();
  });
})();
