const fortunes = [
  ['오늘의 귀인은 QA 동료다. 모두가 이름을 입력한 칸에 고양이 이모지를 넣어 볼 사람이다.', 'Your lucky encounter is with QA. Everyone else entered a name; they’re about to try a cat emoji.'],
  ['오늘의 행운 아이템은 빈 파일이다. 샘플 데이터 500줄이 못 찾은 버그를 0줄로 찾겠다.', 'Your lucky charm is an empty file. Zero lines will find the bug that five hundred lines of sample data missed.'],
  ['오후에는 간헐적 실패가 시간을 지켜 나타나겠다. 옆 탭에 열린 예약 작업이 시계를 보고 있다.', 'An intermittent failure will be suspiciously punctual this afternoon. A scheduled job in the next tab is watching the clock.'],
  ['오늘은 첫 시도에 빌드가 통과하겠다. 행운을 의심하는 마음에 저장 버튼부터 확인하게 될 것이다.', 'Your build will pass on the first try. Suspicious of your good fortune, you’ll check whether you saved the file.'],
  ['잃어버린 나사를 찾을 운이다. 새 나사 봉지를 뜯는 바로 그 순간, 의자 바퀴 옆을 보자.', 'That missing screw will turn up today. Look beside the chair caster the instant you open a fresh packet.'],
  ['오늘은 오류 메시지의 마지막 줄까지 읽어 보자. 범인이 자기 이름을 남겨 놨다.', 'Read the last line of the error today. The culprit signed their name.'],
  ['오리 인형에게 버그를 설명하다 답을 찾겠다. 오늘 코드 리뷰어는 목욕 중이다.', 'You’ll solve a bug while explaining it to a rubber duck. Your reviewer is currently in the bath.'],
  ['중단점을 한 줄 위로 옮기면 사라진 값의 마지막 목격자가 나타난다.', 'Move the breakpoint up one line. You may catch the last person to see that value alive.'],
  ['“아무것도 안 바꿨는데”라는 말이 나오면 어제의 잠금 파일부터 펼쳐 보자.', 'When you hear “nothing changed,” open yesterday’s lockfile.'],
  ['오늘의 행운 숫자는 0이다. 반복문의 첫 칸이 반갑게 손을 흔든다.', 'Your lucky number is zero. The first item in the loop waves hello.'],
  ['로그에 단위를 붙이는 날이다. 500이 넉넉한지 급한지 드디어 알게 된다.', 'Put units in the log today. You’ll finally know whether 500 gives you time for coffee.'],
  ['오늘 가장 빠른 최적화는 초시계를 켜는 일이다. 느린 척하던 함수가 누명을 벗는다.', 'Start the stopwatch. A function with a reputation for being slow is about to clear its name.'],
  ['테스트 이름을 소리 내 읽다가 버그를 잡겠다. 발음보다 기대값이 이상하다.', 'Read the test name aloud. The expectation sounds even stranger than the pronunciation.'],
  ['회의가 길어질 운이다. 예시 입력 하나를 칠판에 쓰면 다 같이 같은 문제를 보게 된다.', 'A meeting threatens to run long. Put one sample input on the board and watch everyone solve the same problem.'],
  ['오늘의 좋은 리뷰는 물음표로 끝난다. 동료가 그 줄의 사연을 알고 있다.', 'Your best review comment today ends in a question mark. A teammate knows the story behind that line.'],
  ['고치기 전에 동료에게 보여 주자. 두 사람이 볼 때만 얌전해지는 버그도 있다.', 'Show the bug to a teammate before fixing it. Some bugs behave beautifully in company.'],
  ['첫 커밋을 한 사람이 오늘의 단서를 쥐고 있다. 기록을 보니 그 사람은 나였다.', 'The author of the first commit holds the clue. Git has an awkward revelation about who that was.'],
  ['새 팀원이 README로 첫 실행에 성공하면 저자에게 커피를 사 주자. 저자가 나라면 두 잔이다.', 'If a new teammate gets the project running from the README, buy the author coffee. If that’s you, make it two.'],
  ['오늘의 배포 운세는 초록색이다. 상태 표시등 옆의 글씨도 읽어 보자.', 'Your deployment horoscope is green. Read the words beside the little light, too.'],
  ['릴리스 노트에 드디어 사람이 한 일을 사람이 쓰는 말로 적을 날이다.', 'Today your release notes will describe something a human did in words another human would use.'],
  ['스테이징 탭에 별명을 붙여 주자. 닮은꼴 탭 둘 사이에서 마우스가 안심한다.', 'Give your staging tab a nickname. Your mouse will appreciate knowing the twins apart.'],
  ['백업을 꺼내 보는 날이다. 압축을 풀자 과거의 내가 오늘의 나에게 선물을 보냈다.', 'Open a backup today. Past you put together a rather thoughtful care package.'],
  ['새 단축키 하나가 손에 붙겠다. 절약한 삼 초는 뿌듯해하는 데 써도 된다.', 'One new shortcut will stick today. Spend the three seconds you save feeling smug about it.'],
  ['탭 자동완성이 오늘도 긴 파일 이름을 기억한다. 우리 둘 중 하나라도 기억해서 다행이다.', 'Tab completion remembers the long filename. A relief that one of you does.'],
  ['오늘의 동료는 diff다. 화면 가득한 빨강과 초록이 공백 하나의 사연을 들려준다.', 'Today’s teammate is the diff. A wall of red and green has a story to tell about one little space.'],
  ['폰트 크기를 한 칸 올리면 l과 1이 각자 자기소개를 한다.', 'Bump the font size up a notch. The lowercase l and the number 1 would like to introduce themselves.'],
  ['폴더에서 final_final을 발견하겠다. 날짜를 적어 둔 사람이 오늘의 영웅이다.', 'You’ll find a file called final_final. Whoever wrote down the date is today’s hero.'],
  ['자리에서 일어나 물을 마시다 함수 이름이 떠오르겠다. 컵을 내려놓고 메모하자.', 'The right function name will come to you at the water cooler. Put the cup down before taking notes.'],
  ['오늘의 빌드는 어깨를 펴기에 꼭 알맞은 길이다. 빌드가 빨라졌다면 한 번 더 펴자.', 'Today’s build is just long enough for a shoulder stretch. If it finishes early, stretch anyway.'],
  ['산책에서 돌아오면 막혔던 줄이 보인다. 키보드도 잠깐 혼자 있고 싶었나 보다.', 'That stubborn line will make sense after a walk. Perhaps the keyboard wanted a little time alone.'],
  ['점심 뒤에는 빈칸을 하나 남겨 두자. 좋은 아이디어는 캘린더 초대 없이 온다.', 'Leave a little space after lunch. Good ideas rarely send calendar invites.'],
  ['오늘의 실험 변수는 하나다. 나머지는 얌전히 제자리에 앉혀 두자.', 'One variable gets to go on an adventure today. The others can keep their seats.'],
  ['실험 사진에 자를 같이 찍으면 다음 달의 내가 화면에 자를 대는 일을 면한다.', 'Put a ruler in the experiment photo and spare next month’s you the indignity of measuring a monitor.'],
  ['그래프의 튀는 점 하나가 재미있는 이야기를 숨겼다. 처리하기 전에 원본에 동그라미를 치자.', 'An odd point on the chart has a story. Circle it in the raw data before tidying up.'],
  ['노트에 “왜?”를 하나 남기자. 다음 실험의 제목이 벌써 생겼다.', 'Leave one “why?” in the notebook. Your next experiment already has a title.'],
  ['실험이 예상대로 실패하는 날이다. 예상을 먼저 써 둬서 기분 좋게 틀릴 수 있다.', 'Your experiment will fail exactly as predicted. Writing the prediction first gives you the rare pleasure of being correctly wrong.'],
  ['커밋 메시지의 “이것”에 이름을 붙여 보자. 반년 뒤 검색창이 고마워한다.', 'Give “this” a name in your commit message. Six months from now, the search box will thank you.'],
  ['주석에 이유 한 줄을 남기면 시간 여행이 가능하다. 미래의 동료가 과거의 결정을 이해한다.', 'Write down why and invent a little time travel. A future teammate gets to understand a past decision.'],
  ['오늘은 케이블 양끝에 이름표를 붙일 날이다. 책상 밑에서 하는 추리극이 한 편 줄어든다.', 'Label both ends of a cable today. That’s one fewer detective story to solve under the desk.'],
  ['완벽한 변수 이름이 샤워 중에 떠오르겠다. 키보드는 욕실 밖에서 기다릴 수 있다.', 'The perfect variable name will arrive in the shower. The keyboard can wait outside.']
];

