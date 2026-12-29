(function () {
  function copyTextToClipboard(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }

    return new Promise(function (resolve, reject) {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();

      try {
        const ok = document.execCommand('copy');
        document.body.removeChild(textarea);
        if (ok) resolve();
        else reject(new Error('execCommand copy failed'));
      } catch (err) {
        document.body.removeChild(textarea);
        reject(err);
      }
    });
  }

  function initCopyButtons() {
    const buttons = document.querySelectorAll('[data-copy-target]');

    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        const targetId = btn.getAttribute('data-copy-target');
        const targetEl = targetId ? document.getElementById(targetId) : null;
        if (!targetEl) return;

        const text = targetEl.textContent.trim();
        const originalLabel = btn.textContent;

        copyTextToClipboard(text)
          .then(function () {
            btn.textContent = 'Copied';
            btn.setAttribute('data-copied', 'true');

            window.setTimeout(function () {
              btn.textContent = originalLabel;
              btn.removeAttribute('data-copied');
            }, 1500);
          })
          .catch(function () {
            btn.textContent = 'Error';
            window.setTimeout(function () {
              btn.textContent = originalLabel;
            }, 1500);
          });
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initCopyButtons);
  } else {
    initCopyButtons();
  }
})();