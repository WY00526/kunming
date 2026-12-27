import assert from 'node:assert/strict';
import fs from 'node:fs';
import {PMTiles,tileId} from './pmtiles.mjs';
import {parseBackup,normalizeRecord,mergeRecords,validCoord,parseCoordinates,wgsToGcj,gcjToWgs,regionStats,randomCandidates,categories,chinaDate,isUntouchedOldSeed} from './store.mjs';
import {themeStops,themeMarkers,regionPlaces,compactLabels,newPersonalId} from './explore.mjs';
const data=p=>JSON.parse(fs.readFileSync(new URL('./data/'+p,import.meta.url),'utf8'));
const l=data('geo/kunming-landmarks.geojson'),d=data('geo/kunming-districts.geojson'),s=data('metro/stations-all.geojson'),t=data('curated/themes-and-routes.json'),manifest=data('manifest.json');
assert.equal(manifest.version,'1.2.0');assert.equal(l.features.length,90);assert.equal(d.features.length,14);assert.equal(s.features.length,103);assert.equal(t.themes.length,7);
const ids=new Set(l.features.map(f=>f.properties.id));assert.equal(ids.size,90);for(const f of l.features)assert(validCoord(f.geometry.coordinates));for(const theme of t.themes)for(const p of theme.stops)assert(ids.has(p.landmark_id));
const seeds=l.features.filter(f=>!f.properties.is_transport_hub).map(f=>({id:f.properties.id,coordinates:f.geometry.coordinates,status:f.properties.default_status,explore_categories:f.properties.explore_categories,...f.properties}));assert.equal(seeds.length,87);assert(seeds.every(p=>p.status==='discovered'&&p.explore_categories.every(c=>categories.includes(c))));assert.equal(randomCandidates(seeds).length,87);assert.equal(regionStats(seeds,d).reduce((a,r)=>a+r.total,0),87);assert.equal(regionStats(seeds,d).reduce((a,r)=>a+r.lit,0),0);
for(let z=0;z<=6;z++){const n=2**z,a=new Set();for(let x=0;x<n;x++)for(let y=0;y<n;y++)a.add(tileId(z,x,y));assert.equal(a.size,n*n);assert.equal(Math.min(...a),(4**z-1)/3);}
const b=fs.readFileSync(new URL('./data/tiles/kunming.pmtiles',import.meta.url)),p=new PMTiles(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength));for(const z of [8,11,14]){const n=2**z,x=Math.floor((102.7+180)/360*n),y=Math.floor((1-Math.asinh(Math.tan(25.05*Math.PI/180))/Math.PI)/2*n),tile=await p.get(z,x,y);assert(tile,`missing test tile z${z}`);assert(Object.keys(tile).length>0);console.log(`PMTiles z${z}: ${Object.keys(tile).join(', ')}`);}
const r=normalizeRecord({id:'test',name:'测试',status:'want',explore_category:'地道美食',coordinates:null,updated_at:'2026-12-26T00:00:00Z'}),newer={...r,status:'lit',lit_at:'2026-12-27',visit_note:'真实感受',revisit_intent:'recommended',updated_at:'2026-12-27T00:00:00Z'},deleted={...newer,deleted:true,updated_at:'2026-12-28T00:00:00Z'};
assert.equal(r.location_pending,true);assert.equal(r.opening_hours,'待核实');assert.equal(mergeRecords([newer],[r]).changed,0);assert.equal(mergeRecords([r],[newer]).records[0].status,'lit');assert.equal(mergeRecords([deleted],[newer]).records[0].deleted,true);assert.throws(()=>parseBackup({schema_version:'1.2',coord_system:'GCJ02',places:[]}));assert.equal(parseBackup({schema_version:'1.2',coord_system:'WGS84',places:[r]}).length,1);assert.equal(parseBackup(data('templates/personal-places.template.json')).length,0);assert.throws(()=>normalizeRecord({...r,coordinates:[0,0]}));assert.equal(randomCandidates([r,newer,{...r,coordinates:[102.7,25.1],is_transport_hub:true}]).length,0);
const wgs=[102.702584,25.051474],gcj=wgsToGcj(wgs),back=gcjToWgs(gcj);assert(Math.hypot(wgs[0]-back[0],wgs[1]-back[1])<1e-6);assert.deepEqual(parseCoordinates(wgs.join('，')),wgs);assert(Math.hypot(...parseCoordinates(gcj.join(','),true).map((v,i)=>v-wgs[i]))<1e-6);assert.equal(parseCoordinates(''),null);assert.throws(()=>parseCoordinates('25.01,102.7'));assert.equal(chinaDate(new Date('2026-12-26T16:01:00Z')),'2026-12-27');assert(isUntouchedOldSeed({id:'seed:瑞士园公园',created_at:'x',updated_at:'x'}));assert(!isUntouchedOldSeed({id:'seed:瑞士园公园',created_at:'x',updated_at:'y'}));console.log('PASS: v1.2 seeds, districts, PMTiles, coordinate conversion, pending, light date and merge');
const places=seeds.map(p=>({...p,linked_landmark_id:p.id,id:'landmark:'+p.id}));
const dianchi=t.themes.find(t=>t.id==='theme-dianchi-gulls-sunset');
assert.equal(themeStops(dianchi,places).length,7);
assert.deepEqual(themeMarkers(dianchi,places).map(p=>p.order),[1,2,3,4,5,6,7]);
assert(themeStops(dianchi,places).every(e=>e.place&&e.stop.landmark_id===e.place.linked_landmark_id));
assert.equal(themeStops(dianchi,places)[0].place.name,'海埂大坝');
const p0=themeStops(dianchi,places)[0].place;
const editedPlaces=places.map(p=>p.id===p0.id?{...p,status:'lit'}:p);
assert.equal(themeMarkers(dianchi,editedPlaces)[0].status,'lit');
const wh=regionPlaces(places,d,'五华区');
assert.equal(wh.length,41);
assert.equal(regionPlaces(places,d,'五华区','unlit').length,41);
const changed=places.map(p=>p.id===wh[0].id?{...p,status:'lit'}:p);
assert.equal(regionPlaces(changed,d,'五华区','unlit').length,40);
assert.equal(regionPlaces(changed,d,'五华区','lit').length,1);
const reverted=normalizeRecord({...newer,status:'want',collect_reason:'收藏理由',updated_at:'2026-12-28T00:00:00Z'});
assert.equal(reverted.status,'want');assert.equal(reverted.collect_reason,'收藏理由');assert.equal(reverted.visit_note,newer.visit_note);assert.equal(reverted.lit_at,newer.lit_at);
assert.equal(mergeRecords([newer],[reverted]).records[0].status,'want');
assert.notEqual(newPersonalId(),newPersonalId());
const style=compactLabels(data('tiles/style-kunming-light.json'));
for(const name of ['roads-label','pois-label']){const L=style.layers.find(l=>l.id===name);assert.equal(L.layout['text-field'][0],'let');assert(L.layout['text-max-width']<=10);}
console.log('PASS: 7 ordered route markers, district status filters, undo light, compact labels, LAN-compatible ID');
