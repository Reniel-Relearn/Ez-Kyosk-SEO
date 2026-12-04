import { execFileSync } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';

// Build-shape tests only. No provider calls and no deployment commands.
const folder='artifacts/inquiry-builds';
await mkdir(folder,{recursive:true});
const cases=[
  {name:'review-subpath',base:'/Ez-Kyosk-SEO',review:'true',enabled:'false',privacy:'false',endpoint:''},
  {name:'endpoint-without-approval',base:'/',review:'false',enabled:'true',privacy:'false',endpoint:'https://ezkyosk-inquiries.ezkyosk.workers.dev/inquiry'},
  {name:'enabled-shape-test-only',base:'/',review:'false',enabled:'true',privacy:'true',endpoint:'https://ezkyosk-inquiries.ezkyosk.workers.dev/inquiry'},
  {name:'rollback-retains-processing-notice',base:'/',review:'false',enabled:'false',privacy:'true',endpoint:''},
  {name:'review-final',base:'/',review:'true',enabled:'false',privacy:'false',endpoint:''},
];
for(const item of cases){
  const env={...process.env,ASTRO_TELEMETRY_DISABLED:'1',BASE_PATH:item.base,SITE_URL:'https://www.ezkyosk.com',
    PUBLIC_SEARCH_INDEXING_ENABLED:'false',PUBLIC_CONTACT_EMAIL:'info@ezkyosk.com',
    INQUIRY_LOCAL_REVIEW:item.review,PUBLIC_INQUIRIES_ENABLED:item.enabled,PUBLIC_INQUIRY_PRIVACY_APPROVED:item.privacy,PUBLIC_FORM_ENDPOINT:item.endpoint};
  const output=[];
  try{
    for(const args of [['node_modules/astro/bin/astro.mjs','build'],['scripts/verify-build.mjs'],['scripts/check-preservation.mjs']])
      output.push(execFileSync(process.execPath,args,{env,encoding:'utf8',maxBuffer:5*1024*1024}));
  }catch(error){output.push(error.stdout?.toString()||'',error.stderr?.toString()||'');throw error;}
  finally{await writeFile(`${folder}/${item.name}.log`,output.join('\n'));}
  console.log('PASS '+item.name);
}
await writeFile(`${folder}/report.json`,JSON.stringify(cases.map(c=>({...c,passed:true})),null,2));
console.log('PASS: five inquiry build configurations, including rollback. Final dist is local review, endpoint empty, sending/Privacy approval flags false, indexing off.');
