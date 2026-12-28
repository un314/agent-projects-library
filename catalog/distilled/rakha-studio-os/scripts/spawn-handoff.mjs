import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const DEFAULT_MODEL = 'gemini-4-neon-xhigh';

function printHelp() {
  process.stdout.write(
    [
      'spawn-handoff.mjs - Create a fresh Antigravity conversation with a 1-shot brief',
      '',
      'Usage:',
      '  node spawn-handoff.mjs --title "<Room Title>" --brief-file <path> [options]',
      '  node spawn-handoff.mjs --title "<Room Title>" --brief "<text>" [options]',
      '  cat brief.md | node spawn-handoff.mjs --title "<Room Title>"',
      '',
      'Options:',
      '  --title <str>         Conversation title',
      '  --brief-file <path>   Path to markdown/text handoff brief',
      '  --brief <str>         Inline handoff brief string',
      `  --model <str>         Model ID or tier alias (default: "${DEFAULT_MODEL}", auto-fallback: "pro")`,
      '  --project-id <id>     Target Antigravity projectId override (default: $ANTIGRAVITY_PROJECT_ID)',
      '  --tags <csv>          Comma-separated tags (default: "handoff,rakha-studio-os")',
      '  --no-parent-footer    Omit the Parent Conversation Fallback section',
      '  -h, --help            Show this help message and exit'
    ].join('\n') + '\n'
  );
}

function parseArgs(argv) {
  const out = {
    help: false,
    title: '',
    briefFile: '',
    brief: '',
    model: DEFAULT_MODEL,
    projectId: '',
    tags: ['handoff', 'rakha-studio-os'],
    parentFooter: true
  };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') {
      out.help = true;
    } else if (arg === '--title' && argv[i + 1] !== undefined) {
      out.title = argv[++i];
    } else if (arg === '--brief-file' && argv[i + 1] !== undefined) {
      out.briefFile = argv[++i];
    } else if (arg === '--brief' && argv[i + 1] !== undefined) {
      out.brief = argv[++i];
    } else if (arg === '--model' && argv[i + 1] !== undefined) {
      out.model = argv[++i];
    } else if (arg === '--project-id' && argv[i + 1] !== undefined) {
      out.projectId = argv[++i];
    } else if (arg === '--tags' && argv[i + 1] !== undefined) {
      out.tags = argv[++i]
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
    } else if (arg === '--no-parent-footer') {
      out.parentFooter = false;
    }
  }
  return out;
}

async function readStdinAll() {
  if (process.stdin.isTTY) return '';
  return new Promise((resolve) => {
    let data = '';
    const timer = setTimeout(() => resolve(data), 500);
    process.stdin.setEncoding('utf8');
    process.stdin.on('data', (c) => {
      data += c;
    });
    process.stdin.on('end', () => {
      clearTimeout(timer);
      resolve(data);
    });
    process.stdin.on('error', () => {
      clearTimeout(timer);
      resolve(data);
    });
  });
}

function normalizeUrlAddress(rawAddr) {
  const trimmed = String(rawAddr || '').trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed.replace(/\/+$/, '');
  }
  return `http://${trimmed.replace(/\/+$/, '')}`;
}

async function createConversation({ baseUrl, csrfToken, projectId, title, model, tags, text }) {
  const body = {
    ...(projectId ? { projectId } : {}),
    ...(title ? { title } : {}),
    ...(model ? { model } : {}),
    ...(Array.isArray(tags) && tags.length > 0 ? { tags } : {}),
    prompt: [{ text }]
  };

  const res = await fetch(`${baseUrl}/product.v1.ConversationService/CreateConversation`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Connect-Protocol-Version': '1',
      'x-antigravity-csrf-token': csrfToken
    },
    body: JSON.stringify(body)
  });

  const rawText = await res.text();
  let json = null;
  try {
    json = rawText ? JSON.parse(rawText) : null;
  } catch {}

  return { ok: res.ok, status: res.status, json, rawText };
}

