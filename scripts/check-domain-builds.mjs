import {execFileSync} from 'node:child_process';
import {mkdir,writeFile,cp} from 'node:fs/promises';
import assert from 'node:assert/strict';
const folder='artifacts/domain-phase-c';
await mkdir(folder,{recursive:true});
const cases=[
  {name:'legacy-review',base:'/Ez-Kyosk-SEO',site:'',flag:''},
  {name:'root-no-domain',base:'/',site:'',flag:'true'},
  {name:'root-default-blocked',base:'/',site:'https://www.ezkyosk.com',flag:''},
  {name:'root-invalid-blocked',base:'/',site:'https://www.ezkyosk.com',flag:'TRUE'},
  // Test-only launch simulation; this never changes the deploy workflow's false flag.
  {name:'root-indexing-test-only',base:'/',site:'https://www.ezkyosk.com',flag:'true'},
  {name:'root-prepared',base:'/',site:'https://www.ezkyosk.com',flag:'false'},
];
const results=[];
for(const config of cases) {
  const env={...process.env,ASTRO_TELEMETRY_DISABLED:'1',BASE_PATH:config.base,SITE_URL:config.site,
    PUBLIC_SEARCH_INDEXING_ENABLED:config.flag,PUBLIC_CONTACT_EMAIL:config.site?'info@ezkyosk.com':'',PUBLIC_FORM_ENDPOINT:''};
  const output=[];
  try {
    for(const args of [['node_modules/astro/bin/astro.mjs','build'],['scripts/verify-build.mjs'],['scripts/check-preservation.mjs']]) {
      output.push(execFileSync(process.execPath,args,{env,encoding:'utf8',maxBuffer:5*1024*1024}));
    }
    if(['legacy-review','root-prepared'].includes(config.name)) await cp('dist',`${folder}/${config.name}/site`,{recursive:true});
    results.push({...config,passed:true});
    console.log('PASS '+config.name);
  } catch(error) {
    output.push(error.stdout?.toString()||'',error.stderr?.toString()||'');
    await writeFile(`${folder}/${config.name}.log`,output.join('\n'));
    throw error;
  }
  await writeFile(`${folder}/${config.name}.log`,output.join('\n'));
}
assert.equal(results.length,6);
await writeFile(`${folder}/build-matrix.json`,JSON.stringify(results,null,2));
console.log('Six builds verified; dist is the root-domain, noindex, form-disabled local review.');
