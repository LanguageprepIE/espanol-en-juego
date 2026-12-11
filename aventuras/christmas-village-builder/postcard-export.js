import { el, button } from './dom.js';

export function setupPostcardExport(actions, host, render, filename) {
  let revision = 0;
  let url = '';
  let fileShare = null;
  let preparing = false;

  const prepare = button('Prepare postcard (PNG)', preparePng, actions, 'gold');
  const panel = el('section', '', 'postcard-export');
  panel.setAttribute('aria-label', 'Save postcard');
  panel.hidden = true;
  const notice = el('p');
  notice.setAttribute('role', 'status');
  const choices = el('div', '', 'actions');
  choices.hidden = true;
  const download = el('a', 'Download postcard (PNG)', 'button gold');
  download.addEventListener('click', () => {
    notice.textContent = 'Download requested. If the file doesn’t appear, try ' +
      (fileShare ? 'Share / Save postcard or Open PNG.' : 'Open PNG.');
  });
  const share = button('Share / Save postcard', sharePng, choices);
  choices.prepend(download);
  const open = el('a', 'Open PNG in a new tab', 'button');
  open.target = '_blank';
  open.rel = 'noopener';
  choices.append(open);

  const manual = el('details');
  manual.hidden = true;
  const image = el('img');
  image.alt = 'Your Christmas village postcard';
  manual.append(el('summary', 'Show image for manual saving'),
    el('p', 'Right-click the image and choose Save image as if the download is blocked.'), image);
  panel.append(notice, choices, manual);
  host.append(panel);

  function reset() {
    revision++;
    image.removeAttribute('src');
    download.removeAttribute('href');
    open.removeAttribute('href');
    if (url) URL.revokeObjectURL(url);
    url = '';
    fileShare = null;
    preparing = false;
    panel.hidden = true;
    prepare.disabled = false;
    choices.hidden = true;
    manual.hidden = true;
    manual.open = false;
  }

  function buildShareData(blob, name) {
    if (typeof navigator.share !== 'function' || typeof navigator.canShare !== 'function') return null;
    try {
      const data = { files: [new File([blob], name, { type: 'image/png' })] };
      return navigator.canShare(data) ? data : null;
    } catch { return null; }
  }

  async function preparePng() {
    if (url || preparing) return;
    reset();
    preparing = true;
    const current = revision;
    panel.hidden = false;
    prepare.disabled = true;
    notice.textContent = 'Preparing your PNG…';
    let canvas;
    try {
      canvas = render();
      if (!canvas) throw new Error('Canvas unavailable');
      const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
      if (current !== revision) return;
      if (!blob?.size || blob.type !== 'image/png') throw new Error('PNG unavailable');
      const name = filename();
      url = URL.createObjectURL(blob);
      download.download = name;
      download.href = open.href = image.src = url;
      fileShare = buildShareData(blob, name);
      share.hidden = !fileShare;
      choices.hidden = manual.hidden = false;
      notice.textContent = 'PNG prepared. Download it and attach it to your Teams assignment.';
    } catch {
      if (current === revision) notice.textContent = 'The PNG could not be prepared. Try again.';
    } finally {
      if (canvas) canvas.width = canvas.height = 0;
      if (current === revision) {
        preparing = false;
        prepare.disabled = false;
      }
    }
  }

  async function sharePng() {
    if (!fileShare) return;
    const current = revision;
    try {
      // The file already exists so the share call runs in the tap’s activation.
      await navigator.share(fileShare);
      if (current === revision) notice.textContent = 'Check the destination you chose in the share menu.';
    } catch (error) {
      if (current !== revision) return;
      notice.textContent = error.name === 'AbortError'
        ? 'Sharing cancelled. The PNG is still available.'
        : 'Sharing was unavailable. Try Download or Open PNG.';
    }
  }

  return { prepare, reset };
}
