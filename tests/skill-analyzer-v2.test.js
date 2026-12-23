// Run: node tests/skill-analyzer-v2.test.js (Node.js 18+)
// Synthetic fixtures; no network, credentials or real candidate data.
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
const w=JSON.parse(fs.readFileSync(path.join(__dirname,'../Skill-Analyzer-v2-PUBLIC.json'),'utf8'));
const node=name=>w.nodes.find(n=>n.name===name);
function run(name,input,lookup={}) {
 return new Function('$input','$','$runIndex',node(name).parameters.jsCode)(
 {all:()=>input,first:()=>input[0]},s=>({isExecuted:!!lookup[s],all:()=>lookup[s],first:()=>lookup[s]?.[0]}),0);
}
const names=new Set(w.nodes.map(n=>n.name));
for(const [k,o] of Object.entries(w.connections)){
 assert(names.has(k),k);for(const v of Object.values(o))for(const a of v)for(const x of a)assert(names.has(x.node),x.node);
}
for(const n of w.nodes.filter(x=>x.type==='n8n-nodes-base.code')) new Function('$input','$','$runIndex',n.parameters.jsCode);
const A={job_title:'Junior Data Analyst',job_url:'https://example.com/job/1',job_description:"Required: Python 3 and SQL. PowerBI training is included. Bachelor's degree. Relevant projects preferred.",cv_text:'B.A. Information Systems\nPython, SQL\nBuilt BI dashboards for a portfolio project.',candidate_email:'candidate@example.com'};
const B={...A,job_url:'https://example.com/job/2',job_description:'Required Python and Power BI. Relevant projects preferred.'};
const source=[{json:A},{json:B}];
const ai=o=>({json:{text:JSON.stringify(o)}});
const ev=(skill,quote,category)=>({skill,quote,category});
const results=run('Code in JavaScript2',[ai({job_url:A.job_url,skill_evidence:[ev('Python 3','Python 3','required'),ev('SQL','SQL','required'),ev('PowerBI','PowerBI','training'),ev('Excel','Excel','required'),ev('Tableau','SQL','required')]}),ai({job_url:B.job_url,skill_evidence:[ev('Python','Python','required'),ev('Power BI','Power BI','required')]}),{json:{text:'broken'}}],{'Normalize Google Jobs results':source});
const valid=results.filter(i=>!i.json.validation_error),errs=results.filter(i=>i.json.validation_error);
assert.equal(valid.length,2);assert.equal(errs.length,2);assert.equal(valid[0].json.skill_evidence.length,3);assert(!valid[0].json.required_skills.includes('excel'));assert(!valid[0].json.required_skills.includes('tableau'));
const stats=run('Code in JavaScript4',valid);
assert.equal(stats.find(x=>x.json.skill==='python').json.count,2);
assert.equal(stats.find(x=>x.json.skill==='power bi').json.missing_count,2);
const top=run('Select top skill gaps',stats,{'Edit Fields2':valid});
assert.equal(top[0].json.hot_skills.length,3);assert.equal(top[0].json.skills.length,1);
const m={job_url:A.job_url,education_score:80,education_cv_quote:'B.A. Information Systems',projects_score:90,projects_cv_quote:'Built BI dashboards for a portfolio project.',overall_suitability_score:85,overall_cv_quote:'Python, SQL',mandatory_checks:[{requirement:'degree',job_quote:"Bachelor's degree",status:'met',cv_quote:'B.A. Information Systems'}],junior_friendly:true,recommendation:'מומלץ',reasoning:'ידע מתאים'};
const lookup={'Edit Fields2':valid};
const match=run('Code in JavaScript3',[ai(m)],lookup)[0].json;
assert.equal(match.match_score,93);assert.equal(match.mandatory_requirements_met,true);assert.equal(match.match_evidence.skills.length,3);
assert.equal(run('Code in JavaScript3',[ai({...m,education_cv_quote:'Made up qualification'})],lookup)[0].json.validation_error,true);
assert.equal(run('Code in JavaScript3',[ai({...m,mandatory_checks:[{...m.mandatory_checks[0],cv_quote:'Not in CV'}]})],lookup)[0].json.mandatory_requirements_met,null);
assert.equal(run('Code in JavaScript3',[ai({...m,mandatory_checks:[{requirement:'Python',job_quote:'Python 3',status:'contradicted',cv_quote:'Python, SQL'}]})],lookup)[0].json.mandatory_requirements_met,null);
const p={plans:[{skill:'power bi',learning_plan:'ללמוד מודל נתונים',mini_project:'דשבורד מכירות שלם',resources:['https://learn.microsoft.com/power-bi/']}],weekly_task:{title:'בניית מדד',estimated_minutes:90,deliverable:'מדד אחד וטבלה עם חמישה ערכים',success_criteria:'בדיקת חמישה ערכים מול המקור'}};
const roadmap=run('Parse learning roadmap',[ai(p)],{'Select top skill gaps':top});
assert.equal(roadmap[0].json.weekly_task.estimated_minutes,90);
assert.equal(run('Parse learning roadmap',[{json:{text:'broken'}}],{'Select top skill gaps':top})[0].json.validation_error,true);
assert.equal(run('Parse learning roadmap',[ai({...p,weekly_task:{...p.weekly_task,estimated_minutes:0}})],{'Select top skill gaps':top})[0].json.validation_error,true);
const report=run('Compose weekly report',roadmap);
assert(report[0].json.report_html.includes('dir="rtl"'));assert(report[0].json.report_html.includes('90 דקות'));
assert.equal(run('Skip already sent weekly report',[{json:{delivery_status:'SENT'}}],{'Compose weekly report':report}).length,0);
assert.equal(run('Skip already sent weekly report',[{json:{}}],{'Compose weekly report':report}).length,1);
assert.throws(()=>run('Code in JavaScript4',[valid[0],{json:{...valid[1].json,candidate_email:'other@example.com'}}]),/Mixed/);
const none=[{json:{...top[0].json,skills:[]}}];
const noGaps=run('Parse learning roadmap',[ai({...p,plans:[]})],{'Select top skill gaps':none});
assert.equal(noGaps[0].json.has_plan,false);assert(run('Compose weekly report',noGaps)[0].json.report_html.includes('לא זוהו פערים'));
const structuredJob={title:'Junior Data Analyst',job_id:'a',description:'Required SQL and Python. Build reports and monitor metrics for the business analytics team.',location:'Tel Aviv, Israel',apply_options:[{link:'https://example.com/job/1'}]};
assert.equal(run('Normalize Google Jobs results',[{json:{jobs_results:[structuredJob,structuredJob,{...structuredJob,job_id:'x',location:'Boston, USA'}]}}]).length,1);
assert.equal(run('Normalize Google Jobs results',[{json:{jobs_results:[]}}])[0].json.search_fallback,true);
const posting={'@type':'JobPosting',title:'Junior Data Analyst',description:structuredJob.description,jobLocation:{address:{addressCountry:'IL'}}};
const page=p=>({json:{body:'<script type="application/ld+json">'+JSON.stringify(p)+'</script>'},pairedItem:{item:0}});
const normalized=run('Normalize fallback job postings',[page(posting)],{'Select potential individual job links':source});
assert.equal(normalized.length,1);assert.equal(normalized[0].json.job_url,A.job_url);
assert.throws(()=>run('Normalize fallback job postings',[page([posting,posting])],{'Select potential individual job links':source}),/no verifiable/);
const metaSource=[{json:{job_url:'https://jobswipe.co/jobs/junior-data-analyst-67b431a721497da8fe27f98d',job_title:'Junior Data Analyst'}}];
const metaPage={json:{statusCode:200,html:'<meta property="og:title" content="Junior Data Analyst"><meta name="description" content="Requirements: SQL and Python. Responsibilities: '+('Analyze data and build reporting dashboards. '.repeat(8))+'">'},pairedItem:{item:0}};
assert.equal(run('Normalize fallback job postings',[metaPage],{'Select potential individual job links':metaSource})[0].json.source_type,'specific_route_and_detailed_metadata');
assert.throws(()=>run('Normalize fallback job postings',[metaPage],{'Select potential individual job links':[{json:{job_url:'https://example.com/jobs/search',job_title:'Junior Data Analyst'}}]}),/no verifiable/);
console.log('PASS: structured search, duplicate and foreign location rejection, fallback selection and generic page rejection.');
console.log('PASS: graph, syntax, invalid evidence, deduplication, alias normalization, market counts, score evidence, unverified mandatory checks, malformed roadmap, task, RTL report, duplicate suppression, isolated candidates, and zero-gap case.');
