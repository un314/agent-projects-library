import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const NOMINAL_MAX_TOKENS = 500_000;
const WARN_THRESHOLD = 350_000;
const HIGH_THRESHOLD = 430_000;
const MICRO_TURN_MIN_CTX = 250_000;
const MICRO_TURN_MAX_LEN = 35;

const STATE_FILE_RE = /^(?:PROJECT_STATE|.*_PROJECT_HUB)\.md$/i;
const APPROVAL_RE =
  /^(?:gas+|gass+|ok+|oke|okay|sip+|siap|lanjut(?:kan)?|y|ya|yes|no|gak|tidak|udah|sudah|done|bener|betul|cocok|mantap|acc|setuju|go|next|(?:\d+[a-e](?:[\s,]+\d+[a-e])*))[\s!.?]*$/i;

function emit(obj) {
  process.stdout.write(JSON.stringify(obj || {}) + '\n');
}

function readStdin(timeoutMs = 250) {
  return new Promise((resolve) => {
    let data = '';
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      try {
        process.stdin.pause();
      } catch {}
      resolve(data);
    };
    const timer = setTimeout(finish, timeoutMs);
    process.stdin.setEncoding('utf8');
    process.stdin.on('data', (chunk) => {
      data += chunk;
    });
    process.stdin.on('end', finish);
    process.stdin.on('error', finish);
  });
}

function isSubagentPayload(payload) {
  if (
    payload.rootConversationId &&
    payload.conversationId &&
    payload.rootConversationId !== payload.conversationId
  ) {
    return true;
  }

  const tPath = payload.transcriptPath;
  if (typeof tPath === 'string' && tPath && fs.existsSync(tPath)) {
    let fd;
    try {
      fd = fs.openSync(tPath, 'r');
      const buf = Buffer.alloc(4096);
      const bytesRead = fs.readSync(fd, buf, 0, buf.length, 0);
      const chunk = buf.toString('utf8', 0, bytesRead);
      const firstLine = chunk.split(/\r?\n/).find((l) => l.trim().length > 0);
      if (firstLine) {
        const first = JSON.parse(firstLine);
        if (
          first?.source === 'SYSTEM' ||
          first?.source === 'SYSTEM_SDK' ||
          first?.type === 'SYSTEM_MESSAGE'
        ) {
          return true;
        }
      }
    } catch {
      // Fail open: treat as regular session if first line cannot be inspected
    } finally {
      if (fd !== undefined) {
        try {
          fs.closeSync(fd);
        } catch {}
      }
    }
  }
  return false;
}

function extractUserText(raw) {
  if (typeof raw !== 'string') return '';
  const match = raw.match(/<USER_REQUEST>([\s\S]*?)<\/USER_REQUEST>/i);
  if (match) return match[1].trim();
  return raw.replace(/<ADDITIONAL_METADATA>[\s\S]*?<\/ADDITIONAL_METADATA>/gi, '').trim();
}

function handleSessionStart(payload) {
  const dirs = [];
  if (Array.isArray(payload.workspacePaths)) {
    for (const wp of payload.workspacePaths) {
      if (typeof wp === 'string' && wp.trim()) dirs.push(wp.trim());
    }
  }
  if (dirs.length === 0 && typeof payload.cwd === 'string' && payload.cwd.trim()) {
    dirs.push(payload.cwd.trim());
  }

  const detected = [];
  const seen = new Set();

  for (const dir of dirs) {
    let agentsContent = '';
    try {
      const agentsPath = path.join(dir, 'AGENTS.md');
      if (fs.existsSync(agentsPath)) {
        agentsContent = fs.readFileSync(agentsPath, 'utf8').toLowerCase();
      }
    } catch {}

    let entries = [];
    try {
      entries = fs.readdirSync(dir);
    } catch {
      continue;
    }

    for (const fileName of entries) {
      if (!STATE_FILE_RE.test(fileName)) continue;
      const candidate = path.join(dir, fileName);
      try {
        if (!fs.statSync(candidate).isFile()) continue;
        if (agentsContent && agentsContent.includes(fileName.toLowerCase())) continue;
        const norm = candidate.replace(/\\/g, '/');
        if (!seen.has(norm)) {
          seen.add(norm);
          detected.push(norm);
        }
      } catch {}
    }
  }

  if (detected.length === 0) return {};

  return {
    injectSteps: [
      {
        systemMessage: {
          systemMessage:
            `[Rakha Studio OS] Workspace memory file detected: ${detected.join(', ')}. ` +
            'Read it on Turn 1 to inherit locked specs, decisions, and folder boundaries.'
        }
      }
    ]
  };
}

function readTranscriptStats(transcriptPath, lastUserInput) {
  let checkpointCount = 0;
  let latestCtx = 0;
  let userMsgsAfterCheckpoint = [];

  if (typeof transcriptPath === 'string' && transcriptPath && fs.existsSync(transcriptPath)) {
    const raw = fs.readFileSync(transcriptPath, 'utf8');
    const lines = raw.split(/\r?\n/);
    for (const line of lines) {
      if (!line || !line.trim()) continue;
      let obj;
      try {
        obj = JSON.parse(line);
      } catch {
        continue;
      }
      if (obj.type === 'CHECKPOINT') {
        checkpointCount += 1;
        userMsgsAfterCheckpoint = [];
      } else if (obj.type === 'PLANNER_RESPONSE') {
        const inp = Number(obj.input_tokens ?? obj.usage?.input_tokens ?? 0) || 0;
        const cr = Number(obj.cache_read_tokens ?? obj.usage?.cache_read_tokens ?? 0) || 0;
        const ctx = inp + cr;
        if (ctx > 0) latestCtx = ctx;
      } else if (obj.type === 'USER_INPUT') {
        const body = extractUserText(obj.content || '');
        if (body) userMsgsAfterCheckpoint.push(body);
      }
    }
  }

  const lastBody = extractUserText(lastUserInput || '');
  if (
    lastBody &&
    userMsgsAfterCheckpoint[userMsgsAfterCheckpoint.length - 1] !== lastBody
  ) {
    userMsgsAfterCheckpoint.push(lastBody);
  }

  return { checkpointCount, latestCtx, userMsgsAfterCheckpoint };
}

