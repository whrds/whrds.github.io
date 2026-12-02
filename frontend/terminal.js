import { terminalExtra } from './terminal-extras.js';
import { systemCommands, terminalSystem } from './terminal-system.js';
import { terminalZombie } from './terminal-zombie.js';

const homePath = '/home/guest';
const maxCommandLength = 1024;
const maxTurns = 100;
const maxOutputElements = 3000;
const maxOutputCharacters = 500_000;
const commands = [
  'help', 'ls', 'dir', 'pwd', 'cd', 'cat', 'open', 'gui', 'clear', 'history',
  'neofetch', 'fortune', 'random', 'tree', 'date', 'whoami', 'echo', 'zombie',
  ...systemCommands,
];

function element(tag, className, content) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (content !== undefined) node.textContent = content;
  return node;
}

function commandButton(label, command) {
  const button = element('button', 'terminal-entry', label);
  button.type = 'button';
  button.dataset.terminalCommand = command;
  return button;
}

function readIndex(script, lang) {
  const records = JSON.parse(script.textContent);
  if (!Array.isArray(records)) throw new Error('Invalid terminal index');
  const segment = value => typeof value === 'string' && value.length > 0
    && !/[\\/\s\u0000-\u001f]/u.test(value) && !['.', '..', '~'].includes(value);
  return records.filter(entry => {
    if (!entry || !segment(entry.dir) || !segment(entry.slug)
        || typeof entry.title !== 'string' || typeof entry.url !== 'string') return false;
    // Only a single literal post name may appear between the fixed route segments.
    return !/[%?#]/u.test(entry.slug) && entry.url === '/' + lang + '/posts/' + entry.slug + '/';
  });
}

async function readPostHtml(url, signal) {
  const byteLimit = 1024 * 1024;
  const response = await fetch(url, {
    signal, mode: 'same-origin', credentials: 'omit', redirect: 'error', referrerPolicy: 'no-referrer'
  });
  if (!response.ok || response.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'text/html'
      || Number(response.headers.get('content-length')) > byteLimit || !response.body) {
    throw new Error('Invalid post response');
  }
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let bytes = 0;
  let html = '';
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) return html + decoder.decode();
      bytes += value.byteLength;
      if (bytes > byteLimit) throw new Error('Post too large');
      html += decoder.decode(value, { stream: true });
    }
  } finally {
    reader.releaseLock();
  }
}

// Layout-independent plain text from the generated article. Keep code whitespace intact.
function articleText(prose, ko) {
  const ordinals = new WeakMap();
  let visited = 0;
  function render(node, depth) {
    if (++visited > 30_000 || depth > 80) throw new Error('Post structure too large');
    if (node.nodeType === Node.TEXT_NODE) return node.data.replace(/\s+/gu, ' ');
    if (node.nodeType !== Node.ELEMENT_NODE) return '';
    const tag = node.localName;
    if (['script', 'style', 'noscript', 'template', 'button', 'svg'].includes(tag) || node.hidden) return '';
    if (tag === 'pre') return '\n\n' + node.textContent.replace(/\n$/u, '') + '\n\n';
    if (tag === 'br') return '\n';
    if (tag === 'img') {
      const alt = node.getAttribute('alt')?.trim();
      if (!alt || node.closest('figure')?.querySelector('figcaption')) return '';
      return '\n[' + (ko ? '이미지' : 'Image') + '] ' + alt + '\n';
    }
    const contents = Array.from(node.childNodes, child => render(child, depth + 1)).join('');
    if (tag === 'li') {
      const list = node.parentElement;
      let prefix = '• ';
      if (list?.localName === 'ol') {
        const number = ordinals.get(list) ?? list.start;
        prefix = number + '. ';
        ordinals.set(list, number + 1);
      }
      return '\n' + prefix + contents.trim() + '\n';
    }
    if (tag === 'td' || tag === 'th') return contents.trim() + '\t';
    if (tag === 'tr') return '\n' + contents.trimEnd() + '\n';
    if (tag === 'hr') return '\n────\n';
    if (/^(p|div|section|h[1-6]|blockquote|ul|ol|table|figure|figcaption|details|summary)$/u.test(tag)) {
      return '\n\n' + contents.trim() + '\n\n';
    }
    return contents;
  }
  return Array.from(prose.childNodes, node => render(node, 0).trim()).filter(Boolean).join('\n\n');
}

