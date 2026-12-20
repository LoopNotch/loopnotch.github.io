/*
 * LoopNotch field study, independent summary for already selected session files.
 * Run locally with a trusted LoopNotch v0.5.0 dist/loopnotch-engine.cjs.
 * Usage: node aggregate.cjs folder-of-session-files
 * Supply one complete JSON or JSONL export per file. No database or recursive scan.
 * This script prints counts only. Never publish output for a sensitive small sample.
 */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const engine = require('./dist/loopnotch-engine.cjs');
const seen = new Set();
const total = Object.create(null);
const inc = (k,n=1) => { total[k] = (total[k] || 0) + n; };
const cap = 32 * 1024 * 1024;
function processFile(file){
  const st=fs.lstatSync(file);
  if (!st.isFile() || st.size>cap) {inc('unsupportedFile'); return;}
  const text=fs.readFileSync(file,'utf8');
  const ext=path.extname(file);
  const p=engine.parseBatch([{name:'log'+ext,size:st.size,text}],'en');
  const ids=new Set(p.events.map(x=>x.sessionId));
  if (ids.size!==1) {inc('withoutSingleSession');return;}
  const id=p.events[0].sessionId;
  if(seen.has(id)) {inc('duplicateSession');return;}
  seen.add(id);
  const report=engine.analyze(p.events,false);
  const findings=engine.evaluateReviewFindings(report,{externalCandidates:p.externalCandidates});
  const buckets=new Map(),events=new Set();
  for(const x of p.events) {
    const key=JSON.stringify([x.agent,x.sessionIdSource==='explicit'?x.sessionId:'',x.callId||x.sessionId,x.startedAt,x.cmd,x.cwd]);
    if(events.has(key))continue;
    events.add(key);
    const group=JSON.stringify([x.cwd||x.sessionId,x.cmd]);
    if(!buckets.has(group))buckets.set(group,[]);
    buckets.get(group).push(x);
  }
  if(events.size!==report.totalRuns||buckets.size!==report.groups.length)throw Error();
  inc('sessions');inc('runs',events.size);inc('groups',buckets.size);
  const clean=p.diagnostics[0].status==='ok';
  if(clean)inc('sessionsOK');
  let repeated=false, cd=false, checks=false, chain=false;
  for (const runs of buckets.values()){
    const s=runs.map(x=>x.status);
    if(runs.length>1){
      repeated=true; inc('repeatedGroups');
      if(s.every(z=>z==='ok'))inc('allPassed');
      else if(s.includes('error'))inc('anyError');
      else inc('remaining');
      const failures=runs.filter(x=>x.status==='error' && x.output && !x.outputTruncated && !x.outputTooLarge && x.output.length<=100000);
      if(failures.length>=2){
        inc('comparableErrorGroups');
        if(new Set(failures.map(x=>x.output)).size<failures.length)inc('exactOutputGroups');
      }
    }
    const cmd=runs[0].cmd;
    if(engine.isVerificationCommand(cmd)){
      inc('checkRuns',runs.length);inc('checkGroups');checks=true;
    }else{
      const tail=cmd.replace(/^cd\s+[a-zA-Z0-9._\/~+-]+\s*&&\s*/,'');
      if(tail!==cmd&&engine.isVerificationCommand(tail)){
        inc('afterCd',runs.length);cd=true;
      }
      if(/^[^\n;&|<>\x60"']+(?:\s*&&\s*[^\n;&|<>\x60"']+)+$/.test(cmd)&&cmd.split('&&').some(t=>engine.isVerificationCommand(t.trim()))){
        inc('chainCandidates',runs.length);chain=true;
        if(clean)inc('chainCandidatesOK',runs.length);
        if(/^[a-zA-Z0-9._\/~+,:=@ -]+(?:&&[a-zA-Z0-9._\/~+,:=@ -]+)+$/.test(cmd))inc('chainRestricted',runs.length);
        if(engine.isVerificationCommand(cmd.split('&&').at(-1).trim()))inc('chainLast',runs.length);
        if(s.includes('ok'))inc('chainOKEvents',s.filter(z=>z==='ok').length);
      }
    }
  }
  if(cd)inc('cdSessions');
  if(checks)inc('sessionsWithChecks');
  if(chain)inc('chainSessions');
  if(chain&&!checks)inc('chainOnlySessions');
  if(repeated){inc('sessionsWithRepeat');if(clean)inc('sessionsWithRepeatOK');}
  for(const g of report.groups){
    if(g.hasAmbiguousOrder||g.last.status!=='ok')continue;
    const rules=findings.byGroupNumber[g.number]||[];
    if(g.failCount){
      inc('endedGreenAfterError');
      if(g.isVerificationCheck)inc('greenAfterErrorChecks');
      if(rules.some(v=>v.ruleId.startsWith('LN-R01')&&v.status==='insufficient_data'))inc('branchUnclear');
      if(g.recoveryBranchComparison==='different')inc('different');
      if(g.recoveryBranchComparison==='same')inc('same');
    }
    if(!g.isVerificationCheck)continue;
    inc('greenCheckGroups');
    if(rules.some(v=>v.ruleId.startsWith('LN-R02')&&v.status==='insufficient_data'))inc('greenCheckVersionUnclear');
    if(g.freshness==='version_unknown')inc('versionUnknown');
    if(g.freshness==='same_branch_commit_unknown')inc('branchOnly');
  }
}
function run(files){
  for(const f of files.sort((a,b)=>fs.statSync(b).size-fs.statSync(a).size || a.localeCompare(b,'en')))processFile(f);
  return total;
}
module.exports=run;
if(require.main===module){
  try{
    if(process.argv.length!==3)throw Error();
    const dir=process.argv[2];
    const files=fs.readdirSync(dir).filter(x=>/\.jsonl?$/.test(x)).map(x=>path.join(dir,x));
    console.log(JSON.stringify(run(files)));
  }catch{console.error('Cannot complete local analysis. Check file formats and input directory.');process.exitCode=1;}
}