const fortuneStorageKey = `whrds.fortune.v2.${fortunes.length}`;
let memoryDeck;
let storageAvailable = true;

function readDeck() {
  if (storageAvailable) {
    try {
      const raw = globalThis.sessionStorage.getItem(fortuneStorageKey);
      const saved = raw && raw.length <= 2048 ? JSON.parse(raw) : null;
      const validIndex = n => Number.isInteger(n) && n >= 0 && n < fortunes.length;
      if (saved && validIndex(saved.last) && Array.isArray(saved.remaining)
          && saved.remaining.length < fortunes.length && saved.remaining.every(validIndex)
          && !saved.remaining.includes(saved.last)
          && new Set(saved.remaining).size === saved.remaining.length) return saved;
    } catch {
      // A blocked store or malformed value can both fall back to the current page's deck.
    }
  }
  return memoryDeck ?? { last: null, remaining: [] };
}

function nextFortune(ko) {
  const deck = readDeck();
  if (!deck.remaining.length) {
    const shuffled = fortunes.map((_, i) => i);
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    const end = shuffled.length - 1;
    if (end > 0 && shuffled[end] === deck.last) {
      const j = Math.floor(Math.random() * end);
      [shuffled[end], shuffled[j]] = [shuffled[j], shuffled[end]];
    }
    deck.remaining = shuffled;
  }
  deck.last = deck.remaining.pop();
  memoryDeck = deck;
  if (storageAvailable) {
    try {
      globalThis.sessionStorage.setItem(fortuneStorageKey, JSON.stringify(deck));
    } catch {
      storageAvailable = false;
    }
  }
  return fortunes[deck.last][ko ? 0 : 1];
}

