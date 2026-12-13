"use strict";
const city_timetables_js_1 = require("./city-timetables.js");
const vehicle_road_js_1 = require("./vehicle-road.js");
const region_layout_js_1 = require("./region-layout.js");
const region_traffic_js_1 = require("./region-traffic.js");
const vehicle_cabin_js_1 = require("./vehicle-cabin.js");
const collision_js_3 = require("./collision.js");
const world_layout_js_1 = require("./world-layout.js");
const sim_navigation_js_1 = require("./sim-navigation.js");
const waterReserve = { x: 451.7, z: 43.8, yaw: 0 };
function newCar(id, kind, x, z, yaw, color) {
    return { id, kind, x, y: 0, z, yaw, color, speed: 0, steer: 0, health: 100, lights: true, braking: false, police: false, wheel: 0, vx: 0, vz: 0, auto: false, lane: 0, s: 0 };
}
function trafficCar(id, kind, lane, s, color, police = false) {
    const p = sim_navigation_js_1.lanes[lane].at(s);
    return { ...newCar(id, kind, p.x, p.z, p.yaw, color), lane, s, auto: true, police };
}
function startingCars() {
    const bay = require("./canal-walk.js").marketBay;
    const fleet = [
        newCar('garage-hatch', 'hatch', -35.1, 39, 2.36, '#c56742'),
        newCar('market-sedan', 'sedan', bay.parkedX, bay.centreZ, -Math.PI / 2, '#437c80'),
        { ...newCar('service-van', 'van', world_layout_js_1.places.damaged.x, world_layout_js_1.places.damaged.z, -3.11, '#9bb3b3'), health: 42 },
        trafficCar('traffic-1', 'sedan', 0, 91, '#6c7394'),
        trafficCar('traffic-2', 'hatch', 1, 173, '#ceac65'),
        trafficCar('traffic-3', 'van', 0, 213, '#7495a0'),
        trafficCar('traffic-4', 'hatch', 1, 47, '#905867'),
        trafficCar('patrol-1', 'sedan', 0, 137, '#d0d9d8', true),
        trafficCar('patrol-2', 'sedan', 1, 293, '#b9cbcc', true),
        trafficCar('patrol-3', 'sedan', 0, 310, '#c8d3d3', true)
    ];
    const displayFleet = [
        ['fleet-taiga', 'suv', -29.85, 48.9, Math.PI / 2, '#748479'],
        ['fleet-burevestnik', 'pickup', -825, -113, Math.PI / 2, '#aa8555'],
        ['fleet-iskra', 'coupe', -30, -666, Math.PI / 2, '#ab594b'],
        ['fleet-dam-taiga', 'suv', 815, -166, 0, '#526f6f'],
        ['fleet-mill-burevestnik', 'pickup', 167, 678, Math.PI / 2, '#546985'],
        ['fleet-shuttle', 'van', 20, -40, Math.PI / 2, '#d4aa54'],
        ['fleet-veter', 'motorcycle', -32.2, 39, 2.36, '#a33e29'],
        ...vehicle_cabin_js_1.extraFleet
    ];
    for (const [id, kind, x, z, yaw, color] of displayFleet)
        fleet.push(newCar(id, kind, x, z, yaw, color));
    const disabled = newCar('fleet-story-bridge-hatch', 'hatch', 50.1, 98.5, 0, '#587681');
    disabled.health = 24;
    fleet.push(disabled);
    Object.assign(fleet[8], { x: -1.6, z: -41.2, yaw: Math.PI / 2, auto: false });
    Object.assign(fleet[9], { x: -8, z: -41.2, yaw: Math.PI / 2, auto: false });
    for (let i = 2; i < sim_navigation_js_1.firstRegionalLane; i++) {
        const kind = i % 3 === 0 ? 'van' : i % 3 === 1 ? 'sedan' : 'hatch';
        fleet.push(trafficCar('outer-' + i, kind, i, sim_navigation_js_1.lanes[i].length * (i % 2 === 0 ? .38 : .71), ['#6d9b99', '#bd7c54', '#687ca0'][i % 3]));
    }
    for (let i = 0; i < region_traffic_js_1.regionalCircuits.length; i++) {
        const lane = sim_navigation_js_1.firstRegionalLane + 2 * i, loop = sim_navigation_js_1.lanes[lane], district = region_traffic_js_1.regionalCircuitDistricts[i], site = region_layout_js_1.regionSites.find(site => site.id === district);
        const start = site ? loop.nearest(site.stop).s : loop.length * .67;
        const suburbKinds = ['coupe', 'pickup', 'suv', 'pickup', 'coupe'];
        const kind = i < 5 ? (i === 0 || i === 2 ? 'hatch' : 'van') : suburbKinds[(i - 5) % suburbKinds.length];
        const colors = ['#70a19e', '#b4925b', '#8f9ea1', '#6b8267', '#a16b52'];
        fleet.push(trafficCar('region-' + district + '-out', kind, lane, loop.wrap(start - 38), colors[i % colors.length]));
        const inbound = sim_navigation_js_1.lanes[lane + 1];
        const inboundKind = i < 5 ? 'sedan' : suburbKinds[(i - 3) % suburbKinds.length];
        fleet.push(trafficCar('region-' + district + '-in', inboundKind, lane + 1, inbound.wrap(inbound.nearest(loop.at(start)).s + 39), i < 5 ? '#a3725a' : colors[(i + 2) % colors.length]));
        if (site)
            fleet.push(trafficCar('region-' + district + '-patrol', 'sedan', lane, loop.wrap(start + 62), '#b8c8c9', true));
    }
    const beltLane = sim_navigation_js_1.firstRegionalLane + region_traffic_js_1.regionalCircuitDistricts.indexOf('belt') * 2;
    const reserve = newCar('region-water-reserve', 'sedan', waterReserve.x, waterReserve.z, waterReserve.yaw, '#b6c7c7');
    fleet.push({ ...reserve, police: true, lane: beltLane, s: sim_navigation_js_1.lanes[beltLane].nearest(reserve).s });
    for (const item of city_timetables_js_1.trafficDuties) {
        const { laneIndex, s } = (0, city_timetables_js_1.dutyLane)(item), lane = sim_navigation_js_1.lanes[laneIndex];
        for (const offset of [0, -7, 7, 13, -13, 21, -21, 31, -31]) {
            const candidate = trafficCar(item.id, item.kind, laneIndex, lane.wrap(s + offset), item.color);
            if ((0, collision_js_3.hullFits)(candidate, candidate, fleet)) {
                fleet.push(candidate);
                break;
            }
        }
    }
    const workVan = fleet.find(car=>car.id==='service-van');
    (0,vehicle_road_js_1.equipment)(workVan).dents.rearRight=.32;
    return fleet;
}
module.exports={newCar,trafficCar,startingCars};
