'use strict';

const { streetscape } = require('./world-layout.js');
const { schoolOutside } = require('./school-site.js');

// A stop at the serving window, on the pavement just outside the shop collision box.
function windowAt(style, label) {
    const shop = streetscape.find(o => o.kind === 'shop' && o.z === 43 && o.style === style);
    return { x: shop.x, z: shop.z - shop.d / 2 - 1.2, label };
}

exports.warmRoute = {
    title: 'Тёплый рейс',
    person: 'inna',
    pay: 320,
    bonus: 90,
    hotMinutes: 15,
    radius: 2.3,
    route: [
        windowAt(2, 'Кофейня'),
        windowAt(0, 'Пекарня'),
        { x: schoolOutside.x, z: schoolOutside.z, label: schoolOutside.label }
    ],
    steps: ['Забрать термос', 'Взять булочки', 'Передать заказ вахтёру']
};
