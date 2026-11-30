// Parse an `strace -f -e trace=connect,sendto,sendmsg,sendmmsg` log from check-launch-offline.
// Any non-loopback IPv4/IPv6 connect or send, any traffic to port 53, and nscd/systemd-resolved
// Unix sockets fail the check (DNS and short-lived sockets the ss poll can miss).

export function parseStraceLog(st) {
  const loop = (a) => /^127\./.test(a) || a === '::1' || /^::ffff:127\./.test(a);
  const out = new Map();
  let attempts = 0;
  const destRe = /AF_INET, sin_port=htons\((\d+)\), sin_addr=inet_addr\("([^"]+)"\)|AF_INET6, sin6_port=htons\((\d+)\).*?inet_pton\(AF_INET6, "([^"]+)"/g;
  const unixRe = /AF_UNIX, sun_path=@?"([^"]*)"/g;
  for (const line of st.split('\n')) {
    const m = /^(\d+)\s+(connect|sendto|sendmsg|sendmmsg)\(/.exec(line); if (!m) continue;
    let foundIp = false;
    for (const x of line.matchAll(destRe)) {
      foundIp = true;
      attempts++;
      const port = x[1] ?? x[3], ip = x[2] ?? x[4], v6 = x[3] != null;
      if (!loop(ip) || port === '53') out.set(`${m[2]} ${v6 ? `[${ip}]` : ip}:${port}${port === '53' ? ' (DNS)' : ''}`, m[1]);
    }
    if (!foundIp) {
      for (const u of line.matchAll(unixRe)) {
        if (/nscd|systemd\/resolve/.test(u[1])) out.set(`${m[2]} unix:${u[1]} (DNS)`, m[1]);
      }
    }
  }
  return { attempts, problems: [...out].map(([d, pid]) => `syscall: ${d} (pid ${pid})`) };
}
