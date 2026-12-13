const {test}=require('node:test');
const assert=require('node:assert/strict');
const {Simulation}=require('../game/sim.js');
const {validSession}=require('../game/storage.js');
const {createVehicle}=require('../game/model-cars.js');
const {createFreeDrive,startLocations}=require('../game/free-drive.js');
const {specs}=require('../game/vehicle-cabin.js');
const {motorcycleSteer}=require('../game/vehicle-handling.js');
const {vehicleAudioFrame}=require('../game/vehicle-audio.js');
const {toWorld,hullFits,moveHull,clearDisc,walkSlide}=require('../game/collision.js');
const {canopy}=require('../game/vehicle-road.js');
const T=require('../engine/three.module.min.js');
const fresh=()=>new Simulation(undefined,'free-drive');
const bike=s=>s.cars.find(c=>c.id==='fleet-veter');
const restore=s=>new Simulation(JSON.parse(JSON.stringify(s.snapshot())),'free-drive');
const step=(s,n,input={})=>{for(let i=0;i<n;i++)s.step(1/60,input);};

test('stock fleet clears scenery and parked neighbours at spawn and on reload',()=>{
    const s=fresh();
    for(const world of [s,restore(s)])for(const c of world.cars)
        assert.ok(hullFits(c,c,world.cars),c.id);
    for(const c of s.cars.filter(c=>['fleet-veter','fleet-taiga','fleet-buran'].includes(c.id)))
        for(const side of [-1,1])assert.ok(s.door(c,side,false),c.id);
});
test('only the two exact obsolete parking poses are repaired on load',()=>{
    const s=fresh();
    for(const [id,x] of [['fleet-taiga',-28.7],['fleet-buran',-802]]) {
        const c=s.cars.find(c=>c.id===id),fixed=c.x;
        const saved=()=>restore(s).cars.find(v=>v.id===id);
        c.x=x;
        assert.ok(!hullFits(c,c,[]));
        assert.equal(saved().x,fixed);
        c.x=fixed-.04;
        assert.equal(saved().x,c.x);
        c.x=x;
        c.speed=1;
        assert.equal(saved().x,x);
        c.speed=0;c.x=fixed;
    }
});
test('long sweeps stop at the low canopy on both sides, while the coupe clears it',()=>{
    for(const kind of ['van','hatch','motorcycle','utility','towtruck','suv','coupe']){
        const c={x:canopy.x-.5,z:28,yaw:0,y:0,kind};
        const result=moveHull(c,0,-11,0,[]);
        if(kind==='coupe')assert.equal(result.z,17);
        else {
            assert.ok(result.hit,kind);
            assert.ok(result.z+specs[kind].front>=canopy.z+canopy.d/2-.001,kind);
            const reverse=moveHull({...c,z:15.5},0,12,0,[]);
            assert.ok(reverse.hit,kind);
            assert.ok(reverse.z+specs[kind].rear<=canopy.z-canopy.d/2+.001,kind);
        }
    }
});
test('a twelve-metre sweep does not skip a pedestrian or an adjacent vehicle',()=>{
    for(const kind of Object.keys(specs)) {
        const c={x:-32,z:28,yaw:Math.PI/2,y:0,kind};
        const other={...c,x:-40,kind:'hatch'};
        assert.equal(moveHull(c,-12,0,c.yaw,[]).x,-44,kind);
        const vehicle=moveHull(c,-12,0,c.yaw,[other]);
        assert.equal(vehicle.hit?.car,other,kind);
        assert.ok(vehicle.x+specs[kind].front>=other.x+specs.hatch.rear,kind);
        const pedestrian=moveHull(c,-12,0,c.yaw,[],[{x:-39,z:28,y:0}]);
        assert.ok(pedestrian.hit,kind);
        assert.ok(pedestrian.x+specs[kind].front>=-39+.279,kind);
    }
});
test('pedestrian can approach a parked bike but cannot cross its frame or steering fork',()=>{
    const c={x:-34,z:28,y:0,yaw:0,kind:'motorcycle'};
    for(const offset of [-.45,.125,.68]){
        const p={x:c.x-1.65,z:c.z+offset}, result=walkSlide(p,3.3,0,.30,0,[c]);
        assert.ok(result.x<c.x);
        assert.ok(clearDisc(result,.29,0,[c]));
    }
    assert.ok(clearDisc(toWorld(c,.79,.125),.32,0,[c]));
    assert.ok(clearDisc(toWorld(c,.44,.998),.26,0,[c]));
});
test('mount from either side, save mid-animation, resume and dismount clear of the frame',()=>{
    for (const side of [-1,1]) {
        let sim=fresh(), c=bike(sim);
        Object.assign(sim.hero,toWorld(c,side*.97,.125));
        sim.enter(c);
        step(sim,29);
        assert.equal(sim.transition?.side,side);
        assert.equal(sim.transition.doorOpen,0);
        assert.ok(validSession({version:1,settings:{},yaw:0,game:sim.snapshot()}));
        sim=restore(sim);step(sim,65);
        assert.equal(sim.driven,c.id);
        sim=restore(sim);assert.equal(sim.driven,c.id);
        sim.leaveCar();step(sim,83);
        assert.ok(!sim.transition&&!sim.driven);
        assert.ok(clearDisc(sim.hero,.30,sim.hero.y,sim.cars));
    }
});
test('bike exit selects clear side or remains mounted when both sides are blocked',()=>{
    const s=fresh(),c=bike(s);
    s.driven=c.id;
    Object.assign(s.hero,{x:c.x,y:c.y,z:c.z});
    const left=toWorld(c,-.79,.125),right=toWorld(c,.79,.125);
    s.streetBodies=()=>[left,right];s.leaveCar();
    assert.equal(s.driven,c.id);assert.equal(s.transition,null);
    s.streetBodies=()=>[left];s.leaveCar();
    assert.equal(s.transition.side,1);
    for(let i=0;i<75&&s.transition;i++)s.updateTransition(1/60);
    assert.ok(Math.hypot(s.hero.x-right.x,s.hero.z-right.z)<.01);
});
test('all five motorcycle starts work, handling and sound remain finite',()=>{
    for(let location=0;location<startLocations.length;location++){
        const {sim}=createFreeDrive({kind:'motorcycle',location,time:0});
        const c=sim.activeCar(),x=c.x,z=c.z;
        assert.equal(c.id,'fleet-veter');
        step(sim,60,{gas:1});step(sim,12,{gas:.4,steer:.45});
        assert.ok(Math.hypot(c.x-x,c.z-z)>1,location);
        assert.ok(Number.isFinite(c.yaw+c.speed+c.vx+c.vz));
    }
    assert.ok(motorcycleSteer(1,24)<motorcycleSteer(1,3)*.2);
    const audio=vehicleAudioFrame({kind:'motorcycle',surface:'asphalt',accelerator:.55},13);
    for(const v of Object.values(audio))if(typeof v==='number')assert.ok(Number.isFinite(v));
});
test('motorcycle wheels, fork, leaning rider, pegs and contact shadows follow their own pivots',()=>{
    const v=createVehicle('motorcycle'),get=name=>v.root.getObjectByName(name);
    v.update(.15,0,0,true,false,0,{occupied:true});
    v.root.updateMatrixWorld(true);
    for(const foot of ['left-ankle','right-ankle']){
        const p=get(foot).getWorldPosition(new T.Vector3());
        assert.ok(Math.abs(Math.abs(p.x)-.23)<.031&&Math.abs(p.z+.11)<.048&&Math.abs(p.y-.35)<.02);
    }
    v.update(.18,11,.63,true,true,0,{occupied:true,indicator:'hazard'});
    assert.ok(get('rider-helmet') && get('left-indicator').visible);
    assert.ok(get('front-wheel').rotation.x!==0 && get('rear-wheel').rotation.x!==0);
    assert.ok(get('steering-fork').rotation.y<0 && get('sprung-chassis').rotation.z<0);
    assert.equal(get('underbody-shadow').rotation.z,0);
    v.update(.016,0,0,false,false,0,{occupied:true,cockpit:true});
    assert.equal(get('seated-player').visible,false);
    v.update(.016,0,0,false,false,0,{});
    assert.equal(get('seated-player').visible,false);
    v.dispose();
});
