/* Optional analytics: do not load Microsoft Clarity before affirmative consent. */
(function () {
  'use strict';
  var KEY = 'lsa_analytics_consent_v1';
  var MAX_AGE = 180 * 24 * 60 * 60 * 1000;
  var project = 'zm2l2eflu1';
  var enabled = document.currentScript.getAttribute('data-analytics') !== 'off';
  var loaded = false, banner, status, choice = read();
  function read() {
    try {
      var v = JSON.parse(localStorage.getItem(KEY));
      if (v && (v.choice === 'accepted' || v.choice === 'declined') &&
          Number.isFinite(v.time) && Date.now() - v.time >= 0 && Date.now() - v.time < MAX_AGE) return v.choice;
    } catch (_) {}
    return null;
  }
  function load() {
    if (!enabled || loaded || choice !== 'accepted') return;
    loaded = true;
    window.clarity = window.clarity || function () { (window.clarity.q = window.clarity.q || []).push(arguments); };
    window.clarity('consentv2', {analytics_Storage: 'granted', ad_Storage: 'denied'});
    var script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.clarity.ms/tag/' + project;
    document.head.appendChild(script);
  }
  function clearCookies() {
    ['_clck', '_clsk'].forEach(function (name) {
      document.cookie = name + '=; Max-Age=0; path=/; SameSite=Lax';
      document.cookie = name + '=; Max-Age=0; path=/; domain=ledsignsaustralia.com.au; SameSite=Lax';
    });
  }
  function deny() {
    if (loaded && typeof window.clarity === 'function') {
      window.clarity('consentv2', {analytics_Storage: 'denied', ad_Storage: 'denied'});
    }
    clearCookies();
  }
  function setChoice(value) {
    choice = value;
    var saved = false;
    try { localStorage.setItem(KEY, JSON.stringify({choice: value, time: Date.now()})); saved = true; } catch (_) {}
    if (value === 'declined') {
      deny();
      // Reload to remove the running analytics script. Without storage, reload defaults to no tracking.
      if (loaded) { window.location.reload(); return; }
    } else { load(); }
    banner.hidden = true;
    status.textContent = 'Analytics ' + (value === 'accepted' ? 'accepted' : 'declined') + (saved ? '.' : ' for this page only; browser storage is unavailable.');
  }
  function show() { banner.hidden = false; banner.querySelector('button').focus(); }
  function init() {
    banner = document.createElement('section');
    banner.id = 'lsa-consent-banner';
    banner.setAttribute('aria-label', 'Optional website analytics');
    banner.setAttribute('data-clarity-mask', 'True');
    banner.hidden = !!choice;
    banner.innerHTML = '<div class="lsa-consent-copy"><strong>Website analytics</strong><p>With your permission, we use Microsoft Clarity to understand website usage through analytics, heatmaps and session recordings. Analytics may use cookies. You can decline without affecting your enquiry or change your choice anytime. <a href="privacy-policy.html">Privacy policy</a>.</p></div><div class="lsa-consent-actions"><button type="button" data-choice="declined">Decline</button><button type="button" data-choice="accepted">Accept analytics</button></div>';
    document.body.appendChild(banner);
    status = document.createElement('div');
    status.className = 'lsa-consent-status'; status.setAttribute('role', 'status');
    document.body.appendChild(status);
    banner.querySelectorAll('[data-choice]').forEach(function (button) { button.addEventListener('click', function () { setChoice(button.getAttribute('data-choice')); }); });
    document.querySelectorAll('[data-lsa-privacy-settings]').forEach(function (button) { button.addEventListener('click', show); });
    if (choice === 'accepted') load(); else if (choice === 'declined') clearCookies();
  }
  window.addEventListener('storage', function (event) {
    if (event.key !== KEY && event.key !== null) return;
    var next = read();
    if (next === choice) return;
    choice = next;
    if (next !== 'accepted') { deny(); if (loaded) { window.location.reload(); return; } }
    if (banner) banner.hidden = !!next;
    if (next === 'accepted') load();
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, {once: true}); else init();
})();
