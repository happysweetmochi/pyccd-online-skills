#!/usr/bin/env node
// Standalone direct Streamable HTTP MCP client for PyCCD Online Knowledge Base (Antigravity Global Skill).
// Protocol: QF-ENROLL-KS-V1 + QF-SIG-KS-V1 (Ed25519), zero third-party deps, NO local MCP server, NO usage-pool key.
import { createHash, createPrivateKey, generateKeyPairSync, randomBytes, sign } from 'node:crypto'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import os from 'node:os'
import { dirname, join } from 'node:path'

const DEFAULT_BASE_URL = process.env.PYCCD_KNOWLEDGE_BASE_URL || 'https://qianfan.43-164-130-42.sslip.io'
const DEFAULT_KEY_PATH =
  process.env.AGY_KNOWLEDGE_KEY_PATH ||
  join(os.homedir(), '.gemini', 'config', 'knowledge-auth', 'agy-knowledge-key.json')
const MCP_PROTOCOL_VERSION = '2025-03-26'
const EMPTY_BODY_SHA256 = 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855'

function sha256Hex(buf) {
  return createHash('sha256').update(buf).digest('hex')
}

function canonicalEnroll({ challengeId, challenge, nameDisplay, nameKey, publicKey }) {
  return `QF-ENROLL-KS-V1\nknowledge\n${challengeId}\n${challenge}\n${nameDisplay}\n${nameKey}\n${publicKey}\n`
}

function canonicalSig({ keyId, method, requestTarget, timestamp, nonce, bodySha256Hex }) {
  return `QF-SIG-KS-V1\n${keyId}\n${method.toUpperCase()}\n${requestTarget}\n${timestamp}\n${nonce}\n${bodySha256Hex}\n`
}

function generateNonce() {
  return `n${randomBytes(18).toString('base64url')}`
}

function normalizeBase(u) {
  return String(u || DEFAULT_BASE_URL).replace(/\/+$/, '')
}

function httpError(status, text) {
  let code = ''
  let msg = ''
  try {
    const j = JSON.parse(text)
    code = j?.error?.code || j?.code || ''
    msg = j?.error?.message || j?.message || ''
  } catch {
    msg = String(text || '').slice(0, 240)
  }
  const err = new Error(`HTTP ${status} (${[code, msg].filter(Boolean).join(': ') || 'error'})`)
  err.httpStatus = status
  err.errorCode = code
  return err
}

function parseMcpBody(rawText, contentType) {
  const ct = String(contentType || '').toLowerCase()
  const trimmed = String(rawText || '').trim()
  if (!trimmed) return null
  if (ct.includes('text/event-stream') || trimmed.startsWith('event:') || trimmed.startsWith('data:')) {
    const lines = trimmed
      .split(/\r?\n/)
      .filter((l) => l.startsWith('data:'))
      .map((l) => l.slice(5).trim())
      .filter(Boolean)
    for (let i = lines.length - 1; i >= 0; i--) {
      try {
        return JSON.parse(lines[i])
      } catch {
        // continue
      }
    }
    throw new Error('Failed to parse Streamable HTTP SSE MCP response')
  }
  return JSON.parse(trimmed)
}

