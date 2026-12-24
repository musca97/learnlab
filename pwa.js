if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./service-worker.js').catch(() => {});
  });
}

let pendingInstallPrompt = null;
const installButton = document.getElementById('installApp');

window.addEventListener('beforeinstallprompt', event => {
  event.preventDefault();
  pendingInstallPrompt = event;
  if (installButton) installButton.hidden = false;
});

if (installButton) {
  installButton.addEventListener('click', async () => {
    if (!pendingInstallPrompt) return;
    pendingInstallPrompt.prompt();
    await pendingInstallPrompt.userChoice;
    pendingInstallPrompt = null;
    installButton.hidden = true;
  });
}

window.addEventListener('appinstalled', () => {
  if (installButton) installButton.hidden = true;
  const toast = document.getElementById('toast');
  if (toast) {
    toast.textContent = 'LearnLab è stata installata! 🎉';
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 2600);
  }
});
