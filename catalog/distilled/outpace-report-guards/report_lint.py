#!/usr/bin/env python3
"""Flag the sentences in an incident report draft that reviewers send back. Standard library only.

Usage: python3 -I report_lint.py <report.md | report.txt | report.docx> [--final] [--json]
       python3 -I report_lint.py --self-test

What it checks
  cover        the first 40 lines name a version, the position time ("as of") and the evidence it rests on
               ("evidence received"), and the time zone (UTC, or a zone such as UTC+4, IST, GST, CET)
  sections     the report has the sections an interim report needs (a final one with --final): summary, actions,
               the can and cannot be said lists, timeline, findings, not known, points to confirm, questions
  absolute     "all", "every", "none", "no evidence", "never", "only", "ruled out" in a sentence that names no source,
               count or period
  reply        success read from a reply: "200", "OK" or a reply size in a sentence that says succeeded, worked or
               created, with no back-end record named
  stopped      "stopped", "ended" or "left" with a time, where "end of record" or "last seen" is usually meant
  overclaim    sophisticated, advanced persistent, nation-state, APT, obviously, clearly, undoubtedly, must have,
               certainly, definitive(ly), conclusively, fully contained (remediated, isolated, bounded), uncompromised,
               all questions answered, guarantee, full (complete, total) assurance
  score        a scorecard in place of a scoped claim: "100%", "10/10", "zero evidence" (impact, risk, exposure,
               compromise, foothold), unless the rest of the sentence names a source, count or period
  finding      a numbered finding with no "Evidence" line or no "Limit" line before the next one
  internal     TODO, TBD, FIXME, XXX, placeholders, script file names, references to an AI assistant
  secret       a password, key, token or secret followed by a value

What it prints: the line number, the rule and the trigger word, never the line itself, because drafts hold customer
data. Each flag is a prompt to re-read that sentence, not a verdict: scoped absolutes and quoted examples will flag too.

Exit code 0: nothing flagged. 1: something flagged. 2: usage error or unreadable file.
"""
import sys
sys.dont_write_bytecode = True
import re, json, zipfile, html, os, tempfile

ZONE = re.compile(r'\b(UTC|GMT)\b|\bUTC[+-]\d|\b(IST|GST|CET|CEST|EST|EDT|PST|PDT|BST|SGT|AEST|AEDT|JST)\b')
SECTIONS = [
    ('summary', r'^\W*(summary|executive summary)\b'),
    ('actions', r'^\W*(do first|actions?\b|immediate actions|what to do)'),
    ('can and cannot be said', r'(cannot be said|can be said|what we can say|what can be said)'),
    ('timeline', r'^\W*timeline\b'),
    ('findings', r'^\W*(findings|key findings)\b'),
    ('not known', r'(not known|not yet known|what we do not know|what is not known|unknowns?\b)'),
    ('points to confirm', r'(points for you to confirm|for you to confirm|to confirm|questions for the customer)'),
    ('questions and answers', r'(questions and answers|q ?& ?a\b|frequently asked)'),
]
FINAL_SECTIONS = [('why it worked', r'(why it worked|root cause|what held)'), ('impact', r'^\W*impact\b'),
                  ('remediation', r'(remediation|recommendations)')]
ABSOLUTE = re.compile(r"\b(all|every|none|never|only|no evidence|ruled out|nothing|no (?:data|sign|signs|indication|trace|"
                      r"persistence|malware|compromise|impact|exfiltration|access|lateral movement))\b", re.I)
SCOPED = re.compile(r"\d|\b(log|logs|logged|record|records|recorded|held|holds|export|source|sources|between|from|"
                    r"since|during|in the|on the|of the|per|each|where|which|that the|alerts?)\b", re.I)
REPLY = re.compile(r"\b(200|201|204|ok|upload ok|status|reply|replies|response)\b", re.I)
SUCCESS = re.compile(r"\b(succeeded|successful(ly)?|worked|was created|were created|was written|were written|"
                     r"executed|exfiltrated|compromised)\b", re.I)
EFFECT = re.compile(r"\b(record of|records show|back-end|backend|database shows|table shows|own record|audit|"
                    r"answered|not shown|not recorded|whether)\b", re.I)
STOPPED = re.compile(r"\b(stopped|ended|ceased|left)\b[^.]{0,40}\b\d{1,2}:\d\d", re.I)
STOP_OK = re.compile(r"\b(end of (the )?record|last seen|last recorded|latest record|not proof)\b", re.I)
OVERCLAIM = re.compile(r"\b(sophisticated|advanced persistent|nation[- ]state|APT|obviously|clearly|undoubtedly|"
                       r"must have|certainly|definitely)\b")
