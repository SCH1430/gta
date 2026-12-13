const { test } = require('node:test');
const assert = require('node:assert/strict');
const { PerspectiveCamera } = require('../engine/three.module.min.js');
const { createVehicle } = require('../game/model-cars.js');
const { carSpecs: specs, ladogaSeries } = require('../game/vehicle-cabin.js');
const { Simulation } = require('../game/sim.js');
const { vehicleAction, vehiclePanel } = require('../game/vehicle-tools.js');

test('painted bumpers follow garage paint at both viewing distances', () => {
    for (const kind of ['sedan', 'patrol', 'taxi', 'van']) {
        const car = createVehicle(kind, '#335566');
        car.setColor('#e39a64');
        const body = car.root.getObjectByName('body-panel-skin');
        assert.equal(body.material.color.getHexString(), 'e39a64');
        assert.equal(car.root.getObjectByName('low-panel-skin').material, body.material);
        for (const end of ['front', 'rear']) {
            const bumper = car.root.getObjectByName(end + '-bumper');
            const cover = bumper.getObjectByName('painted-bumper-cover');
            if (kind === 'van') assert.equal(cover, undefined);
            else assert.equal(cover.material, body.material);
        }
        car.dispose();
    }
});

test('bonnet surfaces are symmetric and door panels carry their finish through the hinge travel', () => {
    const T=require('../engine/three.module.min.js');
    const {carCabin}=require('../game/vehicle-cabin.js');
    const cast=new T.Raycaster(), down=new T.Vector3(0,-1,0);
    for (const [kind,spec] of Object.entries(specs)) {
        const car=createVehicle(kind), c=carCabin(kind);
        const bonnet=car.root.getObjectByName('hood-panel-skin');
        car.root.updateMatrixWorld(true);
        for (const row of [.29,.55,.76]) {
            const heights=[-1,1].map(side=>{
                cast.set(new T.Vector3(side*spec.w*.30,spec.roof+.5,spec.front+(c.hingeZ-spec.front)*row),down);
                return cast.intersectObject(bonnet,false)[0]?.point.y;
            });
            assert.ok(Math.abs(heights[0]-heights[1])<.009,kind+' row '+row+' '+heights.join('/'));
        }
        for (const side of [-1,1]) {
            const door=car.root.getObjectByName(side<0?'driver-door':'passenger-door');
            const layer=door.children[0], buffer=layer.geometry, tint=layer.material;
            for (const opening of [0,.5,1]) {
                car.update(.08,0,0,false,false,0,{doorSide:side,doorOpen:opening,cameraDistance:2});
                car.root.updateMatrixWorld(true);
                const handle=door.localToWorld(new T.Vector3(0,c.handleY,c.doorLength*.77));
                assert.ok(side*handle.x>=spec.w-.17,kind+' handle cuts into body');
                assert.equal(layer.geometry,buffer);
                assert.equal(layer.material,tint);
            }
        }
        car.dispose();
    }
});

test('garage refuelling and removable taxi roof sign persist into the near and far models',()=>{
    const {places}=require('../game/world-layout.js'), sim=new Simulation(undefined,'free-drive');
    sim.home.avatar=null;
    const taxi=sim.cars.find(car=>car.kind==='taxi');
    Object.assign(taxi,{x:places.garage.x+3,z:places.garage.z,yaw:0,speed:0,vx:0,vz:0,auto:false});
    Object.assign(sim.hero,{x:taxi.x-.90,z:taxi.z+.45});
    assert.match(vehiclePanel(sim),/Снять шашки/);
    sim.money=220;
    const money=sim.money;
    vehicleAction(sim,'motor-taxi-sign');
    assert.match(vehiclePanel(sim),/Поставить шашки/);
    assert.match(vehiclePanel(sim),/Заправить бак/);
    vehicleAction(sim,'motor-refuel');
    assert.equal(taxi.systems.fuel,100);
    assert.ok(sim.money<money);
    const restored=new Simulation(JSON.parse(JSON.stringify(sim.snapshot())),'free-drive');
    const saved=restored.cars.find(c=>c.id===taxi.id).systems;
    assert.equal(saved.fuel,100);
    const model=createVehicle('taxi',taxi.color,false,taxi.id);
    for (const show of [false,true]) {
        model.update(.1,0,0,false,false,0,{systems:{...saved,taxiSign:show}});
        for (const name of ['taxi-roof-sign','low-taxi-roof-sign'])
            assert.equal(model.root.getObjectByName(name).visible,show);
    }
    assert.equal(saved.taxiSign,false);
    model.dispose();
});

