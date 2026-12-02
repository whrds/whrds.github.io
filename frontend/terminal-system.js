// Fixed identities and system fields describe the simulated shell in the blog.
const guest = 'guest';
const guestId = '1000';
const host = 'whrds';
const usages = {
  id: 'id [-u|-g|-G] [-n] [guest]',
  groups: 'groups [guest]',
  hostname: 'hostname [-s]',
  uname: 'uname [-asnrvmo]',
  who: 'who [-q|-m]',
};
const systemFields = {
  s: 'Linux',
  n: host,
  r: '1.0.0-blog',
  v: '#1 virtual',
  m: 'virtual',
  o: 'Blog/Linux',
};

export const systemCommands = Object.keys(usages);

export function terminalSystem(command, args, lang) {
  if (!Object.hasOwn(usages, command)) return null;
  const ko = lang === 'ko';
  const usage = (ko ? '사용법  ' : 'Usage  ') + usages[command];
  const invalid = { error: usage };
  if (args.length === 1 && args[0] === '--help') return { text: usage };

  function unknownUser(name) {
    return { error: (ko ? '사용자를 찾을 수 없습니다: ' : 'No such user: ') + name };
  }

  switch (command) {
    case 'id': {
      const usernames = args.filter(arg => !arg.startsWith('-'));
      const options = args.filter(arg => arg.startsWith('-'));
      if (usernames.length > 1 || options.some(arg => !/^-[ugGn]+$/u.test(arg))) return invalid;
      if (usernames.length && usernames[0] !== guest) return unknownUser(usernames[0]);
      const flags = new Set(options.map(arg => arg.slice(1)).join(''));
      if (flags.size === 0) return { text: 'uid=1000(guest) gid=1000(guest) groups=1000(guest)' };
      if (['u', 'g', 'G'].filter(flag => flags.has(flag)).length !== 1) return invalid;
      return { text: flags.has('n') ? guest : guestId };
    }
    case 'groups':
      if (args.length === 0) return { text: guest };
      if (args.length !== 1 || args[0].startsWith('-')) return invalid;
      return args[0] === guest ? { text: 'guest : guest' } : unknownUser(args[0]);
    case 'hostname':
      return args.length === 0 || (args.length === 1 && args[0] === '-s') ? { text: host } : invalid;
    case 'uname': {
      if (!args.length) return { text: systemFields.s };
      if (args.some(arg => !/^-[asnrvmo]+$/u.test(arg))) return invalid;
      const flags = new Set(args.map(arg => arg.slice(1)).join(''));
      const fields = Object.entries(systemFields).filter(([flag]) => flags.has('a') || flags.has(flag));
      return { text: fields.map(([, value]) => value).join(' ') };
    }
    case 'who':
      if (args.length === 0 || (args.length === 1 && args[0] === '-m')) return { text: 'guest    tty-blog    (whrds)' };
      if (args.length === 1 && args[0] === '-q') return { text: 'guest\n# users=1' };
      return invalid;
  }
}
