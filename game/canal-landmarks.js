'use strict';

const { canal } = require('./world-expansion-layout.js');

const snow = '#d8e1e3';
const foundry = { body: '#925a48', shadow: '#4e3738', trim: '#c68762', lamp: '#ffd093' };
const port = { body: '#397b79', shadow: '#28494f', trim: '#84b4ab', lamp: '#ffd49a' };

function addCanalQuays(b, segments) {
    for (const shore of [canal.north, canal.south]) {
        const side = shore === canal.north ? 1 : -1;
        for (const [start, end] of segments) {
            const a = Math.max(start, -173), c = Math.min(end, 172);
            if (c - a < .75)
                continue;
            const x = (a + c) * .5, face = shore + side * .359;
            b.box(x, -.58, face, c - a, .17, .065, '#354f5b');
            b.box(x, -.21, face, c - a, .18, .072, '#897967');
            for (let p = Math.ceil((a + .4) / 6) * 6; p < c - .4; p += 6) {
                b.box(p, -.04, face, .055, .67, .052, '#435864');
                if (p % 12 === 0) {
                    b.box(p, .34, shore + side * .29, .65, .18, .28, '#455a60');
                    b.box(p, .435, shore + side * .29, .62, .034, .284, snow);
                }
            }
        }
    }
}

function addPortTruss(b, x, side) {
    const nodes = [2.27, 3.54, 4.64, 5.07, 4.64, 3.54, 2.27];
    const rail = x + side * 6.85, outer = rail + side * .16, inner = rail - side * .16;
    const yBase = 1.61, start = 63, span = 3.5;
    b.box(rail, yBase, 73.5, .34, .22, 21, port.shadow);
    for (const [i, height] of nodes.entries()) {
        const z = start + i * span;
        b.beam(rail, yBase, z, rail, height, z, .22, port.body, true);
        b.box(inner, yBase, z, .087, .44, .56, port.trim);
        if (i === nodes.length - 1)
            continue;
        const nextZ = z + span, nextH = nodes[i + 1];
        b.beam(rail, height, z, rail, nextH, nextZ, .32, port.body, true);
        b.beam(outer, height + .047, z, outer, nextH + .047, nextZ, .066, snow, true);
        const [from, to] = i % 2 ? [height, yBase] : [yBase, nextH];
        b.beam(rail, from, z, rail, to, nextZ, .18, port.trim, true);
        b.box(inner, yBase + .16, z + span * .5, .10, .21, 1.18, port.shadow);
        b.lamp(inner - side * .056, yBase + .16, z + span * .5, .025, .07, .95, port.lamp);
    }
    for (const z of [63, 84]) {
        b.box(outer, -.03, z, .62, 1.93, 1.28, '#6b7d82');
        b.box(outer, .92, z, .73, .18, 1.38, '#97a4a4');
        b.box(rail, 2.48, z, .29, .28, .37, port.shadow);
        b.lamp(inner, 2.48, z, .041, .15, .25, port.lamp);
    }
}

function addFoundrySpan(b, x, side) {
    const rail = x + side * 6.85, outside = rail + side * .145;
    const start = 63, end = 84, length = end - start;
    b.box(rail, .86, (start + end) * .5, .44, .53, length, foundry.shadow);
    for (let i = 0; i < 7; i++) {
        const z = start + (i + .5) * length / 7;
        b.box(outside, .86, z, .19, .39, 2.91, foundry.body);
        for (const offset of [-1.15, 1.15])
            b.box(outside + side * .103, .86, z + offset, .036, .33, .078, foundry.trim);
    }
    for (const z of [start, end]) {
        b.box(outside, .22, z, .94, 1.60, 1.56, '#74696a');
        b.box(outside, .98, z, 1.04, .15, 1.66, '#a89b8c');
        b.box(rail, 1.75, z, .32, 1.17, .36, foundry.body);
        b.box(rail, 2.33, z, .38, .083, .42, snow);
        b.lamp(rail - side * .17, 2.00, z, .034, .17, .14, foundry.lamp);
    }
}

function canalBridgeStyle(x) {
    if (x === 46)
        return port;
    if (x === -126)
        return foundry;
    return null;
}

function addCanalBridgeSpan(b, x, side) {
    if (x === 46)
        addPortTruss(b, x, side);
    if (x === -126)
        addFoundrySpan(b, x, side);
}

module.exports = { addCanalQuays, addCanalBridgeSpan, canalBridgeStyle };
