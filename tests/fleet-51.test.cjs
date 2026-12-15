'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const T=require('../engine/three.module.min.js');
const {carSpecs, wagonRoofHeight}=require('../game/vehicle-cabin.js');
const {createVehicle}=require('../game/model-cars.js');
const {clearDisc,hullFits,moveHull}=require('../game/collision.js');
const {canopy}=require('../game/vehicle-road.js');

test('estate roof box follows its ID, survives the LOD switch and raises collision clearance',()=>{
    for (const [id,loaded] of [['fleet-volna',true],['traffic-2',false]]) {
        const c={id,kind:'wagon',x:-34,z:28,y:0,yaw:0};
        const car=createVehicle(c.kind,undefined,false,id);
        const levels=car.root.children[0].levels;
        for(const [i,level] of levels.entries()) {
            const carrier=level.object.getObjectByName((i?'low-':'')+'wagon-roof-box');
            assert.equal(!!carrier,loaded);
            if(carrier) {
                carrier.geometry.computeBoundingBox();
                const {min,max}=carrier.geometry.boundingBox;
                assert.ok(max.y<=wagonRoofHeight(id) && max.y>wagonRoofHeight(id)-.01);
                assert.ok(min.y<carSpecs.wagon.roof+.14 && max.z<carSpecs.wagon.c);
            }
        }
        assert.ok(hullFits(c,c,[]));
        assert.equal(clearDisc(c,.15,2,[c]),!loaded);
        assert.equal(clearDisc(c,.15,2.3,[c]),true);
        assert.ok(moveHull({...c,x:canopy.x-.5},0,-11,0,[]).hit);
        car.dispose();
    }
});

test('front lamps fit their own wings and retain independent light, breakage and LOD behaviour',()=>{
    for (const [kind,s] of Object.entries(carSpecs)) {
        const car=createVehicle(kind);
        const [near,far]=car.root.children[0].levels.map(l=>l.object);
        const phases=[{leftLamp:false,rightLamp:true},{leftLamp:true,rightLamp:false}];
        for(const systems of phases) {
            car.update(.03,0,0,true,false,0,{systems,indicator:'hazard',patrolClock:.1});
            const spans=[];
            for (const name of ['left','right']) {
                const lamp=near.getObjectByName(name+'-headlamp'), low=far.getObjectByName(name+'-headlamp');
                const broken=near.getObjectByName('cracked-'+name+'-headlamp');
                const signal=car.root.getObjectByName('indicator-'+name);
                assert.ok(signal.visible&&signal.geometry.attributes.position.array.every(Number.isFinite),kind);
                assert.equal(lamp.visible,systems[name+'Lamp'],kind);
                assert.equal(broken.visible,!lamp.visible);
                assert.equal(low.visible,lamp.visible);
                assert.equal(low.geometry,lamp.geometry);
                const bounds=new T.Box3().setFromBufferAttribute(lamp.geometry.attributes.position);
                assert.ok(bounds.min.z>=s.front-.125 && bounds.max.z<=s.front+.02,kind);
                assert.ok(bounds.min.y>.5 && bounds.max.y<=s.belt,kind);
                assert.ok(bounds.min.x>-s.w && bounds.max.x<s.w,kind);
                spans.push(bounds);
            }
            assert.ok(Math.abs(spans[0].min.x+spans[1].max.x)<.001,kind);
        }
        car.dispose();
    }
});

test('coupe rear wing and hatch spoilers move with their boot lids',()=>{
    for(const kind of ['hatch','coupe','wagon']) {
        const car=createVehicle(kind);
        const lid=car.root.getObjectByName('boot-lid');
        const settle=boot=>{
            for(let i=0;i<15;i++) car.update(.1,0,0,false,false,0,{systems:{boot}});
            return new T.Box3().setFromObject(lid,true);
        };
        const closed=settle(false);
        assert.ok(settle(true).max.y>closed.max.y+.1,kind);
        assert.ok(settle(false).max.distanceTo(closed.max)<.001);
        car.dispose();
    }
});
