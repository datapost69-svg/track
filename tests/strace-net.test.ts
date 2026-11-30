// strace-net: the launch-offline check fails on DNS, UDP, short-lived connects and resolver sockets.
import { describe, it, expect } from 'vitest';
// @ts-ignore plain .mjs script
import { parseStraceLog } from '../scripts/strace-net.mjs';

const line = (pid: number, call: string, body: string) => `${pid}  ${call}(${body}) = 0`;
const inet = (port: number, ip: string) => `{sa_family=AF_INET, sin_port=htons(${port}), sin_addr=inet_addr("${ip}")}, 16`;
const inet6 = (port: number, ip: string) => `{sa_family=AF_INET6, sin6_port=htons(${port}), sin6_flowinfo=htonl(0), inet_pton(AF_INET6, "${ip}", &sin6_addr), sin6_scope_id=0}, 28`;

describe('parseStraceLog', () => {
  it('allows loopback TCP that is not port 53, and counts those IP syscalls', () => {
    const ok = [
      line(10, 'connect', `5, ${inet(9222, '127.0.0.1')}`),
      line(11, 'connect', `5, ${inet6(8080, '::1')}`),
      line(12, 'sendto', `5, "x", 1, 0, ${inet(9, '127.0.0.1')}`),
      '13  connect(5, {sa_family=AF_INET6, sin6_port=htons(80), sin6_flowinfo=htonl(0), inet_pton(AF_INET6, "::ffff:127.0.0.1", &sin6_addr), sin6_scope_id=0}, 28) = 0',
    ].join('\n');
    const r = parseStraceLog(ok);
    expect(r.attempts).toBe(4);
    expect(r.problems).toEqual([]);
  });

  it('flags a DNS lookup on loopback port 53', () => {
    const r = parseStraceLog(line(44, 'connect', `3, ${inet(53, '127.0.0.53')}`));
    expect(r.attempts).toBe(1);
    expect(r.problems).toEqual(['syscall: connect 127.0.0.53:53 (DNS) (pid 44)']);
  });

  it('flags a UDP send to 8.8.8.8:53', () => {
    const r = parseStraceLog(line(7, 'sendto', `3, "q", 20, 0, ${inet(53, '8.8.8.8')}`));
    expect(r.attempts).toBe(1);
    expect(r.problems).toEqual(['syscall: sendto 8.8.8.8:53 (DNS) (pid 7)']);
  });

  it('flags a short-lived non-loopback connect (the ss poll would miss it)', () => {
    const r = parseStraceLog('81  connect(4, {sa_family=AF_INET, sin_port=htons(443), sin_addr=inet_addr("1.2.3.4")}, 16) = -1 EINPROGRESS (Operation now in progress)');
    expect(r.attempts).toBe(1);
    expect(r.problems).toEqual(['syscall: connect 1.2.3.4:443 (pid 81)']);
  });

  it('flags nscd and systemd-resolved Unix sockets, and leaves other Unix sockets alone', () => {
    const st = [
      '3  connect(5, {sa_family=AF_UNIX, sun_path=@"/org/freedesktop/nscd"}, 24) = 0',
      '3  connect(6, {sa_family=AF_UNIX, sun_path="/run/systemd/resolve/io.systemd.Resolve"}, 42) = 0',
      '3  connect(7, {sa_family=AF_UNIX, sun_path="/tmp/phase-tracker.sock"}, 26) = 0',
    ].join('\n');
    const r = parseStraceLog(st);
    expect(r.attempts).toBe(0);
    expect(r.problems).toEqual([
      'syscall: connect unix:/org/freedesktop/nscd (DNS) (pid 3)',
      'syscall: connect unix:/run/systemd/resolve/io.systemd.Resolve (DNS) (pid 3)',
    ]);
  });

  it('flags a non-loopback IPv6 connect', () => {
    const r = parseStraceLog(line(2, 'connect', `4, ${inet6(443, '2001:db8::1')}`));
    expect(r.attempts).toBe(1);
    expect(r.problems).toEqual(['syscall: connect [2001:db8::1]:443 (pid 2)']);
  });

  it('flags a sendmmsg to a non-loopback address (batched UDP, distinct from sendmsg)', () => {
    const r = parseStraceLog('9  sendmmsg(3, [{msg_name={sa_family=AF_INET, sin_port=htons(53), sin_addr=inet_addr("8.8.8.8")}, msg_namelen=16, msg_iov=[{iov_base="q", iov_len=20}], msg_iovlen=1, msg_controllen=0, msg_flags=0}], 1, 0) = 1');
    expect(r.attempts).toBe(1);
    expect(r.problems).toEqual(['syscall: sendmmsg 8.8.8.8:53 (DNS) (pid 9)']);
  });

  it('flags a non-loopback destination later in the same sendmmsg (or sendmsg) as a loopback one', () => {
    const r = parseStraceLog('4  sendmmsg(3, [{msg_name={sa_family=AF_INET, sin_port=htons(9), sin_addr=inet_addr("127.0.0.1")}, msg_namelen=16}, {msg_name={sa_family=AF_INET, sin_port=htons(53), sin_addr=inet_addr("8.8.8.8")}, msg_namelen=16}], 2, 0) = 2');
    expect(r.attempts).toBe(2);
    expect(r.problems).toEqual(['syscall: sendmmsg 8.8.8.8:53 (DNS) (pid 4)']);
    const s = parseStraceLog('5  sendmsg(3, {msg_name={sa_family=AF_INET, sin_port=htons(9), sin_addr=inet_addr("127.0.0.1")}, msg_name={sa_family=AF_INET, sin_port=htons(443), sin_addr=inet_addr("1.2.3.4")}}, 0) = 0');
    expect(s.attempts).toBe(2);
    expect(s.problems).toEqual(['syscall: sendmsg 1.2.3.4:443 (pid 5)']);
  });
});
