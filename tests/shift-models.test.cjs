const test = require('node:test');
const assert = require('node:assert/strict');
const T = require('../engine/three.module.min.js');
const {Simulation} = require('../game/sim');
const {CityCareer} = require('../game/city-career');
const {createPickup, deliveryProp, frontPassenger, seatDelivery} = require('../game/career-view');
const {createPerson} = require('../game/model-people');
const {createVehicle} = require('../game/model-cars');
const {distantAppearance} = require('../game/model-distance');
const {streetscape} = require('../game/world-layout');
const {treeIndex, treeGeometry} = require('../game/avenue-trees');
const {schoolCrossing,promenadeLamps} = require('../game/school-site');
const {fixtureAt} = require('../game/fixtures');
const {clearPath} = require('../game/collision');

test('all four seasonal trees share the mapped roots and fit a small per-instance budget',()=>{
    const trees = streetscape.filter(o=>o.kind==='pine');
    const types = new Set(trees.map(treeIndex));
    assert.equal(types.size,4);
    for (const tree of trees) assert.equal(treeIndex(tree),treeIndex({x:tree.x,z:tree.z}));
    for (const id of types){
        const g=treeGeometry(id);
        g.computeBoundingBox();
        assert.equal(g.boundingBox.min.y,0);
        assert.ok(g.boundingBox.max.y>6&&g.boundingBox.max.y<10);
        assert.ok(g.index.count/3<200);
        assert.ok(g.attributes.uv.array.every(v=>v>=0&&v<=1));
        assert.ok(g.attributes.normal.array.every(Number.isFinite));
        g.dispose();
    }
});

test('the school crossing remains walkable on both sides and has two working lights',()=>{
    const {x,z,width}=schoolCrossing;
    assert.equal(promenadeLamps.filter(p=>fixtureAt(p.x,p.z)?.crosswalk===schoolCrossing).length,2);
    for (const offset of [0,-width*.4,width*.4]){
        assert.ok(clearPath({x:x+offset,z:z-8},{x:x+offset,z:z+8},.31,0,[]));
    }
});

test('delivery props follow the stage, vehicle switches, loading and the final recipient',()=>{
    const sim=new Simulation();
    sim.home.avatar=null;
    let life=new CityCareer({},1000,sim.money);
    const view=createPickup(new T.Scene()),hero=createPerson('hero'),show=seatDelivery(hero);
    const car=createVehicle('sedan'),other=createVehicle('van');
    const arrive=()=>{
        Object.assign(sim.hero,{...life.point,speed:0});
        view.update(.032,sim,life,true);
    };
    life.start('warm',sim);
    arrive();
    assert.equal(deliveryProp(life.active),undefined);
    for(const id of ['barista','baker','caretaker'])assert.ok(view.root.getObjectByName('career-'+id).visible);
    life.step(sim,1000);
    assert.equal(deliveryProp(life.active),'thermos');
    show(life.active,{kind:'sedan'},car);
    const order=car.root.getObjectByName('Заказ на сиденье');
    assert.ok(order.getObjectByName('thermos').visible);
    assert.ok(!order.getObjectByName('breakfast').visible);
    show(life.active,null,null);
    assert.equal(order.parent,null);
    arrive();
    life.step(sim,1001);
    life=new CityCareer(life.save(),1002,sim.money);
    assert.equal(deliveryProp(life.active),'breakfast');
    show(life.active,{kind:'van'},other);
    assert.ok(order.getObjectByName('breakfast').visible);
    assert.equal(order.parent,other.root.getObjectByName('sprung-chassis'));
    show(life.active,{kind:'motorcycle'},{});
    assert.equal(order.parent,null);
    arrive();
    assert.ok(life.step(sim,1003).done);
    view.update(.032,sim,life,true);
    assert.equal(deliveryProp(life.active),undefined);
    const keeper=view.root.getObjectByName('career-caretaker');
    assert.ok(keeper.getObjectByName('carried-breakfast').visible);
    assert.ok(keeper.getObjectByName('carried-thermos').visible);
    sim.elapsed+=10;
    view.update(.032,sim,life,true);
    assert.equal(view.root.visible,false);
    car.dispose();other.dispose();
});

test('route 77 updates the passenger model after boarding and removes it at the terminus',()=>{
    const van=createVehicle('van',undefined,false,'fleet-shuttle');
    const active={id:'bus',vehicle:'fleet-shuttle'};
    const seen=new Set();
    for(const step of [1,2,3]){
        const passenger=frontPassenger({...active,step});
        van.update(.016,0,0,false,false,0,{occupied:true,cameraDistance:3,passenger});
        const rider=van.root.getObjectByName('Пассажир рейса');
        assert.ok(rider.visible);
        assert.equal(rider.geometry,distantAppearance('resident',...passenger).geometry(0,false,0,1,0));
        seen.add(rider.geometry);
    }
    assert.equal(seen.size,3);
    van.update(.016,0,0,false,false,0,{occupied:true,cameraDistance:3,passenger:frontPassenger(null)});
    assert.ok(!van.root.getObjectByName('Пассажир рейса').visible);
    van.dispose();
});