test('the seated driver and winter headwear clear each cabin roof', () => {
    const { Box3 } = require('../engine/three.module.min.js');
    for (const [kind, spec] of Object.entries(specs)) {
        const car = createVehicle(kind, undefined, false, 'test-driver-3');
        for (const driver of ['occupied','npcDriver']) {
            car.update(.1, 0, 0, false, false, 0, { [driver]: true, cameraDistance: 3 });
            const head = car.root.getObjectByName('driver-head');
            const bounds = new Box3();
            head.updateWorldMatrix(true, true);
            head.traverseVisible(mesh => {
                if (!mesh.isMesh) return;
                mesh.geometry.computeBoundingBox();
                bounds.union(mesh.geometry.boundingBox.clone().applyMatrix4(mesh.matrixWorld));
            });
            assert.ok(bounds.max.y > spec.belt, kind + ' eye level');
            assert.ok(bounds.max.y <= spec.roof - .032, kind + ' head clearance ' + (spec.roof - bounds.max.y));
        }
        car.dispose();
    }
});

test('the van side door opens from the pavement, admits cargo, and restores both model detail levels', () => {
    const { toWorld } = require('../game/collision.js');
    const { places } = require('../game/world-layout.js');
    const sim = new Simulation(undefined,'free-drive');
    sim.home.avatar=null;
    const van=sim.cars.find(car => car.id==='service-van');
    Object.assign(van,{ x:places.market.x,z:places.market.z,yaw:.57,speed:0,vx:0,vz:0 });
    Object.assign(sim.hero,toWorld(van,1.48,.56));
    assert.match(vehiclePanel(sim),/Открыть сдвижную дверь/);
    vehicleAction(sim,'motor-side-cargo');
    assert.equal(van.systems.sideCargo,true);
    assert.match(vehiclePanel(sim),/Загрузить инструменты/);
    vehicleAction(sim,'motor-tools');
    assert.equal(van.systems.cargo,'tools');
    assert.equal(van.systems.boot,false);
    const restored=new Simulation(JSON.parse(JSON.stringify(sim.snapshot())),'free-drive');
    const saved=restored.cars.find(car => car.id===van.id);
    assert.equal(saved.systems.sideCargo,true);
    const model=createVehicle('van',van.color,false,van.id);
    model.update(.1,0,0,false,false,0,{systems:saved.systems,snapshotPose:true});
    const close=model.root.getObjectByName('cargo-sliding-door'),far=model.root.getObjectByName('low-cargo-sliding-door');
    assert.ok(close.position.x>.10 && close.position.z>1);
    assert.ok(close.position.equals(far.position));
    assert.ok(close.getObjectByName('cargo-door-rollers-and-trim'));
    assert.equal(close.getObjectByName('depot-door-sign').parent,close);
    model.update(.1,4,0,false,false,0,{systems:saved.systems,snapshotPose:true});
    assert.equal(close.position.length(),0);
    model.dispose();
});

test('the depot van keeps its ladder at both viewing distances and the support follows the raised hood', () => {
    const depot = createVehicle('van', undefined, false, 'service-van');
    const traffic = createVehicle('van', undefined, false, 'traffic-3');
    assert.equal(traffic.root.getObjectByName('depot-van-rack'), undefined);
    const rack = depot.root.getObjectByName('depot-van-rack'), low = depot.root.getObjectByName('low-depot-van-rack');
    assert.ok(low.geometry.getAttribute('position').count < rack.geometry.getAttribute('position').count);
    const stay = depot.root.getObjectByName('bonnet-support'), snow = depot.root.getObjectByName('packed-arch-snow');
    assert.equal(stay.visible,false);
    for (let i=0;i<30;i++) depot.update(.1,0,0,false,false,0,{ cameraDistance:3,snowfall:1,systems:{hood:true} });
    assert.equal(stay.visible,true);
    assert.ok(Number.isFinite(stay.scale.y) && stay.scale.y > .1);
    assert.equal(snow.visible,true);
    depot.update(.1,0,0,false,false,0,{cameraDistance:19,snapshotPose:true,systems:{hood:false}});
    assert.equal(stay.visible,false);
    assert.equal(snow.visible,false);
    depot.dispose(); traffic.dispose();
});

test('rear wipers sweep, park and clear accumulated ice on both rear window types', () => {
    for (const kind of ['hatch', 'wagon']) {
        const car = createVehicle(kind), wiper = car.root.getObjectByName('rear-window-wiper');
        const ice = wiper.getObjectByName('rear-wiper-ice');
        if (kind === 'hatch') assert.equal(wiper.parent.parent.name, 'boot-lid');
        function tick(wipers, snow, steps) {
            for (let i = 0; i < steps; i++)
                car.update(.1, 0, 0, false, false, 0, { cameraDistance: 3, snowfall: snow, systems: { wipers } });
        }
        tick(false, 1, 25);
        const park = wiper.rotation.z;
        assert.equal(ice.visible, true);
        tick(true, 1, 8);
        assert.ok(wiper.rotation.z > park + .5);
        assert.equal(ice.visible, false);
        tick(false, 0, 24);
        assert.equal(wiper.rotation.z, park);
        car.dispose();
    }
});

