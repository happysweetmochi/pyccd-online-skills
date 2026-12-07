import test from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { generateKeyPairSync } from 'node:crypto'
import { mkdtempSync, writeFileSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const script = fileURLToPath(new URL('./pyccd-online-knowledge/scripts/knowledge_mcp_client.mjs', import.meta.url))
const base = 'https://test.invalid'
const privateKeyPem = generateKeyPairSync('ed25519').privateKey.export({type:'pkcs8',format:'pem'})
const valid = JSON.stringify({purpose:'knowledge',keyId:'ksk_test',apiKey:'skk-test',privateKeyPem,baseUrl:base})
function run(key, hits, text, cmd='verify') {
  const dir = mkdtempSync(join(tmpdir(),'knowledge-test-'))
  const path = join(dir,'key.json')
  try {
    if (key) writeFileSync(path,key)
    const mock = `globalThis.fetch = async (url, init) => {
      if (!String(url).endsWith('/mcp')) throw Error('unexpected registration')
      if (init.method === 'DELETE') return new Response(null,{status:204})
      const {method,params} = JSON.parse(init.body)
      if (method === 'initialize') return Response.json({result:{}},{headers:{'Mcp-Session-Id':'test'}})
      if (method === 'notifications/initialized') return new Response(null,{status:202})
      if (method !== 'tools/call' || 'revision' in params.arguments) throw Error('unexpected call')
      const data = params.name === 'skill_search' ? {results:${JSON.stringify(hits)}} :
        {skill_id:params.arguments.skill_id,text:${JSON.stringify(text)}}
      return Response.json({result:{content:[{type:'text',text:JSON.stringify(data)}]}})
    }`
    const p = spawnSync(process.execPath,['--import','data:text/javascript,'+encodeURIComponent(mock),script,cmd,'--base',base,'--key',path],{encoding:'utf8'})
    assert.doesNotMatch(p.stderr,/unexpected registration/)
    if (key) assert.equal(readFileSync(path,'utf8'),key)
    return p
  } finally {
    rmSync(dir,{recursive:true,force:true})
  }
}
const hits=[{skill_id:'sample',title:'标题'}]
const header='---\r\ntitle: 标题\r\n---\r\n# 标题\r\n'
test('read the search hit without pinning a snapshot',()=>{
  const p=run(valid,hits,header+'正文')
  assert.equal(p.status,0,p.stderr)
  assert.equal(JSON.parse(p.stdout).excerpt,'正文')
})
test('no hit or metadata alone is not success',()=>{
  assert.match(run(valid,[],'').stderr,/没有命中/)
  assert.match(run(valid,hits,header).stderr,/非空正文/)
})
test('missing and damaged credentials never trigger automatic enrollment',()=>{
  assert.match(run(null,[],'').stderr,/未找到知识凭据/)
  assert.match(run('{',[],'','enroll').stderr,/格式损坏/)
  assert.equal(run(valid,[],'','enroll').status,0)
})
