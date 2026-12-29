(function () {
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }

    return new Promise(function (resolve, reject) {
      const area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();

      try {
        const ok = document.execCommand('copy');
        document.body.removeChild(area);
        if (ok) resolve();
        else reject(new Error('copy failed'));
      } catch (err) {
        document.body.removeChild(area);
        reject(err);
      }
    });
  }

  function triggerDownload(filename, content) {
    const blob = new Blob([content], { type: 'application/pgp-keys;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 1000);
  }

  function loadKeyText(panel, callback) {
    const src = panel.getAttribute('data-key-src');
    const inlineEl = document.getElementById('pgp-inline-key');
    const fallback = inlineEl ? inlineEl.textContent.trim() : '';

    if (!src || window.location.protocol === 'file:') {
      callback(fallback);
      return;
    }

    fetch(src, { cache: 'no-store' })
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.text();
      })
      .then(function (text) {
        const clean = text.trim();
        callback(clean || fallback);
      })
      .catch(function () {
        callback(fallback);
      });
  }

  function initPgpControls() {
    const toggleBtn = document.getElementById('pgp-view-btn');
    const actions = document.getElementById('pgp-actions');
    const downloadBtn = document.getElementById('pgp-download-btn');
    const copyBtn = document.getElementById('pgp-copy-btn');
    const panel = document.getElementById('pgp-panel');
    const output = document.getElementById('pgp-output');

    if (!panel || !output) return;

    let cachedKey = '';
    let isLoaded = false;

    function setActionsVisible(visible) {
      if (!actions) return;
      actions.classList.toggle('hidden', !visible);
    }

    function ensureKey(done) {
      if (isLoaded) {
        done(cachedKey);
        return;
      }

      loadKeyText(panel, function (text) {
        cachedKey = text;
        isLoaded = Boolean(text);

        if (isLoaded) {
          output.textContent = text;
          setActionsVisible(true);
        } else {
          output.textContent = 'Kein Public Key hinterlegt.';
          setActionsVisible(false);
        }

        done(cachedKey);
      });
    }

    if (toggleBtn) {
      toggleBtn.addEventListener('click', function () {
        const opening = panel.classList.contains('hidden');

        if (!opening) {
          panel.classList.add('hidden');
          toggleBtn.setAttribute('aria-expanded', 'false');
          toggleBtn.textContent = isLoaded ? 'Show Key' : 'Load & View Key';
          return;
        }

        panel.classList.remove('hidden');
        toggleBtn.setAttribute('aria-expanded', 'true');
        toggleBtn.textContent = 'Hide Key';

        if (!isLoaded) {
          output.textContent = 'Loading key...';
          setActionsVisible(false);
        }

        ensureKey(function () {});
      });
    }

    if (downloadBtn) {
      downloadBtn.addEventListener('click', function () {
        if (!isLoaded || !cachedKey) return;
        const filename = downloadBtn.getAttribute('data-filename') || 'tr4ce_piv0t.asc';
        triggerDownload(filename, cachedKey + '\n');
      });
    }

    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        if (!isLoaded || !cachedKey) return;
        const original = copyBtn.textContent;
        copyText(cachedKey)
          .then(function () {
            copyBtn.textContent = 'Copied';
            copyBtn.setAttribute('data-copied', 'true');
            window.setTimeout(function () {
              copyBtn.textContent = original;
              copyBtn.removeAttribute('data-copied');
            }, 1500);
          })
          .catch(function () {
            copyBtn.textContent = 'Error';
            window.setTimeout(function () {
              copyBtn.textContent = original;
            }, 1500);
          });
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initPgpControls);
  } else {
    initPgpControls();
  }
})();