export function terminalHome(lang, entries) {
  const ko = lang === 'ko';
  const index = JSON.stringify(entries).replaceAll('<', '\\u003c');

  return `<section id="terminal" class="terminal-home" data-terminal tabindex="-1" aria-label="${ko ? '블로그 터미널' : 'Blog terminal'}">
    <div class="terminal-desktop">
      <div class="terminal-window">
        <div class="terminal-titlebar">
          <span class="terminal-window-title"><span class="terminal-icon" aria-hidden="true">›_</span> guest@whrds <span class="terminal-title-sep">/</span> bash</span>
          <span class="terminal-window-light" aria-hidden="true"></span>
        </div>
        <div class="terminal-screen">
          <div class="terminal-viewport" data-terminal-viewport tabindex="0" role="region" aria-label="${ko ? '터미널 출력 기록' : 'Terminal scrollback'}">
            <div class="terminal-welcome">
              <p class="terminal-wordmark"><span class="terminal-brand">whrds<span>.</span>log</span></p>
              <p class="terminal-description">${ko ? '보안 연구 기록' : 'Security research notes'} <span aria-hidden="true">/</span> <span>${ko ? `글 ${entries.length}개` : `${entries.length} posts`}</span></p>
            </div>
            <div data-terminal-log class="terminal-log"></div>
          </div>
          <form class="terminal-prompt" data-terminal-form autocomplete="off">
            <label class="terminal-user" for="terminal-input"><span class="terminal-host">guest@whrds:</span><span data-terminal-path>~</span><span class="terminal-dollar">$</span><span class="sr-only"> ${ko ? '명령어 입력' : 'Enter a command'}</span></label>
            <input id="terminal-input" data-terminal-input type="text" maxlength="1024" aria-label="${ko ? '터미널 명령어' : 'Terminal command'}" spellcheck="false" autocapitalize="none" autocomplete="off" autocorrect="off" enterkeyhint="go" placeholder="${ko ? '명령어 입력' : 'Enter a command'}">
            <button type="button" class="terminal-complete" data-terminal-complete aria-controls="terminal-suggestions" aria-label="${ko ? 'Tab 자동 완성' : 'Tab completion'}">Tab</button>
            <button type="submit" class="terminal-submit" aria-label="${ko ? '명령 실행' : 'Run command'}"><span aria-hidden="true">↵</span></button>
          </form>
          <div id="terminal-suggestions" class="terminal-suggestions" data-terminal-suggestions role="group" aria-label="${ko ? '자동 완성 후보' : 'Completion suggestions'}" hidden></div>
        </div>
        <div class="terminal-shortcuts" role="group" aria-label="${ko ? '명령 바로가기' : 'Command shortcuts'}">
          <button type="button" data-terminal-command="ls"><kbd>ls</kbd><span>${ko ? '폴더 보기' : 'List folders'}</span></button>
          <button type="button" data-terminal-command="help"><kbd>help</kbd><span>${ko ? '명령어 안내' : 'Commands'}</span></button>
          <button type="button" data-terminal-command="zombie"><kbd>zombie</kbd><span>${ko ? '마스코트' : 'mascot'}</span></button>
        </div>
      </div>
      <a class="terminal-gui-link terminal-scroll" href="#gui">${ko ? '블로그 화면으로' : 'Browse the blog'} <span aria-hidden="true">→</span></a>
      <noscript><p class="terminal-noscript">${ko ? '터미널 명령은 JavaScript를 켜면 사용할 수 있습니다.' : 'Enable JavaScript to enter terminal commands.'}</p></noscript>
    </div>
    <span class="sr-only" data-terminal-status role="status" aria-live="polite"></span>
    <script type="application/json" data-terminal-index>${index}</script>
  </section>`;
}
