// Parse an `strace -f -e trace=connect,sendto,sendmsg` log from check-launch-offline.
// Any non-loopback IPv4/IPv6 connect or send, any traffic to port 53, and nscd/systemd-resolved
// Unix sockets fail the check (DNS and short-lived sockets the ss poll can miss).

export function parseStraceLog(st) {
  const loop = (a) => /^127\./.test(a) || a === '::1' || /^::ffff:127\./.test(a);
  const out = new Map();
  let attempts = 0;
  for (const line of st.split('\n')) {
    const m = /^(\d+)\s+(connect|sendto|sendmsg)\(/.exec(line); if (!m) continue;
    const v4 = /AF_INET, sin_port=htons\((\d+)\), sin_addr=inet_addr\("([^"]+)"\)/.exec(line);
    const v6 = /AF_INET6, sin6_port=htons\((\d+)\).*?inet_pton\(AF_INET6, "([^"]+)"/.exec(line);
    const unix = /AF_UNIX, sun_path=@?"([^"]*)"/.exec(line);
    if (v4 || v6) {
      attempts++;
      const [, port, ip] = v4 ?? v6;
      if (!loop(ip) || port === '53') out.set(`${m[2]} ${v6 ? `[${ip}]` : ip}:${port}${port === '53' ? ' (DNS)' : ''}`, m[1]);
    } else if (unix && /nscd|systemd\/resolve/.test(unix[1])) out.set(`${m[2]} unix:${unix[1]} (DNS)`, m[1]);
  }
  return { attempts, problems: [...out].map(([d, pid]) => `syscall: ${d} (pid ${pid})`) };
}
