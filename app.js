const login = document.querySelector('#login');
const app = document.querySelector('#app');
const dialog = document.querySelector('#dialog');
const dialogContent = document.querySelector('#dialog-content');
const routes = new Set(['home', 'courses', 'explore', 'progress', 'lesson']);

function setAuthenticated(value) {
  value ? sessionStorage.setItem('imersao-demo', '1') : sessionStorage.removeItem('imersao-demo');
  login.hidden = value;
  app.hidden = !value;
  if (value) route();
}

function route() {
  if (app.hidden) return;
  const name = routes.has(location.hash.slice(1)) ? location.hash.slice(1) : 'home';
  document.querySelectorAll('[data-view]').forEach(view => view.hidden = view.dataset.view !== name);
  document.querySelectorAll('[data-route]').forEach(link => {
    const active = link.dataset.route === name || (name === 'lesson' && link.dataset.route === 'courses');
    link.classList.toggle('active', active);
    active ? link.setAttribute('aria-current', 'page') : link.removeAttribute('aria-current');
  });
  document.querySelector('#content').focus({ preventScroll: true });
  scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
}

document.querySelector('#login-form').addEventListener('submit', event => {
  event.preventDefault();
  const valid = event.currentTarget.email.value.trim().toLowerCase() === 'demo@superfuncionarios.ai' && event.currentTarget.password.value === 'imersao2026';
  document.querySelector('#login-error').hidden = valid;
  if (valid) setAuthenticated(true);
});

addEventListener('hashchange', route);
document.querySelectorAll('[data-route-button]').forEach(button => button.addEventListener('click', () => location.hash = button.dataset.routeButton));
document.querySelectorAll('[data-open-lesson]').forEach(button => button.addEventListener('click', () => location.hash = 'lesson'));
document.querySelector('#logout').addEventListener('click', () => { setAuthenticated(false); location.hash = ''; });

function showDialog(title, text, copilot = false) {
  dialogContent.innerHTML = `<div class="dialog-body">${copilot ? '<img src="assets/images/ui/copilot-orb.svg" alt="">' : ''}<p class="eyebrow">Demonstração interativa</p><h2>${title}</h2><p>${text}</p><button class="button button-primary button-wide" type="button" data-dialog-ok>Entendi</button></div>`;
  dialog.showModal();
  dialogContent.querySelector('[data-dialog-ok]').addEventListener('click', () => dialog.close());
}

document.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
document.querySelectorAll('[data-copilot]').forEach(button => button.addEventListener('click', () => showDialog('Copiloto pronto para construir com você', 'Na versão conectada, ele usará a aula e o contexto do seu negócio para transformar uma ideia em um plano de ação. Nenhum dado real é enviado nesta demonstração.', true)));
document.querySelectorAll('[data-open-course]').forEach(button => button.addEventListener('click', () => showDialog('Esta trilha será liberada no próximo marco', 'Conclua Cosmovisão da IA para avançar com uma base sólida. O acesso exibido aqui é apenas demonstrativo.')));
document.querySelectorAll('[data-case]').forEach(button => button.addEventListener('click', () => showDialog(`Caso: ${button.dataset.case}`, 'A versão integrada poderá abrir o estudo completo, seus indicadores e o roteiro para aplicar o mesmo raciocínio no seu negócio.')));
document.querySelector('[data-search]').addEventListener('click', () => { location.hash = 'explore'; setTimeout(() => document.querySelector('#explore-search').focus(), 0); });

document.querySelectorAll('[data-filter]').forEach(button => button.addEventListener('click', () => {
  document.querySelectorAll('[data-filter]').forEach(item => item.classList.toggle('active', item === button));
  document.querySelectorAll('.course-card').forEach(card => card.hidden = button.dataset.filter !== 'all' && card.dataset.status !== button.dataset.filter);
  document.querySelector('#course-empty').hidden = [...document.querySelectorAll('.course-card')].some(card => !card.hidden);
}));

document.querySelector('#explore-search').addEventListener('input', event => {
  const term = event.target.value.trim().toLocaleLowerCase('pt-BR');
  document.querySelectorAll('.case-card').forEach(card => card.hidden = !card.dataset.searchable.includes(term));
  document.querySelector('#explore-empty').hidden = [...document.querySelectorAll('.case-card')].some(card => !card.hidden);
});

const tabCopy = {
  'Resumo': '<h2>A ideia que muda tudo</h2><p>Quando inteligência deixa de ser escassa, o diferencial deixa de ser executar mais rápido. Passa a ser escolher melhor os problemas e desenhar sistemas que aprendem.</p><ul><li>Separe trabalho humano de execução repetitiva.</li><li>Use IA para multiplicar julgamento, não apenas cortar tempo.</li><li>Comece pelo gargalo que limita o crescimento hoje.</li></ul>',
  'Transcrição': '<h2>Trecho da transcrição</h2><p>“O que está acabando não é o trabalho. É a obrigação de usar inteligência humana em tarefas que uma máquina já consegue executar. A pergunta deixa de ser quem fará e passa a ser qual sistema deveria existir.”</p><p class="muted">Trecho demonstrativo da aula.</p>',
  'Notas': '<h2>Minhas notas</h2><label class="sr-only" for="lesson-notes">Anotações desta aula</label><textarea id="lesson-notes" rows="6" placeholder="Registre aqui o que esta ideia muda no seu negócio…"></textarea><p class="muted">As notas desta demonstração não são salvas.</p>'
};
document.querySelectorAll('[data-tab]').forEach(button => button.addEventListener('click', () => {
  document.querySelectorAll('[data-tab]').forEach(tab => tab.setAttribute('aria-selected', tab === button ? 'true' : 'false'));
  document.querySelector('#tab-content').innerHTML = tabCopy[button.dataset.tab];
}));

const play = document.querySelector('#play-toggle');
play.addEventListener('click', () => {
  const shell = document.querySelector('#video-shell');
  const playing = shell.classList.toggle('playing');
  play.setAttribute('aria-label', playing ? 'Pausar demonstração' : 'Reproduzir demonstração');
  document.querySelector('#video-status').textContent = playing ? 'Reproduzindo prévia demonstrativa' : 'Prévia demonstrativa · 18 min';
});

document.querySelector('#complete-lesson').addEventListener('click', event => {
  event.currentTarget.textContent = 'Aula concluída ✓';
  event.currentTarget.disabled = true;
  showDialog('Marco concluído', 'Você não apenas terminou uma aula. Agora escolha uma tarefa que não deveria mais depender de execução humana e desenhe a primeira versão do sistema.');
});

document.querySelectorAll('[role="tab"]').forEach((tab, index, tabs) => tab.addEventListener('keydown', event => {
  if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
  event.preventDefault();
  tabs[(index + (event.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length].focus();
}));

setAuthenticated(sessionStorage.getItem('imersao-demo') === '1');