OVERCLAIM_I = re.compile(r"\b(definitive(?:ly)?|conclusively|fully (?:contained|remediated|isolated|bounded)|uncompromised|"
                         r"all (?:core |key )?questions (?:have been |were |are )?answered|guarantee[sd]?|"
                         r"(?:full|complete|total|absolute) assurance)\b", re.I)
SCORE = re.compile(r"(?<![\d/.])\b100\s?%|(?<![\d/.])\b\d{1,2}/10\b(?!/\d)|"
                   r"\b(?:zero|0)\s+(?:evidence|footholds?|impact|risk|exposure|compromise)\b", re.I)
INTERNAL = re.compile(r"\b(TODO|TBD|FIXME|XXX)\b|\[(placeholder|insert|tbc)[^\]]*\]|<<[^>]+>>|\b[\w-]+\.py\b|"
                      r"\b(as an AI|language model|Claude|ChatGPT)\b", re.I)
SECRET = re.compile(r"\b(password|passwd|pwd|secret|api[ _-]?key|token|private key)\b\s*(is|was|:|=|\(|\|)\s*"
                    r"['\"]?(?!not\b|reset\b|changed\b|known\b|withheld\b|redacted\b|masked\b|none\b|n/a\b)\S{6,}", re.I)
MARKUP = re.compile(r"[*_`~]+")
SPACE_RUN = re.compile(r"\s+")
MAX_PART = 50 * 1024 * 1024        # one Word part
MAX_TOTAL = 100 * 1024 * 1024      # all text parts together
MAX_PARTS = 64
TOKENS = re.compile(r'<w:(?:t|delText)(?:\s[^<>]*)?>([^<]*)</w:(?:t|delText)>|<w:tr[\s>]|</w:tr>|<w:tc[\s>]|</w:tc>|</w:p>')


def word_lines(xml):
    """One pass over a Word part. A paragraph outside a table is a line; a table row is one line with its cells joined
    by ' | ' (as in Markdown) and the paragraphs inside a cell joined by a space. Nested tables are kept apart."""
    out, para, rows = [], [], []          # rows: stack of [cells, paragraphs of the open cell]
    for m in TOKENS.finditer(xml):
        tok = m.group(0)
        if m.group(1) is not None:
            para.append(html.unescape(m.group(1)))
        elif tok == '</w:p>':
            text = ''.join(para)
            para = []
            if rows:
                rows[-1][1].append(text)
            elif text:
                out.append(text)
        elif tok.startswith('<w:tr'):
            rows.append([[], []])
        elif tok.startswith('<w:tc'):
            if rows:
                rows[-1][1] = []
        elif tok == '</w:tc>':
            if rows:
                rows[-1][0].append(' '.join(x for x in rows[-1][1] if x))
                rows[-1][1] = []
        elif tok == '</w:tr>' and rows:
            cells = rows.pop()[0]
            if any(cells):
                out.append('| ' + ' | '.join(cells) + ' |')
    for cells, open_cell in rows:             # a row never closed: keep its text rather than lose it
        cells = cells + [' '.join(x for x in open_cell if x)]
        if any(cells):
            out.append('| ' + ' | '.join(cells) + ' |')
    if ''.join(para):
        out.append(''.join(para))
    return out
WORD_PARTS = re.compile(r"^word/(document|header\d*|footer\d*|footnotes|endnotes|comments)\.xml$")
FIXED_INTERNAL = {'todo', 'tbd', 'fixme', 'xxx', 'as an ai', 'language model', 'claude', 'chatgpt'}
FINDING_HEAD = re.compile(r"^\W{0,6}(F\d+|\d{1,2})[.):]?\s+[A-Za-z].{2,}")


