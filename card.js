const numberLink = document.querySelector('.number');
const copyButton = document.querySelector('#copy-number');
const copyIcon = copyButton.querySelector('use');
const copyStatus = document.querySelector('#copy-status');
let copyTimer;

copyButton.addEventListener('click', async () => {
  const number = numberLink.getAttribute('href').slice(4);
  clearTimeout(copyTimer);
  try {
    await navigator.clipboard.writeText(number);
    copyIcon.setAttribute('href', '#i-check');
    copyStatus.textContent = 'Номер скопирован';
  } catch {
    const selection = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents(numberLink);
    selection?.removeAllRanges();
    selection?.addRange(range);
    copyIcon.setAttribute('href', '#i-copy');
    copyStatus.textContent = 'Копирование недоступно. Номер можно скопировать вручную.';
  }
  copyTimer = setTimeout(() => {
    copyIcon.setAttribute('href', '#i-copy');
    copyStatus.textContent = '';
  }, 4000);
});

const qrDialog = document.querySelector('#qr-dialog');
document.querySelector('#qr-open').addEventListener('click', (event) => {
  if (typeof qrDialog.showModal !== 'function') return;
  event.preventDefault();
  qrDialog.showModal();
});

const imageLink = document.querySelector('#save-image');
let shareImage;
if (navigator.share && navigator.canShare) {
  fetch(imageLink.href)
    .then((response) => response.ok && response.headers.get('content-type')?.startsWith('image/png') ? response.blob() : null)
    .then((image) => {
      if (!image) return;
      const files = [new File([image], 'lenta-pro-vizitka.png', { type: 'image/png' })];
      if (navigator.canShare({ files })) shareImage = { files };
    })
    .catch(() => {
      // The link can still open the image directly.
    });
}

imageLink.addEventListener('click', async (event) => {
  if (!shareImage) return;
  event.preventDefault();
  try {
    await navigator.share(shareImage);
  } catch (error) {
    if (error.name !== 'AbortError') window.location.assign(imageLink.href);
  }
});
