// Source: https://ghoapi.azureedge.net/api/MALARIA_EST_DEATHS
// Retrieved: 2026-12-10. WHO data terms: archive/who-data-terms.html.
// Offline frozen-snapshot builder; no network or imputation.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const manifest=JSON.parse(readFileSync('archive/manifest.json','utf8'));
for(const f of manifest.files)assert.equal(createHash('sha256').update(readFileSync('archive/'+f.file)).digest('hex'),f.sha256,'raw archive hash '+f.file);
const source=JSON.parse(readFileSync('archive/malaria-est-deaths.json','utf8'));
assert(!source['@odata.nextLink'],'incomplete pagination');
const rows=source.value, countries=JSON.parse(readFileSync('archive/countries.json','utf8'));
assert(!countries['@odata.nextLink']);
const names=new Map(countries.value.map(r=>[r.Code,r.Title]));
const regions={AFR:'Africa',AMR:'Americas',EMR:'Eastern Mediterranean',EUR:'Europe',SEAR:'South-East Asia',WPR:'Western Pacific',GLOBAL:'World'};
assert.equal(rows.length,2964);assert.equal(new Set(rows.map(r=>r.Id)).size,2964);
const keys=new Set();
for(const r of rows){
 assert.equal(r.IndicatorCode,'MALARIA_EST_DEATHS');assert.equal(r.TimeDimType,'YEAR');
 assert(['COUNTRY','REGION','GLOBAL'].includes(r.SpatialDimType));
 for(const field of ['Dim1','Dim2','Dim3','DataSourceDim'])assert.equal(r[field],null,'unexpected dimension '+field);
 assert(r.TimeDim>=2000&&r.TimeDim<=2025);assert(r.NumericValue!==null&&r.NumericValue>=0);
 if(r.Low!==null)assert(r.Low<=r.NumericValue);if(r.High!==null)assert(r.NumericValue<=r.High);
 const key=[r.SpatialDimType,r.SpatialDim,r.TimeDim].join('|');assert(!keys.has(key));keys.add(key);
 assert(names.has(r.SpatialDim)||regions[r.SpatialDim]);
}
assert.equal(new Set(rows.filter(r=>r.SpatialDimType==='COUNTRY').map(r=>r.SpatialDim)).size,107);
for(const code of new Set(rows.map(r=>r.SpatialDim)))assert.equal(rows.filter(r=>r.SpatialDim===code).length,26,'complete annual history');
for(const [code,year,n,lo,hi] of [['GLOBAL',2025,634050,591000,753000],['GLOBAL',2000,856452,812000,918000],['VUT',2025,0,null,null]]){
 const r=rows.find(r=>r.SpatialDim===code&&r.TimeDim===year);assert.deepEqual([r.NumericValue,r.Low,r.High],[n,lo,hi],'literal source sentinel');
}
const header=['location_code','location_name','location_type','year','estimated_deaths','lower_bound_deaths','upper_bound_deaths','source_display_value','source_updated_at'];
const cell=v=>v==null?'':/[",\n]/.test(String(v))?'"'+String(v).replaceAll('"','""')+'"':String(v);
mkdirSync('data',{recursive:true});
for(const [file,isCountry,count] of [['country-estimates',true,2782],['aggregate-estimates',false,182]]){
 const selected=rows.filter(r=>(r.SpatialDimType==='COUNTRY')===isCountry).sort((a,b)=>a.SpatialDim.localeCompare(b.SpatialDim)||a.TimeDim-b.TimeDim);assert.equal(selected.length,count);
 const out=selected.map(r=>[r.SpatialDim,names.get(r.SpatialDim)||regions[r.SpatialDim],r.SpatialDimType,r.TimeDim,r.NumericValue,r.Low,r.High,r.Value,r.Date]);
 writeFileSync('data/'+file+'.csv',[header,...out].map(r=>r.map(cell).join(',')).join('\n')+'\n');
}
console.log('Built 2782 country and 182 source aggregate estimates, 2000–2025.');
// Source global series only; no aggregation or missing-as-zero.
const global=rows.filter(r=>r.SpatialDimType==='GLOBAL').sort((a,b)=>a.TimeDim-b.TimeDim);
const points=global.map(r=>`${60+(r.TimeDim-2000)*26},${300-r.NumericValue/4000}`).join(' ');
mkdirSync('charts',{recursive:true});
writeFileSync('charts/global-trend.svg',`<svg xmlns="http://www.w3.org/2000/svg" width="780" height="380" viewBox="0 0 780 380" role="img" aria-label="WHO global estimated malaria deaths, 2000 to 2025"><rect width="780" height="380" fill="white"/><g font-family="sans-serif" fill="#222"><text x="60" y="30" font-size="20">Global estimated malaria deaths</text><text x="60" y="52" font-size="13">WHO point estimates, persons; uncertainty bounds are in the CSV</text><path d="M60 75 V300 H710" stroke="#aaa" fill="none"/><polyline points="${points}" stroke="#166577" stroke-width="3" fill="none"/><text x="10" y="104">800k</text><text x="10" y="204">400k</text><text x="45" y="320">2000</text><text x="685" y="320">2025</text><text x="60" y="355" font-size="12">Source: WHO GHO MALARIA_EST_DEATHS. Snapshot 10 December 2026.</text></g></svg>\n`);