def read_text(path):
    if path.lower().endswith('.docx'):
        paras = []
        with zipfile.ZipFile(path) as z:
            parts = [i for i in z.infolist() if WORD_PARTS.match(i.filename)]
            if not any(i.filename == 'word/document.xml' for i in parts):
                raise KeyError('word/document.xml')
            names = [i.filename for i in parts]
            if len(parts) > MAX_PARTS or len(set(names)) != len(names):
                raise ValueError('refused: too many or duplicated text parts')
            if sum(i.file_size for i in parts) > MAX_TOTAL:
                raise ValueError('refused: the text parts expand to more than %d MB' % (MAX_TOTAL // 1048576))
            for i in parts:
                if i.compress_type not in (zipfile.ZIP_STORED, zipfile.ZIP_DEFLATED) or i.file_size > MAX_PART:
                    raise ValueError('refused: %s is too large or uses an unusual compression' % i.filename)
            budget = MAX_TOTAL
            parts.sort(key=lambda i: (i.filename != 'word/document.xml', i.filename))
            for i in parts:
                with z.open(i) as fh:
                    raw = fh.read(min(MAX_PART, budget) + 1)
                budget -= len(raw)
                if budget < 0 or len(raw) > MAX_PART:
                    raise ValueError('refused: the text parts are larger than they declare')
                xml = raw.decode('utf-8', 'replace')
                if '<!DOCTYPE' in xml or '<!ENTITY' in xml:
                    raise ValueError('refused: %s is too large or declares a DTD' % i.filename)
                if i.filename != 'word/document.xml':
                    paras.append('[%s]' % i.filename.split('/')[-1][:-4])
                paras.extend(word_lines(xml))
                if i.filename == 'word/comments.xml' or '<w:ins ' in xml or '<w:del ' in xml:
                    paras.append('[REVIEW-MARKUP] comments or tracked changes in %s' % i.filename.split('/')[-1])
        return paras
    with open(path, encoding='utf-8', errors='replace') as fh:
        return fh.read().split('\n')


def sentences(line):
    return [s for s in re.split(r'(?<=[.!?])\s+', line) if s.strip()]


def in_code(lines):
    """Line numbers inside fenced code blocks, which are left alone."""
    out, inside = set(), False
    for i, l in enumerate(lines):
        if l.strip().startswith('```'):
            inside = not inside
            out.add(i)
        elif inside:
            out.add(i)
    return out


def lint(lines, final=False):
    flags = []
    def flag(i, rule, word):
        flags.append({'line': i + 1, 'rule': rule, 'trigger': word})
    head = '\n'.join(lines[:40])
    for need, rx in (('version', r'\bversion\b|\bv\d+(\.\d+)+'), ('as of', r'\bas of\b|\bposition (at|on)\b'),
                     ('evidence received', r'evidence (received|held|up to)'), ('time zone', ZONE.pattern)):
        if not re.search(rx, head, re.I if need != 'time zone' else 0):
            flag(0, 'cover', need)
    text = '\n'.join(lines)
    for name, rx in SECTIONS + (FINAL_SECTIONS if final else []):
        if not re.search(rx, text, re.I | re.M):
            flag(0, 'sections', name)
    skip = in_code(lines)
    open_finding = None
    in_findings = False
    for i, line in enumerate(lines):
        m = SECRET.search(MARKUP.sub('', line))
        if m:
            flag(i, 'secret', m.group(1).lower())
        if line.startswith('[REVIEW-MARKUP]'):
            flag(i, 'internal', 'comments or tracked changes')
            continue
        if i in skip:
            continue
        low = line.strip().lower().lstrip('#* ')
        if re.match(r'(findings|key findings)\b', low):
            in_findings = True
            continue
        if in_findings and re.match(r'#{1,2}\s', line.strip()) and not FINDING_HEAD.match(line.lstrip('#* ')):
            if open_finding is not None:
                for k in ('evidence', 'limit'):
                    if not open_finding[k]:
                        flag(open_finding['line'], 'finding', 'no %s line' % k)
                open_finding = None
            in_findings = False
        if in_findings and FINDING_HEAD.match(line.lstrip('#* ').strip()) and len(line) < 220:
            if open_finding is not None:
                for k in ('evidence', 'limit'):
                    if not open_finding[k]:
                        flag(open_finding['line'], 'finding', 'no %s line' % k)
            open_finding = {'line': i, 'evidence': False, 'limit': False}
        if open_finding is not None:
            if re.search(r'\bevidence\b\W', line, re.I):
                open_finding['evidence'] = True
            if re.search(r'\b(limit|limits|not known|cannot show)\b', line, re.I):
                open_finding['limit'] = True
        for s in sentences(line):
            m = ABSOLUTE.search(s)
            if m and not SCOPED.search(s):
                flag(i, 'absolute', m.group(1).lower())
            if REPLY.search(s) and SUCCESS.search(s) and not EFFECT.search(s):
                flag(i, 'reply', SUCCESS.search(s).group(1).lower())
            m = STOPPED.search(s)
            if m and not STOP_OK.search(s):
                flag(i, 'stopped', m.group(1).lower())
            m = OVERCLAIM.search(s) or OVERCLAIM_I.search(s)
            if m:
                flag(i, 'overclaim', m.group(1).lower() if m.re is OVERCLAIM_I else m.group(1))
            m = SCORE.search(s)
            if m and not SCOPED.search(s[:m.start()] + ' ' + s[m.end():]):
                flag(i, 'score', SPACE_RUN.sub(' ', m.group(0).lower()))
        m = INTERNAL.search(line)
        if m:
            word = m.group(0).lower()
            if word in FIXED_INTERNAL:
                flag(i, 'internal', word)
            elif word.endswith('.py'):
                flag(i, 'internal', 'script name')
            else:
                flag(i, 'internal', 'placeholder')
    if open_finding is not None:
        for k in ('evidence', 'limit'):
            if not open_finding[k]:
                flag(open_finding['line'], 'finding', 'no %s line' % k)
    return flags


def report(path, flags, as_json):
    if as_json:
        print(json.dumps({'file': os.path.basename(path), 'flags': flags}, indent=1))
        return
    print('%s: %d flag(s)' % (os.path.basename(path), len(flags)))
    for f in flags:
        where = 'whole document' if f['line'] == 1 and f['rule'] in ('cover', 'sections') else 'line %d' % f['line']
        print('  %-14s %-10s %s' % (where, f['rule'], f['trigger']))
    if flags:
        print('Each flag is a prompt to re-read the sentence, not a verdict.')


GOOD = """# Example Bank: interim investigation report
Interim report, version 2.1. Position as of 23:40 UTC+4 on 6 March, from evidence received up to that time.

**Not contained.** Scheduled root jobs were still running at 21:05 on 6 March, the latest record held.

## Summary
- The calculator API returned 96 MB to the attacker's address between 03:58 and 05:20. The contents are not logged.

## Do first
1. Remove the root jobs. **Check:** no new line in the scheduler log for ten minutes.

## What can be said, and what cannot
| Can be said now | Cannot be said yet | What would close it |

## Timeline
| UTC+4 | UTC | Event |

## Findings
### 1 The upload function answered 'Upload OK' to a file named report.jsp
Answered, possible. The service answered with status 200 at 04:17:52; whether the file was written is not recorded.
**Evidence.** Load-balancer rows. **Limit.** Request bodies are not logged.
### 2 All 31 recorded outbound connection attempts from the database server failed
Blocked, confirmed. DNS logs are not held. **Evidence.** Firewall export, 1 to 6 March. **Limit.** No DNS log.
Of the 412 injection requests in the gateway log for 3 to 6 March, 100% carry a block action.

## Detailed account
Text.

## Not known
Whether the web shell is still deployed.

## Points for you to confirm
1. Was any testing authorised on 3 March?

## Questions and answers
Who is the attacker? Not known.
"""

BAD = """# Report
The incident is under investigation.

## Findings
### 1 Web shell
The attacker uploaded a web shell, which succeeded (HTTP 200 OK).
This was a sophisticated APT attack and the attacker obviously had inside help.
### 2 Data
No data left the network. The activity stopped at 15:47.
Overall: 10/10 assurance, zero evidence of compromise, definitively bounded.
The service account password is Hunter2Spring! and must be rotated.
TODO: check with the team. Output from parse_waf.py below.
"""


def self_test():
    ok = True
    def check(label, cond):
        nonlocal ok
        print('%-62s %s' % (label, 'ok' if cond else 'FAILED'))
        ok = ok and cond
    good = lint(GOOD.split('\n'))
    check('a well-formed interim report raises no flag', good == [])
    if good:
        print('   ', good)
    bad = lint(BAD.split('\n'))
    rules = set(f['rule'] for f in bad)
    for r in ('cover', 'sections', 'absolute', 'reply', 'stopped', 'overclaim', 'score', 'finding', 'internal', 'secret'):
        check('a bad draft raises %s' % r, r in rules)
    check('no flag prints the text of the line', all(set(f) == {'line', 'rule', 'trigger'} for f in bad))
    check('the secret flag names the kind, not the value', all('Hunter2' not in f['trigger'] for f in bad))
    check('a final report needs remediation and impact', {'sections'} <= set(f['rule'] for f in lint(GOOD.split('\n'), final=True)))
    check('a password said to be reset is not a secret', not lint(['The password was reset at 11:20 (version 1, as of 12:00 UTC, evidence received).'])
          or all(f['rule'] != 'secret' for f in lint(['The password was reset at 11:20.'])))
    check('a date such as 12/10/2026 is not a score', not SCORE.search('Raised on 12/10/2026.') and SCORE.search('Rated 9/10.'))
    check('"reasonable assurance" alone is not an overclaim', all(f['rule'] != 'overclaim' for f in lint(['The audit gives reasonable assurance.'])))
    check('lines inside a code block are left alone', all(f['rule'] in ('cover', 'sections') for f in lint(['```', 'TODO all of it', '```'])))
    def rules(lines):
        return [f for f in lint(lines) if f['rule'] not in ('cover', 'sections')]
    check('a credential inside a code block is still flagged', any(f['rule'] == 'secret' for f in rules(['```', 'password: Spring2024!x', '```'])))
    check('a credential behind Markdown bold is flagged', any(f['rule'] == 'secret' for f in rules(['**Password:** Spring2024!x'])))
    check('a credential in a table row is flagged', any(f['rule'] == 'secret' for f in rules(['| password | Spring2024!x |'])))
    hid = rules(['Note <<db password Spring2024!x>> here'])
    check('a placeholder flag never echoes its content', all('Spring' not in f['trigger'] for f in hid) and any(f['rule'] == 'internal' for f in hid))
    d = tempfile.mkdtemp()
    path = os.path.join(d, 't.docx')
    with zipfile.ZipFile(path, 'w') as z:
        z.writestr('word/document.xml', '<w:document><w:body>' + ''.join(
            '<w:p><w:r><w:t>%s</w:t></w:r></w:p>' % html.escape(l) for l in GOOD.split('\n')) + '</w:body></w:document>')
    check('a Word file is read paragraph by paragraph', lint(read_text(path)) == good)
    with zipfile.ZipFile(path, 'w') as z:
        z.writestr('word/document.xml', '<w:document><w:body><w:p><w:del w:id="1"><w:r><w:delText>token: Spring2024!x</w:delText></w:r></w:del></w:p></w:body></w:document>')
        z.writestr('word/footer1.xml', '<w:ftr><w:p><w:r><w:t>TODO check</w:t></w:r></w:p></w:ftr>')
    got = rules(read_text(path))
    check('deleted text, footers and tracked changes are read', {'secret', 'internal'} <= set(f['rule'] for f in got)
          and any(f['trigger'] == 'comments or tracked changes' for f in got))
    with zipfile.ZipFile(path, 'w') as z:
        z.writestr('word/document.xml', '<w:document><w:body><w:tbl><w:tr><w:tc><w:p><w:r><w:t>Password</w:t></w:r></w:p></w:tc>'
                   '<w:tc><w:p><w:r><w:t>Spring2024!x</w:t></w:r></w:p></w:tc></w:tr></w:tbl></w:body></w:document>')
    check('a credential in a Word table row is flagged', any(f['rule'] == 'secret' for f in rules(read_text(path))))
    with zipfile.ZipFile(path, 'w') as z:
        z.writestr('word/document.xml', '<w:document><w:body><w:tbl><w:tr><w:tc><w:p><w:r><w:t>Note</w:t></w:r></w:p>'
                   '<w:p><w:r><w:t>token: Spring2024!x</w:t></w:r></w:p></w:tc></w:tr></w:tbl></w:body></w:document>')
    check('a credential in its own paragraph inside a cell is flagged', any(f['rule'] == 'secret' for f in rules(read_text(path))))
    import time
    start = time.time()
    word_lines('<w:tr>' * 200000 + '<w:tc>' * 200000)
    word_lines('<w:t ' * 200000)
    check('crafted unclosed table tags are read in linear time', time.time() - start < 5)
    with zipfile.ZipFile(path, 'w', zipfile.ZIP_BZIP2) as z:
        z.writestr('word/document.xml', '<w:document/>')
    try:
        read_text(path)
        check('a Word part with unusual compression is refused', False)
    except ValueError:
        check('a Word part with unusual compression is refused', True)
    os.remove(path)
    os.rmdir(d)
    print('self-test: %s' % ('passed' if ok else 'FAILED'))
    return 0 if ok else 1


def main(argv):
    if argv == ['--self-test']:
        return self_test()
    files = [a for a in argv if not a.startswith('--')]
    if len(files) != 1 or [a for a in argv if a.startswith('--') and a not in ('--final', '--json')]:
        print(__doc__)
        return 2
    try:
        lines = read_text(files[0])
    except (OSError, KeyError, ValueError, zipfile.BadZipFile) as e:
        print('cannot read %s: %s' % (os.path.basename(files[0]), type(e).__name__))
        return 2
    flags = lint(lines, final='--final' in argv)
    report(files[0], flags, '--json' in argv)
    return 1 if flags else 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
