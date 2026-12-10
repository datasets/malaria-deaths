// Narrow, visible exception for recorded WHO source terms; all other errors fail.
import {spawnSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
const checker=process.argv[2];if(!checker)throw Error('Usage: node scripts/check.mjs checker [--prepublish] [--name malaria-deaths]');
const pkg=JSON.parse(readFileSync('datapackage.json','utf8'));
if(pkg.name!=='malaria-deaths'||pkg.licenses.length!==1||pkg.licenses[0].name!=='WHO data terms and conditions'||pkg.licenses[0].path!=='https://www.who.int/about/policies/publishing/data-policy/terms-and-conditions')throw Error('Source-terms exception metadata changed');
const run=spawnSync(process.execPath,[checker,'.','--new','--json',...process.argv.slice(3)],{encoding:'utf8'});
if(run.error)throw run.error;if(run.stderr)process.stderr.write(run.stderr);
let report;try{report=JSON.parse(run.stdout)}catch{process.stdout.write(run.stdout);process.exit(1)}
const allowed="licence \"WHO data terms and conditions\" is not on the open allowlist (CC0-1.0, PDDL-1.0, CC-BY-4.0, CC-BY-3.0, ODC-BY-1.0, ODbL-1.0, CC-BY-SA-4.0, OGL-UK-3.0, US-PD, other-pd); an unclear licence goes to a human";
console.log(JSON.stringify(report,null,2));
if(![0,1].includes(run.status)||report.errors.some(e=>e!==allowed))process.exit(1);
if(report.errors.includes(allowed))console.log('ACKNOWLEDGED SOURCE-TERMS EXCEPTION: original rule-3 finding retained above. WHO terms restrict reuse; no open licence claimed. Factory recorded-terms decision applies (archive/PROVENANCE.md).');
console.log('PASS: zero unacknowledged errors.');
