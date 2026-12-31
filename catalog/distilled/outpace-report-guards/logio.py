#!/usr/bin/env python3
"""Shared pieces for the log readers in this folder. Standard library only.

    import sys, os
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))   # needed under python3 -I
    from logio import open_text, walk, parse_time, Cover, WebStats, hid

    open_text(path)    (file object, None), or (None, reason). Reads UTF-8, UTF-16 with or without a byte-order mark, .gz
    walk(targets)      every file under the files and folders given, sorted; hidden names and links inside folders are
                       left out and reported, as are folders that could not be listed
    parse_time(text)   (datetime as logged, offset from UTC in minutes or None, form), or None when it is not a time
    Cover()            add(datetime) per row; then first, last, per_day(), empty_hours() and lines() for a report
    WebStats()         the counts every web access log profile needs; add() takes values and never prints them
    hid(value)         a short label for a user name or session ID: the same value gives the same label, so rows can be
                       joined without the value. A label, not a protection: a short value can be guessed and checked.
    result(...)        the --json summary: execution, observations and coverage as separate fields (schema
                       outpace-result/1), with the tool's own exit code

A time is returned as it was logged. Whether that is UTC, the server's zone or the exporting tool's zone is a fact about
the source, and the offset is None when the text does not carry one: prove the zone before joining two logs.
A date written 3/4/2026 can be 3 April or 4 March. parse_time reads it as month first and says so in the form it
returns; pass dayfirst=True once another value in the same column (13/4/2026) or the source's settings settle it.

Run the file itself for a self-test:  python3 -I logio.py --self-test
"""
import os, sys, re, gzip, hashlib, datetime, collections, ipaddress

MONTHS = {m: i + 1 for i, m in enumerate('jan feb mar apr may jun jul aug sep oct nov dec'.split())}
_ISO = re.compile(r'^(\d{4})-(\d\d)-(\d\d)[T ](\d\d):(\d\d)(?::(\d\d))?(?:[.,](\d+))?\s*(Z|UTC|GMT|[+-]\d\d:?\d\d)?$')
_NAMED = re.compile(r'^([A-Za-z]{3})[a-z]*\.? (\d{1,2}),? (\d{4}),? (\d{1,2}):(\d\d):(\d\d)(?:\.(\d+))?\s*([AaPp][Mm])?$')
_SLASH = re.compile(r'^(\d{1,2})/(\d{1,2})/(\d{4}),?\s+(\d{1,2}):(\d\d)(?::(\d\d))?(?:\.(\d+))?\s*([AaPp][Mm])?$')
_CLF = re.compile(r'^\[?(\d{1,2})/([A-Za-z]{3})/(\d{4}):(\d\d):(\d\d):(\d\d)\s*([+-]\d{4})?\]?$')
_EPOCH = re.compile(r'^(\d{10})(?:\.(\d+)|(\d{3}))?$')
# Web consoles write a narrow no-break space before AM or PM; a wrong decoding turns it into three characters
_SPACES = re.compile('\u00e2\u20ac\u00af|[\u00a0\u2007\u2009\u202f]')
F = '%Y-%m-%d %H:%M:%S'


def open_text(path, newline=None):
    """Return (file object, None), or (None, reason) when the file cannot be read as text."""
    try:
        if path.lower().endswith('.gz'):
            return gzip.open(path, 'rt', encoding='utf-8', errors='replace', newline=newline), None
        with open(path, 'rb') as fh:
            head = fh.read(4096)
        nul = head.count(b'\x00')
        if head.startswith((b'\xff\xfe', b'\xfe\xff')):
            enc = 'utf-16'
        elif head.startswith(b'\xef\xbb\xbf'):
            enc = 'utf-8-sig'
        elif nul > len(head) // 4 and head[1:2] == b'\x00':     # UTF-16 without a byte-order mark
            enc = 'utf-16-le'
        elif nul > len(head) // 4 and head[0:1] == b'\x00':
            enc = 'utf-16-be'
        elif nul:
            return None, 'binary or archive'
        else:
            enc = 'utf-8'
        return open(path, encoding=enc, errors='replace', newline=newline), None
    except OSError as e:
        return None, type(e).__name__


