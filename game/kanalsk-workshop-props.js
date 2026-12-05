'use strict';

const steel = '#586b6c', dark = '#404d4e', wood = '#ae865e', brass = '#c8ac73', snow = '#ced9d7';
const minute = a => a.day * 1440 + a.minutes;
const clamp = (n, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, n));
const bit = (s, n) => ((s.mask || 0) & (1 << n)) !== 0;

function bench(v, width = 2.7) {
    v.mesh(b => {
        b.box(0, .91, -1.02, width, .11, .92, wood);
        for (const x of [-width * .42, width * .42]) {
            for (const z of [-1.34, -.71]) b.box(x, .43, z, .075, .86, .075, steel);
            b.box(x, .3, -1.02, .06, .075, .73, dark);
        }
    }, 'Рабочий стол');
}

function awning(v, title, width = 3.5) {
    v.mesh(b => {
        b.box(0, 1.52, -2, width, 3.04, .11, '#81928b');
        for (const x of [-width * .49, width * .49])
            b.box(x, 1.52, -1.8, .09, 3.03, .42, steel);
        b.box(0, 3.10, -1.32, width + .20, .11, 1.61, steel, [.055, 0, 0]);
        b.box(0, 3.17, -1.32, width + .21, .055, 1.63, snow, [.055, 0, 0]);
    }, 'Открытая рабочая галерея');
    v.sign(title, 0, 2.57, -1.91, width * .86, .38);
}

function put(mesh, x, y, z) { mesh.position.set(x, y, z); return mesh; }
function part(v, x, y, z, name, paint) { return put(v.mesh(paint, name), x, y, z); }
function worker(v, variant, x = 1.5, z = -1, yaw = -.65, uniform) { return v.person(variant, x, z, yaw, 'resident', uniform); }
function animatePerson(actor, a, moving = false, posture) {
    actor.update(a.c.dt || 0, moving ? .85 : 0, false, posture || { conversation: true });
}
function wheel(b, x, y, z, r) {
    b.rod([x - .105,y,z], [x + .105,y,z], r, '#353d3c');
    b.rod([x - .109,y,z], [x + .109,y,z], r * .55, '#8e9287');
}

function pick(a, labels, callback) { return labels.map((label, n) => [label, () => callback(n)]); }
function message(a, text) { a.menu(text, []); }
function route(a, index, text) { a.pin(index); message(a, text); }
function until(a, target, body) {
    if(target<=minute(a))return message(a,body);
    const remaining=target-minute(a),clock=target%1440;
    a.menu(body,[['Дождаться назначенного времени',()=>a.wait(clock,Math.floor(remaining/1440))]]);
}
function scene(id, title, note, points, interact, build) { return {id, title, note, points, interact, build}; }

module.exports = { steel, dark, wood, brass, snow, minute, clamp, bit, bench, awning, put, part, worker, animatePerson, wheel, pick, message, route, until, scene };