function setupTerminal(root) {
  const form = root.querySelector('[data-terminal-form]');
  const input = root.querySelector('[data-terminal-input]');
  const completeButton = root.querySelector('[data-terminal-complete]');
  const suggestions = root.querySelector('[data-terminal-suggestions]');
  const pathLabel = root.querySelector('[data-terminal-path]');
  const log = root.querySelector('[data-terminal-log]');
  const viewport = root.querySelector('[data-terminal-viewport]');
  const status = root.querySelector('[data-terminal-status]');
  const index = root.querySelector('[data-terminal-index]');
  if (!form || !input || !pathLabel || !log || !viewport || !index) return;
  const ko = document.documentElement.lang.startsWith('ko');
  const lang = ko ? 'ko' : 'en';
  const say = message => { if (status) status.textContent = message; };
  let entries;
  try { entries = readIndex(index, lang); }
  catch {
    log.append(element('p', 'terminal-error', ko ? '글 목록을 불러오지 못했습니다.' : 'Could not load the post index.'));
    return;
  }

  const dirs = new Map();
  for (const entry of entries) {
    if (!dirs.has(entry.dir)) dirs.set(entry.dir, new Map());
    dirs.get(entry.dir).set(entry.slug + '.md', entry);
  }
  let cwd = '';
  let pending = null;
  const history = [];
  const outputTurns = [];
  const recentReads = [];
  let historyIndex = 0;
  let draft = '';
  let composing = false;
  const pwd = () => cwd ? homePath + '/' + cwd : homePath;
  const prompt = () => cwd ? '~/' + cwd : '~';
  const print = (text, className = 'terminal-line') => log.append(element('p', className, text));
  const focusInput = () => input.focus({ preventScroll: true });

  function measureAndTrim(turn) {
    turn.elements = 0;
    turn.characters = 0;
    for (const node of turn.nodes) {
      turn.elements += 1 + node.getElementsByTagName('*').length;
      turn.characters += node.textContent.length;
    }
    let elements = 0;
    let characters = 0;
    for (let i = outputTurns.length - 1; i >= 0; i--) {
      elements += outputTurns[i].elements;
      characters += outputTurns[i].characters;
      const count = outputTurns.length - i;
      // Keep the current reply intact, including the article the reader just opened.
      if (count > 1 && (count > maxTurns || elements > maxOutputElements || characters > maxOutputCharacters)) {
        for (const expired of outputTurns.splice(0, i + 1)) {
          for (const node of expired.nodes) node.remove();
        }
        break;
      }
    }
  }

  // Short replies settle at the bottom. For a long reply, keep its start in view.
  function showOutput(node) {
    if (viewport.scrollHeight > viewport.clientHeight) {
      viewport.scrollTop += node.getBoundingClientRect().top - viewport.getBoundingClientRect().top;
    }
  }

  function resolve(path) {
    let value = path;
    let parts = cwd ? [cwd] : [];
    if (value === '~' || value.startsWith('~/')) value = value.slice(1) || '/';
    if (value === homePath || value.startsWith(homePath + '/')) value = value.slice(homePath.length) || '/';
    if (value.startsWith('/')) parts = [];
    for (const part of value.split('/')) {
      if (!part || part === '.') continue;
      if (part === '..') parts.pop();
      else parts.push(part);
    }
    return parts;
  }

  function list(parts) {
    const directory = parts.join('/');
    function postButton(file, name) {
      const button = commandButton('', 'cat ~/' + file.dir + '/' + name);
      button.append(element('span', 'terminal-file-title', file.title), element('code', 'terminal-file-name', name));
      return button;
    }
    if (parts.length && !dirs.has(directory)) {
      const file = parts.length === 2 && dirs.get(parts[0])?.get(parts[1]);
      if (file) {
        const group = element('div', 'terminal-list terminal-files');
        group.append(postButton(file, parts[1]));
        log.append(group);
        return;
      }
      throw new Error(ko ? '해당 경로를 찾을 수 없습니다.' : 'Path not found.');
    }
    const group = element('div', directory ? 'terminal-list terminal-files' : 'terminal-list terminal-directories');
    const names = Array.from(directory ? dirs.get(directory).keys() : dirs.keys()).sort();
    for (const name of names) {
      const button = directory
        ? postButton(dirs.get(directory).get(name), name)
        : commandButton(name + '/', 'cd ~/' + name);
      group.append(button);
    }
    log.append(group);
    say(ko ? names.length + '개 항목' : names.length + ' entries');
  }

  function cancelRead() {
    if (!pending) return;
    pending.controller.abort();
    pending.loading.remove();
    pending = null;
  }

  async function readArticle(file) {
    const section = element('section', 'terminal-article');
    const heading = element('h3', 'terminal-article-title', file.title);
    const link = element('a', 'terminal-gui-link', ko ? '글 페이지에서 읽기 ↗' : 'Read on article page ↗');
    link.href = file.url;
    const back = element('a', 'terminal-gui-link', ko ? '명령 입력으로 ↓' : 'Back to prompt ↓');
    back.href = '#terminal-input';
    const loading = element('p', 'terminal-line', ko ? '글을 읽는 중…' : 'Reading article…');
    section.append(heading, link, back, loading);
    log.append(section);
    say(loading.textContent);
    const request = { controller: new AbortController(), loading };
    pending = request;
    const timeout = setTimeout(() => request.controller.abort(), 15000);
    try {
      const html = await readPostHtml(file.url, request.controller.signal);
      if (pending !== request) return;
      // Template contents are inert. Only the resulting text is added to the live page.
      const template = document.createElement('template');
      template.innerHTML = html;
      const prose = template.content.querySelector('.prose');
      if (!prose) throw new Error();
      const text = articleText(prose, ko);
      if (!text || text.length > maxOutputCharacters) throw new Error();
      const bounds = section.getBoundingClientRect();
      const view = viewport.getBoundingClientRect();
      const nearArticle = bounds.bottom > view.top && bounds.top < view.bottom;
      loading.replaceWith(element('pre', 'terminal-body terminal-result', text));
      if (nearArticle) showOutput(section);
      say(ko ? file.title + ' 본문을 표시했습니다.' : 'Loaded ' + file.title);
    } catch {
      request.controller.abort();
      if (pending !== request) return;
      loading.className = 'terminal-error';
      loading.textContent = ko ? '본문을 가져오지 못했습니다. 위의 글 링크를 이용하세요.'
        : 'Could not load the text. Use the article link above.';
      say(loading.textContent);
    } finally {
      clearTimeout(timeout);
      if (pending === request) pending = null;
    }
  }

  function help() {
    const rows = [
      [ko ? 'ls, dir [경로]' : 'ls, dir [path]', '폴더와 글 목록 보기', 'List folders and posts'],
      [ko ? 'cd <폴더>' : 'cd <folder>', '폴더 이동 (.. 상위 폴더, ~ 홈)', 'Change folder (.. parent, ~ home)'],
      ['pwd', '현재 폴더 경로 보기', 'Show the current path'],
      [ko ? 'cat <파일.md>' : 'cat <file.md>', '터미널에서 글 읽기', 'Read a post in the terminal'],
      [ko ? 'open <파일.md>' : 'open <file.md>', '글 페이지 열기', 'Open the article page'],
      ['gui', '블로그 화면으로 버튼 선택', 'Focus the button that opens the blog'],
      ['history', '이전에 실행한 명령 보기', 'Show command history'],
      ['clear', '터미널 출력 지우기', 'Clear terminal output'],
      ['help', '명령 목록 보기', 'Show this command list'],
      ['random', '글 한 편 무작위로 고르기', 'Pick a random post'],
      ['tree', '폴더별 글 수 보기', 'Count posts in each folder'],
      ['neofetch', '펭귄 그림과 블로그 정보 보기', 'Show the penguin and blog statistics'],
      ['zombie', '좀비 픽셀 아트 보기', 'Show zombie pixel art'],
      ['fortune', '개발자 운세 보기', 'Read a developer fortune'],
      ['whoami', '현재 사용자 이름 보기', 'Show your username'],
      ['id [-u|-g|-G] [-n]', 'guest의 사용자·그룹 ID 보기 (-n은 이름)', 'Show guest user or group IDs (-n for names)'],
      ['groups [guest]', 'guest가 속한 그룹 보기', 'List groups for guest'],
      ['hostname [-s]', '블로그 호스트 이름 보기', 'Show the blog hostname'],
      ['uname [-asnrvmo]', '가상 Linux 셸의 시스템 정보 보기', 'Show system information for the virtual Linux shell'],
      ['who [-q|-m]', '블로그 셸에 접속한 사용자 보기', 'List users in the blog shell'],
      ['date', '현재 날짜와 시간 보기', 'Show the local date and time'],
      [ko ? 'echo <문구>' : 'echo <text>', '입력한 문구 출력', 'Print the text you enter'],
      ['Tab / ⇥', '명령어나 경로 완성. 후보가 여럿이면 Tab으로 이동, Enter로 선택, Esc로 닫기', 'Complete a command or path. Tab through matches, Enter to select, Esc to dismiss'],
      ['↑ / ↓', '이전 또는 다음 명령 불러오기', 'Recall the previous or next command'],
      ['Page Up / Page Down', '출력 기록을 한 화면씩 스크롤', 'Scroll through the terminal output one screen at a time'],
    ];
    const list = element('dl', 'terminal-help');
    for (const [command, korean, english] of rows) {
      const row = element('div');
      row.append(element('dt', '', command), element('dd', '', ko ? korean : english));
      list.append(row);
    }
    log.append(list);
  }

  function execute(raw) {
    resetCompletion();
    if (typeof raw !== 'string' || raw.length > maxCommandLength) {
      const message = ko ? '명령이 너무 깁니다 (최대 1024).' : 'Command is too long (limit 1024).';
      say(message);
      input.setCustomValidity(message);
      input.reportValidity();
      input.setCustomValidity('');
      return;
    }
    const line = raw.trim();
    if (!line) return;
    cancelRead();
    history.push(line);
    if (history.length > maxTurns) history.shift();
    historyIndex = history.length;
    draft = '';
    const echo = element('p', 'terminal-line terminal-command');
    echo.append(element('span', 'terminal-command-path', 'guest@whrds:' + prompt() + ' $ '), document.createTextNode(line));
    log.append(echo);
    const [name, ...args] = line.split(/\s+/u);
    const command = name.toLowerCase();
    const arg = line.slice(name.length).trim().replace(/^(["'])(.*)\1$/u, '$2');
    const parts = resolve(arg);
    let articleRead;
    try {
      switch (command) {
        case 'clear':
          log.replaceChildren();
          outputTurns.length = 0;
          say(ko ? '출력을 지웠습니다.' : 'Output cleared.');
          break;
        case 'help': help(); break;
        case 'gui':
          print(ko ? '아래의 ‘블로그 화면으로’ 버튼을 누르세요.' : 'Select “Browse the blog” below.');
          root.querySelector('a[href="#gui"]')?.focus();
          break;
        case 'pwd': print(pwd()); break;
        case 'ls': case 'dir': list(parts); break;
        case 'cd': {
          const directory = arg ? parts.join('/') : '';
          if (directory && !dirs.has(directory)) throw new Error(ko ? '폴더를 찾을 수 없습니다.' : 'Folder not found.');
          cwd = directory;
          pathLabel.textContent = prompt();
          list(cwd ? [cwd] : []);
          break;
        }
        case 'cat': case 'open': {
          if (!arg) throw new Error(command + (ko ? ' <파일.md>' : ' <file.md>'));
          const file = parts.length === 2 && dirs.get(parts[0])?.get(parts[1]);
          if (!file) throw new Error(ko ? '파일을 찾을 수 없습니다. ls로 파일 이름을 확인하세요.'
            : 'File not found. Use ls to see file names.');
          if (command === 'open') location.assign(file.url);
          else {
            const now = performance.now();
            while (recentReads.length && now - recentReads[0] >= 10_000) recentReads.shift();
            if (recentReads.length >= 12) throw new Error(ko ? '잠시 후 다시 읽어 주세요.' : 'Please wait a moment before opening another post.');
            recentReads.push(now);
            articleRead = readArticle(file);
          }
          break;
        }
        case 'history':
          log.append(element('pre', 'terminal-result', history.map((item, i) => (i + 1) + '  ' + item).join('\n')));
          break;
        case 'zombie': log.append(terminalZombie(lang)); break;
        default: {
          const extra = terminalSystem(command, args, lang) ?? terminalExtra(command, args, { lang, entries, cwd: pwd() });
          if (extra?.error) throw new Error(extra.error);
          if (!extra) throw new Error(ko ? '알 수 없는 명령입니다. help로 명령 목록을 확인하세요.'
            : 'Unknown command. Type help to see the commands.');
          log.append(element('pre', 'terminal-result', extra.text));
          for (const action of extra.actions ?? []) log.append(commandButton(action.label, action.command));
        }
      }
    } catch (error) {
      print(error.message, 'terminal-line terminal-error');
      say(error.message);
    }
    if (echo.isConnected) {
      const turn = { nodes: [] };
      for (let node = echo; node; node = node.nextElementSibling) turn.nodes.push(node);
      outputTurns.push(turn);
      measureAndTrim(turn);
      articleRead?.then(() => {
        if (echo.isConnected) measureAndTrim(turn);
      });
      if (command !== 'gui') showOutput(echo);
    }
  }

  function resetCompletion() {
    if (suggestions) {
      suggestions.hidden = true;
      suggestions.replaceChildren();
    }
    completeButton?.setAttribute('aria-expanded', 'false');
  }

  function completionChoices(value) {
    const match = /^(\S+)\s+(.*)$/u.exec(value);
    if (!match) return { prefix: '', partial: value, names: commands, suffix: ' ' };
    const [, command, path] = match;
    if (!['ls', 'dir', 'cd', 'cat', 'open'].includes(command.toLowerCase())) return null;
    const end = path.lastIndexOf('/') + 1;
    const base = path.slice(0, end);
    const parts = resolve(base);
    const partial = path.slice(end);
    let names = [];
    if ((!base && partial === '~') || partial === '.' || partial === '..') names = [partial + '/'];
    else if (base === '/home/') names = ['guest/'];
    else if (!parts.length) {
      names = Array.from(dirs.keys(), name => name + '/');
      if (base === '/' && partial && 'home/'.startsWith(partial)) names.push('home/');
    } else if (parts.length === 1 && command.toLowerCase() !== 'cd') {
      names = Array.from(dirs.get(parts[0])?.keys() ?? []);
    }
    return { prefix: command + ' ' + base, partial, names, suffix: '' };
  }

  function complete(fromButton) {
    if (composing) return false;
    if (!fromButton && (!input.value || input.selectionStart !== input.value.length)) return false;
    const firstSuggestion = suggestions?.querySelector('button');
    if (firstSuggestion && !suggestions.hidden) {
      firstSuggestion.focus();
      return true;
    }
    resetCompletion();
    const choices = completionChoices(input.value.trimStart());
    const matches = choices?.names.filter(name => name.startsWith(choices.partial)).sort() ?? [];
    if (!matches.length) {
      if (fromButton) say(ko ? '완성할 후보가 없습니다.' : 'No completions.');
      return false;
    }
    const { prefix, suffix } = choices;
    if (matches.length === 1) {
      const value = prefix + matches[0] + suffix;
      if (input.value === value && !fromButton) return false;
      input.value = value;
      focusInput();
      input.setSelectionRange(value.length, value.length);
      say(value);
      return true;
    }
    // Sorted names share exactly the prefix of the first and last names.
    let shared = matches[0];
    while (!matches.at(-1).startsWith(shared)) shared = shared.slice(0, -1);
    input.value = prefix + shared;
    input.setSelectionRange(input.value.length, input.value.length);
    if (!suggestions) return shared.length > choices.partial.length;
    for (const name of matches) {
      const button = element('button', 'terminal-suggestion', name);
      button.type = 'button';
      button.dataset.terminalSuggestion = prefix + name + suffix;
      suggestions.append(button);
    }
    suggestions.hidden = false;
    completeButton?.setAttribute('aria-expanded', 'true');
    say(ko ? '후보 ' + matches.length + '개. Tab으로 이동하고 Enter로 선택하세요.'
      : matches.length + ' matches. Tab to browse and Enter to select.');
    if (fromButton) suggestions.firstElementChild.focus({ preventScroll: true });
    return true;
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    const value = input.value;
    input.value = '';
    execute(value);
  });
  root.addEventListener('click', event => {
    const target = event.target.closest?.('[data-terminal-command]');
    if (!target || !root.contains(target)) return;
    event.preventDefault();
    execute(target.dataset.terminalCommand);
  });
  completeButton?.addEventListener('click', event => {
    event.preventDefault();
    complete(true);
  });
  suggestions?.addEventListener('click', event => {
    const choice = event.target.closest?.('[data-terminal-suggestion]');
    if (!choice) return;
    event.preventDefault();
    input.value = choice.dataset.terminalSuggestion;
    resetCompletion();
    focusInput();
    input.setSelectionRange(input.value.length, input.value.length);
    say(input.value);
  });
  root.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || event.isComposing || composing || !suggestions || suggestions.hidden) return;
    event.preventDefault();
    resetCompletion();
    focusInput();
  });
  document.addEventListener('pointerdown', event => {
    if (event.target !== input && !completeButton?.contains(event.target) && !suggestions?.contains(event.target)) {
      resetCompletion();
    }
  });
  root.addEventListener('focusout', event => {
    const next = event.relatedTarget;
    if (next && next !== input && next !== completeButton && !suggestions?.contains(next)) resetCompletion();
  });
  input.addEventListener('compositionstart', () => { composing = true; resetCompletion(); });
  input.addEventListener('compositionend', () => { composing = false; });
  input.addEventListener('click', resetCompletion);
  input.addEventListener('input', resetCompletion);
  input.addEventListener('keydown', event => {
    if (event.isComposing || event.keyCode === 229 || composing || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.shiftKey) {
      if (event.key === 'Tab') resetCompletion();
      return;
    }
    if (event.key === 'Tab') {
      if (complete(false)) event.preventDefault();
      return;
    }
    if (!['ArrowUp', 'ArrowDown'].includes(event.key)) return;
    resetCompletion();
    if (!history.length) return;
    event.preventDefault();
    if (historyIndex === history.length) draft = input.value;
    historyIndex = Math.max(0, Math.min(history.length, historyIndex + (event.key === 'ArrowUp' ? -1 : 1)));
    input.value = history[historyIndex] ?? draft;
    input.setSelectionRange(input.value.length, input.value.length);
  });
  input.addEventListener('keydown', event => {
    if (event.defaultPrevented || event.isComposing || event.altKey || event.metaKey || event.ctrlKey) return;
    if (event.key !== 'PageUp' && event.key !== 'PageDown') return;
    const position = viewport.scrollTop;
    const step = Math.max(1, viewport.clientHeight - 28);
    viewport.scrollTop += event.key === 'PageUp' ? -step : step;
    if (Math.abs(viewport.scrollTop - position) > 0) event.preventDefault();
  });
  // Keep the current home view when using the language switch or skip link.
  function syncHomeLinks() {
    const graphical = Boolean(document.querySelector('#gui:target, #gui :target'));
    const fragment = graphical ? '#gui' : '#terminal';
    for (const link of document.querySelectorAll('.language-switch a[lang]')) {
      link.hash = fragment;
    }
    document.querySelector('.skip-link').hash = fragment;
    document.querySelector('.main-nav a').hash = graphical ? '#notes' : '#terminal';
  }
  syncHomeLinks();
  window.addEventListener('hashchange', syncHomeLinks);
  if (!location.hash && document.activeElement === document.body && matchMedia('(hover: hover) and (pointer: fine)').matches) focusInput();
}

document.querySelectorAll('[data-terminal]').forEach(setupTerminal);