test('exterior details follow the real window, lamp and wheel assemblies', () => {
    const car = createVehicle('coupe');
    const { root } = car;
    const wheel = root.getObjectByName('steered-wheel');
    const rotor = wheel.getObjectByName('brake-rotor'), caliper = wheel.getObjectByName('brake-caliper');
    const window = root.getObjectByName('side-window'), glassEdge = window.getObjectByName('side-glass-thickness');
    const lens = root.getObjectByName('headlamp-clear-shell'), broken = root.getObjectByName('cracked-left-headlamp');
    assert.equal(caliper.parent, wheel);
    assert.equal(rotor.parent.parent, wheel);
    assert.equal(glassEdge.parent, window);
    assert.equal(lens.visible, true);
    assert.equal(broken.visible, false);

    car.update(.12, 8, .4, true, false, .6, {
        cameraDistance: 4, systems: { leftLamp: false, windowsOpen: true, dents: { frontLeft: .45 } }
    });

    assert.notEqual(rotor.parent.rotation.x, 0);
    assert.notEqual(wheel.rotation.y, 0);
    assert.equal(Math.abs(caliper.rotation.x), 0);
    assert.ok(window.position.y < 0);
    assert.equal(lens.visible, false);
    assert.equal(broken.visible, true);
    assert.equal(root.getObjectByName('tyre-tread-and-marking').visible, true);
    car.update(.12, 8, 0, false, false, 0, { cameraDistance: 20, systems: {} });
    assert.equal(lens.visible, true);
    assert.equal(broken.visible, false);
    assert.equal(root.getObjectByName('tyre-tread-and-marking').visible, false);
    car.dispose();
});

test('the common fleet retains low detail meshes and fitted exterior geometry', () => {
    for (const kind of Object.keys(specs)) {
        const car = createVehicle(kind);
        const { root } = car;
        const parts = ['headlamp-reflector', 'window-frit-and-demister', 'charging-flap-paint', 'wheel-arch-liners', 'undercarriage-and-protection'];
        if (kind === 'hatch') parts.push('liftgate-demister');
        if (kind === 'suv') parts.push('visible-suspension');
        for (const name of parts) {
            const detail = root.getObjectByName(name);
            assert.ok(detail?.geometry.getAttribute('position').array.every(Number.isFinite), `${kind} ${name}`);
        }
        assert.ok(root.getObjectByName('low-panel-skin').geometry.getAttribute('position').count > 0, kind);
        car.dispose();
    }
});

test('the snow blade and recovery bed keep their shape and pose across vehicle detail levels', () => {
    const camera = new PerspectiveCamera();
    camera.position.set(0, 5, 42);
    camera.updateMatrixWorld();
    for (const [kind, name, systems] of [['utility', 'snow-plough', { plough: true }], ['towtruck', 'tow-platform', { bedDrop: 1 }]]) {
        const car = createVehicle(kind);
        car.root.updateMatrixWorld();
        car.root.children[0].update(camera);
        const close = car.root.getObjectByName(name);
        const distant = car.root.getObjectByName(`low-${name}`);
        assert.equal(close.parent.parent.visible, false);
        assert.equal(distant.parent.visible, true);
        const detailed = close.children[0].geometry.getAttribute('position');
        const simplified = distant.children[0].geometry.getAttribute('position');
        assert.ok(simplified.count > 0 && simplified.count < detailed.count);
        assert.ok(simplified.array.every(Number.isFinite));
        const restY = close.position.y, restPitch = close.rotation.x;
        car.update(.12, 0, 0, false, false, 0, { snapshotPose: true, systems });
        assert.ok(close.position.y !== restY || close.rotation.x !== restPitch);
        assert.ok(close.position.equals(distant.position));
        assert.ok(close.rotation.equals(distant.rotation));
        car.dispose();
    }
});

test('the garage opens and saves the fitted hood while Ladoga variants stay tied to the vehicle', () => {
    const sim = new Simulation(undefined, 'free-drive');
    const car = sim.cars.find(car => car.id === 'garage-hatch');
    sim.home.avatar = null;
    Object.assign(sim.hero, { x: car.x - 1.8, z: car.z + .5 });
    assert.match(vehiclePanel(sim), /Поднять капот/);
    assert.equal(vehicleAction(sim, 'motor-hood').inspectHood, true);
    assert.equal(car.systems.hood, true);
    const loaded = new Simulation(JSON.parse(JSON.stringify(sim.snapshot())), 'free-drive');
    const saved = loaded.cars.find(vehicle => vehicle.id === car.id);
    assert.equal(saved.systems.hood, true);
    const model = createVehicle(saved.kind, saved.color, false, saved.id);
    model.update(.1, 0, 0, false, false, 0, { systems: saved.systems, snapshotPose: true });
    assert.ok(model.root.getObjectByName('service-hood').rotation.x > 1);
    assert.equal(model.root.getObjectByName('power-unit').visible, true);
    assert.equal(model.root.userData.ladogaSeries, ladogaSeries(car.id));
    model.update(.1, 3, 0, false, false, 0, { systems: saved.systems, snapshotPose: true });
    assert.equal(model.root.getObjectByName('service-hood').rotation.x, 0);
    assert.equal(model.root.getObjectByName('power-unit').visible, false);
    model.dispose();
});
