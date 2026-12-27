import {districtOf,validCoord} from './store.mjs';

// Preserve the curated order and link to a user's current personal state.
export function themeStops(theme,places){
  if(!theme)return [];
  const byId=new Map(places.map(p=>[p.linked_landmark_id,p]));
  return theme.stops.map((stop,index)=>({stop,index,place:byId.get(stop.landmark_id)||null}));
}
export function themeMarkers(theme,places){
  return themeStops(theme,places).filter(s=>validCoord(s.place?.coordinates))
    .map(s=>({...s.place,order:s.index+1}));
}
export function regionPlaces(places,districts,name,status='all'){
  return places.filter(p=>!p.deleted&&!p.is_transport_hub&&validCoord(p.coordinates)&&
    districtOf(p.coordinates,districts)===name&&
    (status==='all'||(status==='unlit'?p.status!=='lit':p.status===status)));
}
export function compactLabels(style){
  for(const layer of style.layers){
    if(!['roads-label','pois-label'].includes(layer.id))continue;
    const field=layer.layout['text-field'];
    if(!field)continue;
    layer.layout['text-field']=['let','label',['to-string',field],
      ['case',['>',['length',['var','label']],10],
        ['concat',['slice',['var','label'],0,10],'…'],['var','label']]];
    layer.layout['text-max-width']=layer.id==='pois-label'?8:10;
  }
  return style;
}
// The LAN HTTP origin is not a secure context, so randomUUID may be unavailable.
export function newPersonalId(){
  const c=globalThis.crypto;
  return 'personal:'+(typeof c.randomUUID==='function'?c.randomUUID():Array.from(c.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join(''));
}
