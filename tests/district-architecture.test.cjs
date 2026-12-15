'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {streetscape,streetCanopies}=require('../game/world-layout.js');
const {regionIdAt,regionDistrictNames}=require('../game/region-layout.js');
const {buildingMesh}=require('../game/streetscape-buildings.js');
const {designFor}=require('../game/streetscape-design.js');

const lots=streetscape.filter(o=>o.kind==='shop'||o.kind==='block');
const designs=new Map(lots.map(o=>{const d=designFor(o);return [d.key,d];}));

test('street architecture follows district, business and saved lot height',()=>{
    const profiles=new Map();
    for(const lot of lots){
        const before={...lot},p=designFor(lot);
        assert.deepEqual(lot,before);
        assert.deepEqual(p,designs.get(p.key));
        if(p.kind==='shop')assert.equal(p.style,lot.style);
        else assert.equal(p.style?16.1:12.9,lot.h);
        if(p.district==='canal')continue;
        assert.equal(p.district,regionIdAt(lot.x,lot.z));
        profiles.set(p.district,p.skin+p.ink+p.band);
    }
    assert.equal(new Set(profiles.values()).size,Object.keys(regionDistrictNames).length);
    const shops=[...designs.values()].filter(p=>p.kind==='shop');
    assert.ok(shops.length>=48);
    const school=shops.filter(p=>p.district==='canal');
    assert.ok(school.length>=4);
    assert.equal(new Set(school.map(p=>p.roof)).size,school.length);
});

test('the templates share a bounded atlas and independent light and snow masks',()=>{
    const silhouettes=new Map();
    for(const d of designs.values()){
        const g=buildingMesh(d);
        assert.ok(g.index.count/3<2000,d.key);
        for(const a of Object.values(g.attributes)){
            assert.equal(a.count,g.attributes.position.count);
            assert.ok(a.array.every(Number.isFinite));
        }
        assert.ok(g.attributes.uv.array.every(n=>n>=0&&n<=1));
        const mask=g.attributes.surface;
        assert.ok(mask.array.some((v,i)=>i%2===1&&v>0));
        assert.ok(mask.array.some((v,i)=>i%2===0&&v>0));
        g.computeBoundingBox();
        const {min,max}=g.boundingBox;
        assert.ok(min.y>=-.1&&max.y>(d.kind==='shop'?3.87:12.9));
        if(d.kind==='shop')silhouettes.set(d.roof,max.y.toFixed(2));
        g.dispose();
    }
    assert.ok(new Set(silhouettes.values()).size>=4);
});

test('awning dimensions still match the walking and camera clearances',()=>{
    const shops=lots.filter(o=>o.kind==='shop');
    const seen=new Set();
    for(const [i,lot] of shops.entries()){
        const d=designFor(lot);
        if(seen.has(d.key))continue;
        seen.add(d.key);
        const g=buildingMesh(d),p=g.attributes.position;
        let bottom=Infinity,outer=0;
        for(let j=0;j<p.count;j++){
            // Exclude the paving and the door step. Local +Z faces the pavement.
            if(p.getZ(j)<3||p.getY(j)<.25)continue;
            bottom=Math.min(bottom,p.getY(j));
            outer=Math.max(outer,p.getZ(j));
        }
        const canopy=streetCanopies[i];
        g.computeBoundingBox();
        assert.ok(lot.h>=g.boundingBox.max.y&&lot.h-g.boundingBox.max.y<.02,d.key);
        assert.ok(Math.abs(bottom-canopy.bottom)<.01,d.key);
        assert.ok(Math.abs(outer-Math.min(lot.w,lot.d)/2-Math.min(canopy.w,canopy.d))<.03,d.key);
        g.dispose();
    }
});