function isModelError(status, rawText, json) {
  const msg = `${json?.message || ''} ${json?.code || ''} ${rawText || ''}`.toLowerCase();
  if (status === 400 && /model|tier|invalid_argument|unknown|unsupported|not found/.test(msg)) {
    return true;
  }
  return /unknown model|invalid model|unsupported model/.test(msg);
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    printHelp();
    return;
  }
  const lsAddress = normalizeUrlAddress(process.env.ANTIGRAVITY_LS_ADDRESS);
  const csrfToken = String(process.env.ANTIGRAVITY_CSRF_TOKEN || '').trim();
  const envProjectId = String(process.env.ANTIGRAVITY_PROJECT_ID || '').trim();
  const argProjectId = String(args.projectId || '').trim();
  const projectId = argProjectId || envProjectId;
  const projectIdSource = argProjectId ? 'flag' : envProjectId ? 'env' : 'none';
  const sourceConversationId = String(process.env.ANTIGRAVITY_CONVERSATION_ID || '').trim();

  if (!lsAddress || !csrfToken) {
    process.stdout.write(
      JSON.stringify({
        ok: false,
        status: 0,
        error: 'Missing ANTIGRAVITY_LS_ADDRESS or ANTIGRAVITY_CSRF_TOKEN in environment.'
      }) + '\n'
    );
    process.exit(1);
  }

  let brief = args.brief;
  if (!brief && args.briefFile) {
    brief = fs.readFileSync(path.resolve(args.briefFile), 'utf8').replace(/^\uFEFF/, '');
  }
  if (!brief) {
    brief = (await readStdinAll()).replace(/^\uFEFF/, '');
  }
  brief = String(brief || '').trim();

  if (!brief) {
    process.stdout.write(
      JSON.stringify({
        ok: false,
        status: 0,
        error: 'Empty brief: pass --brief-file, --brief, or pipe text via stdin.'
      }) + '\n'
    );
    process.exit(1);
  }

  let finalBrief = brief;
  if (
    args.parentFooter &&
    sourceConversationId &&
    !/##\s*Parent Conversation Fallback/i.test(finalBrief)
  ) {
    const transcriptUri = path
      .join(
        os.homedir(),
        '.gemini',
        'antigravity',
        'brain',
        sourceConversationId,
        '.system_generated',
        'logs',
        'transcript.jsonl'
      )
      .replace(/\\/g, '/');
    finalBrief +=
      `\n\n## Parent Conversation Fallback\n` +
      `- Source conversation ID: \`${sourceConversationId}\`\n` +
      `- Transcript log (read specific lines ONLY on demand if a minor wording/detail is missing from \`AGENTS.md\`, \`PROJECT_STATE.md\`, or this brief): \`${transcriptUri}\`\n`;
  }

  let modelUsed = args.model || DEFAULT_MODEL;
  let modelFallbackUsed = false;
  let result = await createConversation({
    baseUrl: lsAddress,
    csrfToken,
    projectId,
    title: args.title,
    model: modelUsed,
    tags: args.tags,
    text: finalBrief
  });

  if (!result.ok && modelUsed !== 'pro' && isModelError(result.status, result.rawText, result.json)) {
    modelUsed = 'pro';
    modelFallbackUsed = true;
    result = await createConversation({
      baseUrl: lsAddress,
      csrfToken,
      projectId,
      title: args.title,
      model: modelUsed,
      tags: args.tags,
      text: finalBrief
    });
  }

  if (!result.ok) {
    process.stdout.write(
      JSON.stringify({
        ok: false,
        status: result.status,
        error: result.json?.message || result.rawText || `HTTP ${result.status}`
      }) + '\n'
    );
    process.exit(1);
  }

  const convo = result.json?.conversation || {};
  const conversationId = convo.id || '';
  const finalTitle = convo.annotations?.title || args.title || 'New Handoff Chat';

  process.stdout.write(
    JSON.stringify({
      ok: true,
      conversationId,
      link: `[Buka Chat Baru: ${finalTitle}](conversation://${conversationId})`,
      title: finalTitle,
      projectId: convo.metadata?.projectId || projectId || '',
      projectIdSource,
      modelUsed,
      modelFallbackUsed
    }) + '\n'
  );
}

main().catch((err) => {
  process.stdout.write(
    JSON.stringify({
      ok: false,
      status: 0,
      error: err?.message || String(err)
    }) + '\n'
  );
  process.exit(1);
});
