/* Runs before styles paint. Theme storage is optional and never contains account data. */
(function () {
  'use strict';
  var root = document.documentElement;
  var key = 'immersao-theme';
  var preference = null;
  var system = window.matchMedia ? window.matchMedia('(prefers-color-scheme: light)') : null;
  try { preference = localStorage.getItem(key); } catch (_) {}
  if (preference !== 'light' && preference !== 'dark') preference = null;
  function apply(theme) {
    root.dataset.theme = theme;
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = theme === 'light' ? '#eef3f6' : '#020a14';
    document.querySelectorAll('[data-theme-toggle]').forEach(function (button) {
      var action = theme === 'light' ? 'Ativar tema escuro' : 'Ativar tema claro';
      button.removeAttribute('aria-pressed');
      button.setAttribute('aria-label', action);
      button.title = action;
      var label = button.querySelector('[data-theme-label]');
      if (label) label.textContent = action;
      var caption = button.querySelector('[data-theme-caption]');
      if (caption) caption.textContent = theme === 'light' ? 'Voltar à noite estelar' : 'Acender o observatório';
    });
  }
  apply(preference || (system && system.matches ? 'light' : 'dark'));
  document.addEventListener('DOMContentLoaded', function () {
    apply(root.dataset.theme);
    document.querySelectorAll('[data-theme-toggle]').forEach(function (button) {
      button.addEventListener('click', function () {
        preference = root.dataset.theme === 'light' ? 'dark' : 'light';
        try { localStorage.setItem(key, preference); } catch (_) {}
        apply(preference);
      });
    });
  });
  if (system && system.addEventListener) system.addEventListener('change', function () {
    if (!preference) apply(system.matches ? 'light' : 'dark');
  });
  window.addEventListener('storage', function (event) {
    if (event.key !== key) return;
    preference = event.newValue === 'light' || event.newValue === 'dark' ? event.newValue : null;
    apply(preference || (system && system.matches ? 'light' : 'dark'));
  });
}());