async function loadOrEnrollKey(baseUrl, keyPath) {
  const base = normalizeBase(baseUrl)
  try {
    const raw = await readFile(keyPath, 'utf8')
    const rec = JSON.parse(raw)
    if (
      rec &&
      rec.purpose === 'knowledge' &&
      rec.keyId?.startsWith('ksk_') &&
      rec.apiKey?.startsWith('skk-') &&
      rec.privateKeyPem &&
      normalizeBase(rec.baseUrl) === base
    ) {
      return rec
    }
  } catch {
    // Enroll a fresh independent knowledge key
  }

  const host = String(os.hostname() || 'win').replace(/[^A-Za-z0-9-]/g, '').slice(0, 16) || 'win'
  const displayName = `antigravity-kb-${host}-${randomBytes(3).toString('hex')}`
  const { publicKey, privateKey } = generateKeyPairSync('ed25519')
  const publicKeyB64 = publicKey.export({ format: 'jwk' }).x
  const privateKeyPem = privateKey.export({ format: 'pem', type: 'pkcs8' }).toString()

  const chRes = await fetch(`${base}/v1/knowledge/enrollment/challenges`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: displayName, public_key: publicKeyB64, storage_claim: 'software' })
  })
  const chText = await chRes.text()
  if (chRes.status !== 200) throw httpError(chRes.status, chText)
  const ch = JSON.parse(chText)
  if (ch.purpose !== 'knowledge' || ch.public_key !== publicKeyB64) {
    throw new Error('Enrollment challenge purpose/public_key mismatch')
  }

  const canonical = canonicalEnroll({
    challengeId: ch.challenge_id,
    challenge: ch.challenge,
    nameDisplay: ch.name_display,
    nameKey: ch.name_key,
    publicKey: ch.public_key
  })
  if (sha256Hex(Buffer.from(canonical, 'utf8')) !== ch.canonical_sha256) {
    throw new Error('Enrollment canonical_sha256 mismatch — aborted per stop rule')
  }
  const signature = sign(null, Buffer.from(canonical, 'utf8'), privateKey).toString('base64url')

  const regRes = await fetch(`${base}/v1/knowledge/enrollment/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      challenge_id: ch.challenge_id,
      name: displayName,
      public_key: publicKeyB64,
      signature
    })
  })
  const regText = await regRes.text()
  if (regRes.status !== 201) throw httpError(regRes.status, regText)
  const reg = JSON.parse(regText)
  if (reg.purpose !== 'knowledge' || !reg.key_id?.startsWith('ksk_') || !reg.api_key?.startsWith('skk-')) {
    throw new Error('Enrollment response missing valid ksk_/skk- knowledge credential')
  }

  const record = {
    version: 1,
    purpose: 'knowledge',
    baseUrl: base,
    name: displayName,
    nameDisplay: ch.name_display,
    nameKey: ch.name_key,
    keyId: reg.key_id,
    apiKey: reg.api_key,
    publicKeyB64,
    privateKeyPem,
    enrolledAt: new Date().toISOString()
  }
  await mkdir(dirname(keyPath), { recursive: true })
  await writeFile(keyPath, JSON.stringify(record, null, 2) + '\n', { encoding: 'utf8', mode: 0o600 })
  return record
}

async function signedFetch(rec, privateKeyObj, { method, target = '/mcp', bodyBuffer = null, extraHeaders = {} }) {
  const hasBody = bodyBuffer && bodyBuffer.length > 0
  const bodySha256Hex = hasBody ? sha256Hex(bodyBuffer) : EMPTY_BODY_SHA256
  const timestamp = String(Math.floor(Date.now() / 1000))
  const nonce = generateNonce()
  const canonical = canonicalSig({
    keyId: rec.keyId,
    method,
    requestTarget: target,
    timestamp,
    nonce,
    bodySha256Hex
  })
  const signature = sign(null, Buffer.from(canonical, 'utf8'), privateKeyObj).toString('base64url')
  return fetch(`${rec.baseUrl}${target}`, {
    method,
    headers: {
      Authorization: `Bearer ${rec.apiKey}`,
      'X-Signature-Key-Id': rec.keyId,
      'X-Signature-Timestamp': timestamp,
      'X-Signature-Nonce': nonce,
      'X-Signature': signature,
      ...extraHeaders
    },
    body: hasBody ? bodyBuffer : undefined
  })
}

async function withMcpSession(baseUrl, keyPath, fn) {
  const rec = await loadOrEnrollKey(baseUrl, keyPath)
  const privateKeyObj = createPrivateKey(rec.privateKeyPem)
  let seq = 1

  const initBody = Buffer.from(
    JSON.stringify({
      jsonrpc: '2.0',
      id: seq++,
      method: 'initialize',
      params: {
        protocolVersion: MCP_PROTOCOL_VERSION,
        capabilities: {},
        clientInfo: { name: 'antigravity-knowledge-client', version: '1.0.0' }
      }
    }),
    'utf8'
  )
  const initRes = await signedFetch(rec, privateKeyObj, {
    method: 'POST',
    bodyBuffer: initBody,
    extraHeaders: {
      'Content-Type': 'application/json',
      Accept: 'application/json, text/event-stream'
    }
  })
  const initRaw = await initRes.text()
  if (initRes.status !== 200) throw httpError(initRes.status, initRaw)
  const sessionId = initRes.headers.get('mcp-session-id')
  if (!sessionId) throw new Error('Missing Mcp-Session-Id header from initialize')
  const initRpc = parseMcpBody(initRaw, initRes.headers.get('content-type'))
  if (initRpc?.error) throw new Error(`initialize error: ${initRpc.error.message}`)
  const serverInfo = initRpc?.result?.serverInfo || {}
  if (!initRpc?.result) {
    throw new Error('Missing MCP initialize result')
  }

  const notifyBody = Buffer.from(JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' }), 'utf8')
  const notifyRes = await signedFetch(rec, privateKeyObj, {
    method: 'POST',
    bodyBuffer: notifyBody,
    extraHeaders: {
      'Content-Type': 'application/json',
      Accept: 'application/json, text/event-stream',
      'Mcp-Session-Id': sessionId,
      'MCP-Protocol-Version': MCP_PROTOCOL_VERSION
    }
  })
  if (notifyRes.status !== 202) throw httpError(notifyRes.status, await notifyRes.text())

  const callRpc = async (method, params) => {
    const payload = Buffer.from(
      JSON.stringify({ jsonrpc: '2.0', id: seq++, method, ...(params !== undefined ? { params } : {}) }),
      'utf8'
    )
    const res = await signedFetch(rec, privateKeyObj, {
      method: 'POST',
      bodyBuffer: payload,
      extraHeaders: {
        'Content-Type': 'application/json',
        Accept: 'application/json, text/event-stream',
        'Mcp-Session-Id': sessionId,
        'MCP-Protocol-Version': MCP_PROTOCOL_VERSION
      }
    })
    const text = await res.text()
    if (res.status !== 200) throw httpError(res.status, text)
    const parsed = parseMcpBody(text, res.headers.get('content-type'))
    if (parsed?.error) throw new Error(`MCP ${method} error (${parsed.error.code}): ${parsed.error.message}`)
    return parsed?.result
  }

  const callTool = async (name, args = {}) => {
    const clean = {}
    for (const [k, v] of Object.entries(args || {})) {
      if (v !== undefined && v !== null && v !== '') clean[k] = v
    }
    const result = await callRpc('tools/call', { name, arguments: clean })
    const text = result?.content?.filter(part => typeof part.text === 'string').map(part => part.text).join('\n') || JSON.stringify(result?.structuredContent ?? result ?? {})
    if (result?.isError) throw new Error(`Tool ${name} returned isError=true: ${text}`)
    return text
  }

  try {
    return await fn({ rec, serverInfo, sessionId, callRpc, callTool })
  } finally {
    await signedFetch(rec, privateKeyObj, {
      method: 'DELETE',
      bodyBuffer: null,
      extraHeaders: {
        'Mcp-Session-Id': sessionId,
        'MCP-Protocol-Version': MCP_PROTOCOL_VERSION
      }
    }).catch(() => {})
  }
}

function parseCliArgs(argv) {
  const [cmd = 'verify', ...rest] = argv
  const opts = {}
  for (let i = 0; i < rest.length; i++) {
    const a = rest[i]
    if (a.startsWith('--')) {
      const k = a.slice(2)
      const next = rest[i + 1]
      if (next !== undefined && !next.startsWith('--')) {
        opts[k] = next
        i++
      } else {
        opts[k] = 'true'
      }
    }
  }
  return { cmd, opts }
}

const { cmd, opts } = parseCliArgs(process.argv.slice(2))
const baseUrl = opts.base || DEFAULT_BASE_URL
const keyPath = opts.key || DEFAULT_KEY_PATH

try {
  if (cmd === 'enroll') {
    const rec = await loadOrEnrollKey(baseUrl, keyPath)
    console.log(
      JSON.stringify(
        { ok: true, purpose: rec.purpose, keyId: rec.keyId, nameDisplay: rec.nameDisplay, baseUrl: rec.baseUrl },
        null,
        2
      )
    )
  } else if (cmd === 'verify') {
    await withMcpSession(baseUrl, keyPath, async ({ rec, serverInfo, callRpc, callTool }) => {
      const toolsRes = await callRpc('tools/list')
      const toolNames = (toolsRes?.tools || []).map((t) => t.name)
      const listRaw = await callTool('skill_list', { limit: 10 })
      const listData = JSON.parse(listRaw)
      const first = listData.skills?.[0]
      const q = first?.keywords?.[0] || first?.skill_id || 'example'
      const searchRaw = await callTool('skill_search', { q, revision: listData.revision, mode: 'lexical', limit: 5 })
      const searchData = JSON.parse(searchRaw)
      let readSummary = null
      if (first?.skill_id) {
        const readRaw = await callTool('skill_read', {
          skill_id: first.skill_id,
          revision: listData.revision,
          max_chars: 400
        })
        const readData = JSON.parse(readRaw)
        readSummary = {
          skill_id: readData.skill_id,
          file: readData.file,
          revision: readData.revision,
          textLength: readData.text?.length || 0
        }
      }
      console.log(
        JSON.stringify(
          {
            ok: true,
            keyId: rec.keyId,
            nameDisplay: rec.nameDisplay,
            serverInfo,
            tools: toolNames,
            revision: listData.revision,
            skillCount: listData.skills?.length || 0,
            searchHits: searchData.results?.length || 0,
            readSummary
          },
          null,
          2
        )
      )
    })
  } else if (cmd === 'list') {
    const args = {
      domain: opts.domain,
      severity: opts.severity,
      limit: opts.limit ? Number(opts.limit) : undefined,
      cursor: opts.cursor,
      revision: opts.revision
    }
    const text = await withMcpSession(baseUrl, keyPath, ({ callTool }) => callTool('skill_list', args))
    console.log(text)
  } else if (cmd === 'search') {
    if (!opts.q) throw new Error('Missing required --q <keywords>')
    const args = {
      q: opts.q,
      domain: opts.domain,
      severity: opts.severity,
      limit: opts.limit ? Number(opts.limit) : undefined,
      cursor: opts.cursor,
      revision: opts.revision,
      mode: opts.mode || 'lexical'
    }
    const text = await withMcpSession(baseUrl, keyPath, ({ callTool }) => callTool('skill_search', args))
    console.log(text)
  } else if (cmd === 'read') {
    const skillId = opts['skill-id'] || opts.skill_id
    if (!skillId) throw new Error('Missing required --skill-id <id>')
    const args = {
      skill_id: skillId,
      file: opts.file,
      section: opts.section,
      max_chars: opts['max-chars'] ? Number(opts['max-chars']) : undefined,
      offset: opts.offset ? Number(opts.offset) : undefined,
      revision: opts.revision
    }
    const text = await withMcpSession(baseUrl, keyPath, ({ callTool }) => callTool('skill_read', args))
    console.log(text)
  } else {
    throw new Error(`Unknown command: ${cmd}. Supported: enroll | verify | list | search | read`)
  }
} catch (err) {
  console.error(`[pyccd-online-knowledge] ${err.message}`)
  process.exit(1)
}