function pick(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function countFolders(entries) {
  const counts = new Map();
  for (const { dir } of entries) counts.set(dir, (counts.get(dir) || 0) + 1);
  return counts;
}

export function terminalExtra(command, args, { lang, entries }) {
  const ko = lang === 'ko';
  switch (command) {
    case 'echo':
      return { text: args.join(' ') };
    case 'whoami':
      return { text: 'guest' };
    case 'date':
      return {
        text: new Intl.DateTimeFormat(ko ? 'ko-KR' : 'en-US', {
          dateStyle: 'full', timeStyle: 'long'
        }).format(new Date())
      };
    case 'fortune':
      return { text: nextFortune(ko) };
    case 'neofetch': {
      const folders = countFolders(entries).size;
      const lines = [
        '    .--.     guest@whrds',
        '   |o_o |    WHRDS.LOG',
        '   |:_/ |    ' + (ko ? `글       ${entries.length}편` : `Posts     ${entries.length}`),
        '  //   \\ \\   ' + (ko ? `폴더     ${folders}개` : `Folders   ${folders}`),
        ' (|     | )  ' + (ko ? '언어     한국어' : 'Language  English'),
        " /'\\_   _/`\\",
        ' \\___)=(___/'
      ];
      return { text: lines.join('\n') };
    }
    case 'random': {
      if (!entries.length) return { text: ko ? '아직 글이 없습니다.' : 'No posts yet.' };
      const entry = pick(entries);
      const path = `~/${entry.dir}/${entry.slug}.md`;
      return {
        text: `${entry.title}\n${path}`,
        actions: [{ label: ko ? '이 글 읽기' : 'Read this post', command: `cat ${path}` }]
      };
    }
    case 'tree': {
      if (args.length && (args.length !== 1 || !['~', '~/', '/home/guest', '/home/guest/'].includes(args[0]))) {
        return { text: ko ? '사용법: tree ~  (홈의 폴더 한 단계)' : 'Usage: tree ~  (one level from home)' };
      }
      const folders = [...countFolders(entries)].sort(([a], [b]) => a.localeCompare(b, 'en'));
      const lines = ['/home/guest'];
      for (const [i, [dir, count]] of folders.entries()) {
        const branch = i === folders.length - 1 ? '└── ' : '├── ';
        const label = ko ? `글 ${count}편` : `${count} ${count === 1 ? 'post' : 'posts'}`;
        lines.push(`${branch}${dir}/  (${label})`);
      }
      return { text: lines.join('\n') };
    }
    default:
      return null;
  }
}