def walk(targets, skipped=None):
    """Every file under the files and folders given, sorted.

    Inside a folder, names that start with a dot are left out, and links (to files or folders) are not followed. What is
    left out, and folders that could not be listed, go to skipped as (path, reason); with no list given they are printed
    to standard error, so a reader's output never claims a folder it did not fully read. Paths named directly are read
    as given."""
    out, left = [], []
    for t in targets:
        if os.path.isdir(t):
            def unlisted(err, t=t):
                left.append((err.filename or t, 'folder could not be listed: %s' % (err.strerror or err.__class__.__name__)))
            for root, dirs, files in os.walk(t, onerror=unlisted):
                keep = []
                for d in sorted(dirs):
                    full = os.path.join(root, d)
                    if d.startswith('.'):
                        left.append((full, 'hidden folder, left out'))
                    elif os.path.islink(full):
                        left.append((full, 'linked folder, not followed'))
                    else:
                        keep.append(d)
                dirs[:] = keep
                for f in sorted(files):
                    full = os.path.join(root, f)
                    if f.startswith('.'):
                        left.append((full, 'hidden file, left out'))
                    elif os.path.islink(full):
                        left.append((full, 'linked file, not followed'))
                    else:
                        out.append(full)
        else:
            out.append(t)
    if skipped is not None:
        skipped.extend(left)
    elif left:
        sys.stderr.write('walk: %d paths not read\n' % len(left))
        for path, why in left[:20]:
            sys.stderr.write('  %s: %s\n' % (path, why))
        if len(left) > 20:
            sys.stderr.write('  ... %d more\n' % (len(left) - 20))
    return out


def hid(value, n=8):
    v = (value or '').strip().lower()
    return 'id-' + hashlib.sha256(v.encode('utf-8', 'replace')).hexdigest()[:n] if v else ''


RESULT_SCHEMA = 'outpace-result/1'
EXIT_MEANING = {0: 'complete: every source read and every record recognized',
                1: 'incomplete: a file, folder or line was not read, or nothing was recognized',
                2: 'usage: nothing was run',
                3: 'partial: everything was read, but some records were of an unknown kind or carried no time zone'}


def result(tool, rc, coverage=None, observations=None, limits=()):
    """The summary a program reads instead of the text report (--json). Three separate questions: did the tool run
    (execution), what did it see (observations), and how much of what was asked could it see (coverage). The exit code
    is the tool's own. Sources are named by hid() of their file name; the text report names them."""
    return {'schema': RESULT_SCHEMA, 'tool': tool,
            'execution': {'status': 'usage_error' if rc == 2 else 'completed', 'exit_code': rc,
                          'meaning': EXIT_MEANING.get(rc, '')},
            'coverage': coverage or {}, 'observations': observations or {}, 'limits': list(limits)}


def not_read(bad):
    """[(path, reason, count)] as the coverage block lists them: a label for each source, never its name."""
    return [{'source': hid(os.path.basename(p)), 'reason': why, 'count': n} for p, why, n in bad]


def _off(z):
    if not z:
        return None
    if z in ('Z', 'UTC', 'GMT'):
        return 0
    z = z.replace(':', '')
    return (int(z[1:3]) * 60 + int(z[3:5])) * (-1 if z[0] == '-' else 1)


def _us(frac):
    return int(((frac or '') + '000000')[:6])


def parse_time(text, dayfirst=None):
    """Read one time stamp. Returns (datetime as logged, offset in minutes or None, form) or None."""
    s = _SPACES.sub(' ', (text or '').strip())
    try:
        m = _ISO.match(s)
        if m:
            g = m.groups()
            t = datetime.datetime(int(g[0]), int(g[1]), int(g[2]), int(g[3]), int(g[4]), int(g[5] or 0), _us(g[6]))
            return t, _off(g[7]), 'YYYY-MM-DD' + (' with zone' if g[7] else '')
        m = _NAMED.match(s)
        if m:
            g = m.groups(); h = int(g[3])
            if g[7]:
                h = h % 12 + (12 if g[7].lower() == 'pm' else 0)
            return datetime.datetime(int(g[2]), MONTHS[g[0].lower()], int(g[1]), h, int(g[4]), int(g[5]), _us(g[6])), None, 'Mon D YYYY'
        m = _SLASH.match(s)
        if m:
            g = m.groups(); a, b = int(g[0]), int(g[1]); h = int(g[3])
            if g[7]:
                h = h % 12 + (12 if g[7].lower() == 'pm' else 0)
            if dayfirst is None:
                df = a > 12
                form = 'D/M/YYYY' if a > 12 else ('M/D/YYYY' if b > 12 else 'M/D/YYYY or D/M/YYYY, read as month first')
            else:
                df = dayfirst; form = 'D/M/YYYY' if df else 'M/D/YYYY'
            mo, d = (b, a) if df else (a, b)
            return datetime.datetime(int(g[2]), mo, d, h, int(g[4]), int(g[5] or 0), _us(g[6])), None, form
        m = _CLF.match(s)
        if m:
            g = m.groups()
            return datetime.datetime(int(g[2]), MONTHS[g[1].lower()], int(g[0]), int(g[3]), int(g[4]), int(g[5])), _off(g[6]), 'D/Mon/YYYY'
        m = _EPOCH.match(s)
        if m:
            t = datetime.datetime(1970, 1, 1) + datetime.timedelta(seconds=int(m.group(1)), microseconds=_us(m.group(2) or m.group(3)))
            return t, 0, 'epoch'
    except (ValueError, KeyError):
        pass
    return None


