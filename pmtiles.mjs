// Local PMTiles v3 / Mapbox Vector Tile reader. No remotely loaded code.
const td = new TextDecoder();
export class Reader {
  constructor(bytes) { this.b = bytes; this.p = 0; }
  v() { let n=0,m=1; for(let i=0;i<10;i++){if(this.p>=this.b.length)throw Error('Truncated varint');const b=this.b[this.p++];n+=(b&127)*m;if(b<128)return n;m*=128;}throw Error('Bad varint'); }
  bytes(){const n=this.v(),s=this.p;this.p+=n;if(this.p>this.b.length)throw Error('Truncated protobuf');return this.b.subarray(s,this.p);}
  skip(w){if(w===0)this.v();else if(w===1)this.p+=8;else if(w===2)this.bytes();else if(w===5)this.p+=4;else throw Error('Unsupported protobuf wire '+w);}
  fields(fn){while(this.p<this.b.length){const k=this.v();fn(k>>>3,k&7,this);}}
}
const zig = n => n%2 ? -(n+1)/2 : n/2;
const packed = b => {const r=new Reader(b),a=[];while(r.p<b.length)a.push(r.v());return a;};
function value(b){let v;new Reader(b).fields((f,w,r)=>{if(f===1)v=td.decode(r.bytes());else if(f===2){v=new DataView(r.b.buffer,r.b.byteOffset+r.p,4).getFloat32(0,true);r.p+=4;}else if(f===3){v=new DataView(r.b.buffer,r.b.byteOffset+r.p,8).getFloat64(0,true);r.p+=8;}else if(f===4||f===5)v=r.v();else if(f===6)v=zig(r.v());else if(f===7)v=Boolean(r.v());else r.skip(w);});return v;}
function geometry(a){let x=0,y=0,p=0,part,parts=[];while(p<a.length){let c=a[p++],n=c>>>3,op=c&7;if(!n)break;if(op===7){if(part?.length)part.push(part[0]);continue;}if(op!==1&&op!==2)break;for(let i=0;i<n&&p+1<a.length;i++){x+=zig(a[p++]);y+=zig(a[p++]);if(op===1||!part){part=[];parts.push(part);}part.push([x,y]);}}return parts;}
function layer(b){let name='',extent=4096,raw=[],keys=[],values=[];new Reader(b).fields((f,w,r)=>{if(f===1)name=td.decode(r.bytes());else if(f===2)raw.push(r.bytes());else if(f===3)keys.push(td.decode(r.bytes()));else if(f===4)values.push(value(r.bytes()));else if(f===5)extent=r.v();else r.skip(w);});const features=raw.map(b=>{let tags=[],type=0,geom=[];new Reader(b).fields((f,w,r)=>{if(f===2)tags=packed(r.bytes());else if(f===3)type=r.v();else if(f===4)geom=packed(r.bytes());else r.skip(w);});const props={};for(let i=0;i<tags.length;i+=2)props[keys[tags[i]]]=values[tags[i+1]];return {type,props,parts:geometry(geom)};});return {name,extent,features};}
export function decodeTile(b){const layers={};new Reader(b).fields((f,w,r)=>{if(f===3){const l=layer(r.bytes());layers[l.name]=l;}else r.skip(w);});return layers;}
export function tileId(z,x,y){let n=2**z,d=0;for(let s=n/2;s>=1;s/=2){const rx=(x&s)?1:0,ry=(y&s)?1:0;d+=s*s*((3*rx)^ry);if(!ry){if(rx){x=s-1-x;y=s-1-y;}[x,y]=[y,x];}}return (4**z-1)/3+d;}
async function inflate(b,compression){if(compression===1)return b;if(compression!==2)throw Error('Unsupported PMTiles compression');return new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());}
function directory(b){const r=new Reader(b),n=r.v(),a=[];let id=0;for(let i=0;i<n;i++){id+=r.v();a.push({id});}for(let i=0;i<n;i++)a[i].run=r.v();for(let i=0;i<n;i++)a[i].length=r.v();for(let i=0;i<n;i++){const o=r.v();a[i].offset=o===0&&i>0?a[i-1].offset+a[i-1].length:o-1;}return a;}
function lookup(a,id){let l=0,h=a.length-1,last;while(l<=h){const m=(l+h)>>1;if(a[m].id<=id){last=a[m];l=m+1;}else h=m-1;}return last&&(last.run===0||id<last.id+last.run)?last:null;}
export class PMTiles {
  constructor(buffer){this.b=new Uint8Array(buffer);const h=new DataView(buffer);if(td.decode(this.b.subarray(0,7))!=='PMTiles'||h.getUint8(7)!==3)throw Error('Not PMTiles v3');const u=o=>Number(h.getBigUint64(o,true));this.rootOffset=u(8);this.rootLength=u(16);this.leafOffset=u(40);this.tileOffset=u(56);this.internal=h.getUint8(97);this.compression=h.getUint8(98);this.min=h.getUint8(100);this.max=h.getUint8(101);this.leaves=new Map();this.root=this.dir(this.rootOffset,this.rootLength);}
  async dir(o,n){return directory(await inflate(this.b.subarray(o,o+n),this.internal));}
  async get(z,x,y){const id=tileId(z,x,y);let a=await this.root;for(let i=0;i<4;i++){const e=lookup(a,id);if(!e)return null;if(e.run){const o=this.tileOffset+e.offset;return decodeTile(await inflate(this.b.subarray(o,o+e.length),this.compression));}if(!this.leaves.has(e.offset))this.leaves.set(e.offset,this.dir(this.leafOffset+e.offset,e.length));a=await this.leaves.get(e.offset);}return null;}
}
