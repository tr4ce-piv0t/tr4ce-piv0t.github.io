(function () {
  const ACTIVE_CLASSES = ['bg-emerald-500/15', 'border-emerald-500/40', 'text-emerald-400'];
  const INACTIVE_CLASSES = ['bg-zinc-900', 'border-zinc-800', 'text-zinc-400', 'hover:text-zinc-200'];

  const BTC_ADDRESSES = [
    'bc1qdaez8txn2ekpghavx6jdqmsr7y3qj5raz2v3l8',
    'bc1qllj3p07p2qgyezkpnpfsumwvyn8nc48mrdewvy',
    'bc1qyf7lycvy5uqaq0pxvwl8gzrvu25wpfpwz6jmfv',
    'bc1q2vs2vpm2flmr8hhlzpdtssj647jtyezjp88wuk',
    'bc1q547wtks83w9yw53ves89a68szmr9cnqdw4tt97'
  ];

  function hashString(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = (hash * 31 + str.charCodeAt(i)) >>> 0;
    }
    return hash;
  }

  function pickBtcAddress() {
    const hour = new Date().getHours();
    const lang = (navigator.language || (navigator.languages && navigator.languages[0]) || 'en').toLowerCase();
    let tz = 'UTC';

    try {
      tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
    } catch (err) {
      tz = 'UTC';
    }

    const seed = hour + '|' + tz + '|' + lang;
    const index = hashString(seed) % BTC_ADDRESSES.length;
    return BTC_ADDRESSES[index];
  }

  function initBtcRotation() {
    const btcEl = document.getElementById('btc-addr');
    if (!btcEl || !BTC_ADDRESSES.length) return;
    btcEl.textContent = pickBtcAddress();
  }

  function initRewardTabs() {
    const tabs = document.querySelectorAll('[data-reward-tab]');
    const panels = document.querySelectorAll('[data-reward-panel]');
    if (!tabs.length || !panels.length) return;

    function activateTab(key) {
      tabs.forEach(function (tab) {
        const isActive = tab.getAttribute('data-reward-tab') === key;
        tab.setAttribute('aria-selected', isActive ? 'true' : 'false');

        ACTIVE_CLASSES.forEach(function (cls) {
          tab.classList.toggle(cls, isActive);
        });
        INACTIVE_CLASSES.forEach(function (cls) {
          tab.classList.toggle(cls, !isActive);
        });
      });

      panels.forEach(function (panel) {
        const isMatch = panel.getAttribute('data-reward-panel') === key;
        panel.classList.toggle('hidden', !isMatch);
      });
    }

    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        const key = tab.getAttribute('data-reward-tab');
        if (key) activateTab(key);
      });
    });

    activateTab('xmr');
  }

  function init() {
    initBtcRotation();
    initRewardTabs();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();