function getStateFilePath(payload) {
  const baseDir =
    typeof payload.artifactDirectoryPath === 'string' && payload.artifactDirectoryPath.trim()
      ? payload.artifactDirectoryPath.trim()
      : os.tmpdir();
  return path.join(baseDir, 'scratch', '.rakha_studio_os_state.json');
}

function loadHookState(statePath, convId, checkpointCount) {
  let all = {};
  try {
    if (fs.existsSync(statePath)) {
      all = JSON.parse(fs.readFileSync(statePath, 'utf8').replace(/^\uFEFF/, '')) || {};
    }
  } catch {
    all = {};
  }
  let entry = all[convId];
  if (!entry || entry.checkpointCount !== checkpointCount) {
    entry = { checkpointCount, alertedBuckets: [], lastMicroTurnCount: 0 };
  }
  return { all, entry };
}

function saveHookState(statePath, all, convId, entry) {
  try {
    fs.mkdirSync(path.dirname(statePath), { recursive: true });
    all[convId] = entry;
    fs.writeFileSync(statePath, JSON.stringify(all, null, 2) + '\n', 'utf8');
  } catch {
    // Fail open if artifact scratch dir is read-only
  }
}

function isMicroTurn(msg) {
  if (!msg || msg.length >= MICRO_TURN_MAX_LEN) return false;
  if (msg.startsWith('/')) return false;
  if (APPROVAL_RE.test(msg)) return false;
  return true;
}

function handlePreInvocation(payload) {
  if (Number(payload.invocationNum ?? 0) !== 0) return {};

  const convId = payload.conversationId || 'default';
  const { checkpointCount, latestCtx, userMsgsAfterCheckpoint } = readTranscriptStats(
    payload.transcriptPath,
    payload.lastUserInput
  );

  if (latestCtx <= 0) return {};

  const statePath = getStateFilePath(payload);
  const { all, entry } = loadHookState(statePath, convId, checkpointCount);

  const kTok = Math.round(latestCtx / 1000);
  const pct = Math.round((latestCtx / NOMINAL_MAX_TOKENS) * 100);
  const bucket =
    latestCtx >= HIGH_THRESHOLD
      ? 'high'
      : latestCtx >= WARN_THRESHOLD
        ? 'warn'
        : null;

  if (bucket && !entry.alertedBuckets.includes(bucket)) {
    if (!entry.alertedBuckets.includes('warn')) entry.alertedBuckets.push('warn');
    if (bucket === 'high' && !entry.alertedBuckets.includes('high')) {
      entry.alertedBuckets.push('high');
    }
    saveHookState(statePath, all, convId, entry);

    return {
      injectSteps: [
        {
          systemMessage: {
            systemMessage:
              `[Rakha Studio OS Telemetry] Live context: ~${kTok}K / ~500K (${pct}%). ` +
              'Context is in the heavy zone (>= 70%). Finish the current milestone cleanly, ' +
              'flush locked decisions/presets to PROJECT_STATE.md (if present), then suggest ' +
              'guided /compact ("/compact Pertahankan ..., lalu lanjut ...") or 1-Click Auto-Spawn ' +
              'if pivoting to a new workstream.',
            metadata: {
              user_markdown:
                `> **Konteks ~${kTok}K / 500K token (${pct}%)** — Selesaikan *milestone* ini, ` +
                'simpan detail penting ke `PROJECT_STATE.md`, lalu jalankan `/compact` ' +
                '(atau klik cincin konteks di samping Send untuk rincian live).'
            }
          }
        }
      ]
    };
  }

  if (latestCtx >= MICRO_TURN_MIN_CTX && userMsgsAfterCheckpoint.length >= 2) {
    const a = userMsgsAfterCheckpoint[userMsgsAfterCheckpoint.length - 2];
    const b = userMsgsAfterCheckpoint[userMsgsAfterCheckpoint.length - 1];
    if (
      isMicroTurn(a) &&
      isMicroTurn(b) &&
      userMsgsAfterCheckpoint.length - (entry.lastMicroTurnCount || 0) >= 2
    ) {
      entry.lastMicroTurnCount = userMsgsAfterCheckpoint.length;
      saveHookState(statePath, all, convId, entry);

      return {
        injectSteps: [
          {
            systemMessage: {
              systemMessage: '',
              metadata: {
                user_markdown:
                  `> **Tip Hemat Kuota (Konteks ~${kTok}K):** Kumpulkan revisi/pertanyaan kecil ` +
                  'dalam 1 pesan bernomor, atau pakai `/btw <pertanyaan>` untuk tanya sampingan ' +
                  'tanpa menambah beban chat utama.'
              }
            }
          }
        ]
      };
    }
  }

  return {};
}

async function main() {
  try {
    const raw = (await readStdin(250)).replace(/^\uFEFF/, '').trim();
    if (!raw) return emit({});
    const payload = JSON.parse(raw);
    if (!payload || typeof payload !== 'object') return emit({});

    if (isSubagentPayload(payload)) return emit({});

    if (payload.hookEventName === 'SessionStart') {
      return emit(handleSessionStart(payload));
    }
    if (payload.hookEventName === 'PreInvocation') {
      return emit(handlePreInvocation(payload));
    }
    return emit({});
  } catch {
    return emit({});
  }
}

await main();
