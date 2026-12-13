'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {streetscape,restByStreet,isBlocked,groundHeight}=require('../game/world-layout.js');
const {regionRoads,regionPaths}=require('../game/region-layout.js');
const {headRoom,insideStreetscape,clearDisc,clearPath,walkSlide,hullFits,moveHull}=require('../game/collision.js');
const {ambientWalkways}=require('../game/population-walkers.js');
const {createPerson}=require('../game/model-people.js');
const {Simulation}=require('../game/sim.js');

test('new plots respect every road, footpath, junction and shoreline',()=>{
    const corridors=[...regionRoads,...regionPaths];
    for(const lot of streetscape){
        assert.ok(isBlocked(lot.x,lot.z,.3));
        assert.equal(groundHeight(lot.x,lot.z),0);
        assert.ok(lot.z+lot.d/2<=53.5||lot.z-lot.d/2>=93.5);
        for(const r of corridors){
            const dx=Math.abs(lot.x-(r.x1+r.x2)/2)-(lot.w+Math.abs(r.x1-r.x2)+r.width)/2;
            const dz=Math.abs(lot.z-(r.z1+r.z2)/2)-(lot.d+Math.abs(r.z1-r.z2)+r.width)/2;
            assert.ok(Math.max(dx,dz)>1.3);
        }
    }
    const shops=streetscape.filter(o=>o.kind==='shop');
    assert.ok(shops.length>300);
    assert.equal(new Set(shops.map(o=>o.style)).size,6);
    assert.ok(streetscape.filter(o=>o.kind==='block').length>200);
});
test('shopfront walks stay open for pedestrians and permit a pause at the window',()=>{
    const walks=ambientWalkways.filter(w=>w.points.some(p=>p.face&&streetscape.some(o=>o.kind==='shop'&&o.x===p.face.x&&o.z===p.face.z)));
    assert.ok(walks.length>=70);
    assert.ok(walks.some(w=>w.points.some(p=>p.face?.x===-238)));
    for(const {points} of walks){
        assert.ok(points.some(p=>p.dwell>=4));
        for(let i=1;i<points.length;i++)assert.ok(clearPath(points[i-1],points[i],.40,0,[]));
    }
    assert.equal(headRoom(-238,40.2),2.48);
    assert.equal(headRoom(-238,39.2),Infinity);
    assert.equal(require('../game/camera-volume.js').snowRoofAt(-238,40.2),3.04);
    assert.ok(restByStreet({x:-238,z:39.7}));
    assert.ok(restByStreet({x:-229,z:39.1}));
    assert.ok(!restByStreet({x:-238,z:46}));
    assert.ok(!restByStreet({x:-238,z:30}));
    assert.ok(clearPath({x:-234,z:16.4},{x:-234,z:36},.31,0,[]));
});
test('pedestrians and a motorcycle stop short of the actual bakery wall',()=>{
    const from={x:-238,z:35},p=walkSlide(from,0,7,.31,0,[]);
    assert.ok(p.z>40&&p.z<40.41);
    const sim=new Simulation(undefined,'free-drive');
    const bike=sim.cars.find(c=>c.id==='fleet-veter');
    Object.assign(bike,from,{yaw:Math.PI});
    assert.ok(hullFits(bike,bike,[]));
    const hit=moveHull(bike,0,12,bike.yaw,[]);
    assert.ok(hit.z>37&&hit.z<40.7);
});
test('loading old positions clears new buildings while preserving unobstructed parking',()=>{
    const s=new Simulation(undefined,'free-drive');
    const bike=s.cars.find(c=>c.id==='fleet-veter'),safe=s.cars.find(c=>c.id==='fleet-taiga');
    Object.assign(bike,{x:-218,z:43});
    Object.assign(s.hero,{x:-238,z:43,y:0});
    assert.ok(insideStreetscape(s.hero,false));
    assert.ok(insideStreetscape(bike,true));
    const loaded=new Simulation(JSON.parse(JSON.stringify(s.snapshot())),'free-drive');
    const repaired=loaded.cars.find(c=>c.id===bike.id),unchanged=loaded.cars.find(c=>c.id===safe.id);
    assert.ok(clearDisc(loaded.hero,.31,0,loaded.cars));
    assert.ok(hullFits(repaired,repaired,loaded.cars,[loaded.hero]));
    assert.equal(unchanged.x,safe.x);
    assert.equal(unchanged.z,safe.z);
});
test('coats, scarves and hairstyles follow the rig on foot and in a seat',()=>{
    for(const [role,variant,uniform] of [['hero',0],['courier',0],['dispatcher',0],['vendor',0],['mechanic',0],['resident',7],['resident',5,'teacher']]){
        const person=createPerson(role,variant,uniform);
        const scarf=person.root.getObjectByName('woven-crossed-scarf');
        if(uniform)assert.equal(scarf,undefined);
        else assert.ok(scarf?.geometry.attributes.position.count>300);
        if(role==='hero'){
            assert.ok(scarf.getObjectByName('lined-draped-hood'));
            assert.ok(person.root.getObjectByName('scalp-hair').getObjectByName('swept-layered-locks'));
        }
        for(const seated of [0,1,0]){
            person.update(.1,0,false,{ground:()=>0,seated,seatHeight:.48,coat:2,closeFace:true});
            person.root.updateMatrixWorld(true);
            person.root.traverse(o=>assert.ok(o.matrixWorld.elements.every(Number.isFinite)));
        }
        person.dispose?.();
    }
});
