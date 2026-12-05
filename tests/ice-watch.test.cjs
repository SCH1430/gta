const { test } = require('node:test');
const assert = require('node:assert/strict');
const T = require('../engine/three.module.min.js');
const { createIceWatch, guides } = require('../game/ice-watch.js');
const { createFrostSheets } = require('../game/frost-sheets.js');
const { Simulation } = require('../game/sim.js');
const { frozenRoads } = require('../game/weather.js');
const { tyreGrip } = require('../game/vehicle-road.js');
const { roadAhead } = require('../game/road-advisory.js');
const { ReplayRecorder, replayAt, validReplay } = require('../game/replay.js');
const { groundHeight, isBlocked } = require('../game/world-layout.js');
const { routeTo } = require('../game/ui-navigation.js');

test('two roadside treatments change grip, advisory and world state through a restored shift', () => {
    const scene = new T.Scene(), sim = new Simulation(), watch = createIceWatch(scene);
    const updateFrost = createFrostSheets(scene), camera = new T.PerspectiveCamera();
    const [depot, viaductPost, bridgePost, freightPost] = guides;
    const [viaduct, bridge, freight] = frozenRoads;
    sim.elapsed = 230;
    sim.iceTreatments = watch.treatments;
    let menu;
    const c = {
        sim, zone: 'street', calendarMinutes: sim.cityCalendarMinutes,
        choose(_title, choices, body) { menu = { choices, body }; },
        addMapPin() {}, record() {}, notify() {}, persist() {}
    };
    function at([, x, z], id) {
        c.player = { x, z, y: groundHeight(x, z), speed: 0 };
        c.weather = sim.roadWeather(c.calendarMinutes);
        assert.ok(watch.actions(c).some(action => action.id === id));
        watch.act(id, c);
        return menu;
    }
    function bridgeView() {
        const weather = sim.roadWeather(c.calendarMinutes);
        camera.position.set(bridge.x, 2, bridge.z);
        watch.preview(weather, bridge);
        updateFrost(weather, camera);
        const frost = scene.getObjectByName(bridge.name);
        const grit = scene.getObjectByName(bridge.name + ' · песчаная смесь');
        return { glaze: frost.material.opacity, grit: grit.visible };
    }

    const car = { kind: 'hatch', x: bridge.x, z: bridge.z, speed: 6, yaw: bridge.yaw, steer: 0 };
    const original = sim.roadWeather();
    const before = bridgeView();
    assert.ok(before.glaze > .20 && !before.grit);
    assert.match(roadAhead(car, original, false), /Портовый мост/);
    assert.equal(at(bridgePost, 'bridge').choices.length, 1);

    at(depot, 'depot').choices[0].run();
    assert.match(watch.agenda(c)[0].goal, /два участка/);
    const treatment = at(bridgePost, 'bridge').choices[0];
    treatment.run();
    treatment.run();
    watch.restore(JSON.parse(JSON.stringify(watch.save())));
    assert.equal(watch.treatments(c.calendarMinutes), bridge.treatment);
    const after = bridgeView();
    const updated = sim.roadWeather();
    assert.ok(after.glaze < before.glaze / 2 && after.grit);
    assert.ok(tyreGrip(car, null, updated).mean > tyreGrip(car, null, original).mean + .35);
    assert.equal(roadAhead(car, updated, false), '');
    assert.match(watch.agenda(c)[0].goal, /один участок/);

    at(viaductPost, 'viaduct').choices[0].run();
    assert.equal(at(freightPost, 'freight').choices.length, 1);
    assert.equal(watch.treatments(c.calendarMinutes), bridge.treatment | viaduct.treatment);
    assert.ok(!(watch.treatments(c.calendarMinutes) & freight.treatment));
    const funds = sim.money;
    const receipt = at(depot, 'depot').choices[0];
    receipt.run();
    receipt.run();
    watch.restore(watch.save());
    assert.equal(at(depot, 'depot').choices.length, 1);
    assert.equal(sim.money - funds, 460);
    assert.deepEqual(watch.agenda(c), []);

    const recorder = new ReplayRecorder(), record = { hero: sim.hero, clock: c.calendarMinutes, tram: -1,
        wanted: 0, driven: null, cars: [], people: [], roadTreatments: sim.roadWeather().roadTreatments };
    recorder.capture({ ...record, time: 230 });
    recorder.capture({ ...record, time: 231 });
    const clip = JSON.parse(JSON.stringify(recorder.clip()));
    assert.ok(validReplay(clip));
    assert.equal(replayAt(clip, .5).roadTreatments, bridge.treatment | viaduct.treatment);
    c.calendarMinutes = 1440 + 360;
    assert.equal(watch.treatments(c.calendarMinutes), 0);
    assert.equal(bridgeView().grit, false);
    assert.match(at(depot, 'depot').choices[0].label, /Взять ведомость/);
});

test('the depot and roadside posts have clear pedestrian approaches', () => {
    for (const [label, x, z] of guides) {
        assert.equal(isBlocked(x, z, .30, false, groundHeight(x, z) + .12), false, label);
        const end = routeTo({ x: 12, z: -39 }, { x, z }, 'walk').path.at(-1);
        assert.ok(end && Math.hypot(end.x - x, end.z - z) < 1.5, label);
    }
});
