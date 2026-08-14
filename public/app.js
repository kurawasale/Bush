const nameInput = document.querySelector('#token-name');
const tickerInput = document.querySelector('#token-ticker');
const targetInput = document.querySelector('#token-target');
const title = document.querySelector('#preview-title');
const receiveTicker = document.querySelector('#receive-ticker');
const progress = document.querySelector('#curve-progress');
const previewButton = document.querySelector('#preview-launch');

function updatePreview() {
  const ticker = tickerInput.value.trim().toUpperCase() || 'TOKEN';
  const target = Number.parseFloat(targetInput.value || '100');
  const simulatedRaised = Math.min(Math.max(target * 0.64, 0), target || 100);
  const percent = target > 0 ? Math.round((simulatedRaised / target) * 100) : 0;

  title.textContent = `${ticker} / ZEC`;
  receiveTicker.textContent = ticker;
  progress.textContent = `${percent}%`;
  document.documentElement.style.setProperty('--preview-token-name', `'${nameInput.value}'`);
}

previewButton.addEventListener('click', updatePreview);
tickerInput.addEventListener('input', updatePreview);
targetInput.addEventListener('input', updatePreview);
updatePreview();