class Cover:
    """First and last time, rows per day and the hours with no rows. add() takes a datetime as logged."""

    def __init__(self):
        self.n = 0; self.first = None; self.last = None; self.hours = collections.Counter()

    def add(self, t):
        self.n += 1
        if self.first is None or t < self.first:
            self.first = t
        if self.last is None or t > self.last:
            self.last = t
        self.hours[(t.year, t.month, t.day, t.hour)] += 1

    def per_day(self):
        days = collections.Counter()
        for (y, mo, d, h), c in self.hours.items():
            days['%04d-%02d-%02d' % (y, mo, d)] += c
        return sorted(days.items())

    def empty_hours(self):
        """Runs of whole hours with no rows between the first and last row: [(first hour, last hour, hours)].
        None when the period is longer than ten years, which means a wrong time stamp somewhere."""
        if not self.n:
            return []
        h = self.first.replace(minute=0, second=0, microsecond=0, tzinfo=None); end = self.last.replace(tzinfo=None)
        if (end - h).days > 3660:
            return None
        runs = []; run = None
        while h <= end:
            if (h.year, h.month, h.day, h.hour) in self.hours:
                if run:
                    runs.append(run); run = None
            else:
                run = (run[0], h, run[2] + 1) if run else (h, h, 1)
            h += datetime.timedelta(hours=1)
        return runs

    def lines(self, indent='  ', what='rows'):
        if not self.n:
            return [indent + 'no time stamp was read']
        out = [indent + 'period: %s to %s' % (self.first.strftime(F), self.last.strftime(F))]
        days = self.per_day()
        if len(days) <= 42:
            for i in range(0, len(days), 7):
                head = ('%s per day: ' % what) if i == 0 else ' ' * (len(what) + 10)
                out.append(indent + head + '   '.join('%s %s' % (d[5:], format(c, ',')) for d, c in days[i:i + 7]))
        else:
            lo = min(days, key=lambda x: x[1]); hi = max(days, key=lambda x: x[1])
            out.append(indent + '%s per day: %d days with %s; fewest %s on %s, most %s on %s'
                       % (what, len(days), what, format(lo[1], ','), lo[0], format(hi[1], ','), hi[0]))
        runs = self.empty_hours()
        if runs is None:
            out.append(indent + 'the period is longer than ten years: look for wrong time stamps before using it')
        elif runs:
            big = sorted(sorted(runs, key=lambda r: -r[2])[:6], key=lambda r: r[0])
            out.append(indent + 'hours with no %s inside the period: %d, in %d runs (a quiet hour or a missing log: check another source)'
                       % (what, sum(r[2] for r in runs), len(runs)))
            out.append(indent + '  longest: ' + '; '.join('%s to %s (%d h)' % (a.strftime('%m-%d %H:00'), b.strftime('%m-%d %H:59'), n) for a, b, n in big))
        else:
            out.append(indent + 'no empty hour inside the period')
        return out


class WebStats:
    """Counts for a web access log profile. Values go in; only counts and shares come out."""

    def __init__(self):
        self.cov = Cover(); self.status = collections.Counter(); self.method = collections.Counter()
        self.n = self.users = self.queries = self.fwd = self.private = self.no_time = 0
        self._kind = {}; self._paths = {}; self.case_var = set(); self.capped = False

    def add(self, when, status, method, path, query, client, user, forwarded=''):
        self.n += 1
        if when is None:
            self.no_time += 1
        else:
            self.cov.add(when)
        self.status[status if status is not None else 'none'] += 1
        self.method[method if re.match(r'^[A-Z]{3,12}$', method or '') else 'other'] += 1
        self.users += 1 if user else 0
        self.queries += 1 if query else 0
        self.fwd += 1 if forwarded else 0
        k = self._kind.get(client)
        if k is None:
            try:
                ip = ipaddress.ip_address((client or '').split('%')[0])
                k = ip.is_private or ip.is_loopback or ip.is_link_local
            except ValueError:
                k = False
            if len(self._kind) < 500000:
                self._kind[client] = k
        self.private += 1 if k else 0
        low = path.lower()
        seen = self._paths.get(low)
        if seen is None:
            if len(self._paths) < 300000:
                self._paths[low] = path
            else:
                self.capped = True
        elif seen != path:
            self.case_var.add(low)

    def lines(self, indent='  ', what='rows'):
        n = max(self.n, 1)
        o = self.cov.lines(indent, what)
        if self.no_time:
            o.append(indent + '%s with a time stamp that could not be read: %s' % (what, format(self.no_time, ',')))
        o.append(indent + 'status: ' + ' | '.join('%s %s' % (k, format(v, ',')) for k, v in self.status.most_common(12)))
        o.append(indent + 'method: ' + ' | '.join('%s %s' % (k, format(v, ',')) for k, v in self.method.most_common(8)))
        share = 100.0 * self.private / n
        o.append(indent + 'client address: %s distinct%s; %.1f%% of %s come from a private or loopback address%s'
                 % (format(len(self._kind), ','), ' or more' if len(self._kind) >= 500000 else '', share, what,
                    ' -> the column holds a proxy, gateway or load balancer and not the real client' if share > 50 else ''))
        o.append(indent + 'forwarded-address value present on %s %s; user name present on %s (sensitive); query string present on %s'
                 % (format(self.fwd, ','), what, format(self.users, ','), format(self.queries, ',')))
        o.append(indent + 'paths: %s distinct%s; %s have more than one letter-case spelling (fold case before counting where the server ignores case)'
                 % (format(len(self._paths), ','), ' or more (counting stopped there)' if self.capped else '', format(len(self.case_var), ',')))
        return o


if __name__ == '__main__':
    import tempfile
    P = parse_time
    c = Cover()
    for hh in (9, 9, 10, 14):
        c.add(datetime.datetime(2026, 3, 3, hh, 5))
    with tempfile.TemporaryDirectory() as d:
        p = os.path.join(d, 'a.log')
        with open(p, 'wb') as fh:
            fh.write('first line\nsecond\n'.encode('utf-16-le'))
        fh, why = open_text(p)
        with fh:
            utf16 = fh.read().split('\n')[0]
    tests = [
        (str(P('2026-03-03T10:00:05.1234567Z')), "(datetime.datetime(2026, 3, 3, 10, 0, 5, 123456), 0, 'YYYY-MM-DD with zone')"),
        (str(P('2026-03-03 10:00:05,250 +0430')[:2]), '(datetime.datetime(2026, 3, 3, 10, 0, 5, 250000), 270)'),
        (str(P('Mar 3, 2026 1:02:03 PM')[0]), '2026-03-03 13:02:03'),
        (str(P('Mar 03 2026 12:00:00')[0]), '2026-03-03 12:00:00'),
        (str(P('Mar 3, 2026, 9:05:00\u202fPM')[0]), '2026-03-03 21:05:00'),
        (str(P('Mar 3, 2026, 9:05:00\u00e2\u20ac\u00afPM')[0]), '2026-03-03 21:05:00'),
        (str(P('3/4/2026 12:30:00 AM')), "(datetime.datetime(2026, 3, 4, 0, 30), None, 'M/D/YYYY or D/M/YYYY, read as month first')"),
        (str(P('13/4/2026, 10:00:00.500')[0::2]), "(datetime.datetime(2026, 4, 13, 10, 0, 0, 500000), 'D/M/YYYY')"),
        (str(P('3/4/2026 10:00', dayfirst=True)[0]), '2026-04-03 10:00:00'),
        (str(P('[03/Mar/2026:10:00:05 -0500]')[:2]), '(datetime.datetime(2026, 3, 3, 10, 0, 5), -300)'),
        (str(P('1772532005')[0]), '2026-03-03 10:00:05'),
        (str(P('not a time')), 'None'),
        (str(P('2026-02-30 10:00:00')), 'None'),
        (str([(a.hour, b.hour, n) for a, b, n in c.empty_hours()]), '[(11, 13, 3)]'),
        (str(c.per_day()), "[('2026-03-03', 4)]"),
        (str(hid('Jane.Doe ') == hid('jane.doe') and hid('') == '' and len(hid('x')) == 11), 'True'),
        (utf16, 'first line'),
    ]
    bad = 0
    for got, want in tests:
        ok = got == want
        bad += not ok
        print('ok  ' if ok else 'FAIL', got, '' if ok else '!= ' + want)
    print('self-test:', 'passed' if not bad else '%d failed' % bad)
    raise SystemExit(1 if bad else 0)
