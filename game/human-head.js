"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.haircut = haircut;
exports.hairline = hairline;
exports.hairForm = hairForm;
exports.humanHead = humanHead;
const T = require("../engine/three.module.min.js");
const human_albedo_js_1 = require("./human-albedo.js");
const human_profile_data_js_1 = require("./human-profile-data.js");
const human_complexion_js_1 = require("./human-complexion.js");
const human_headwear_js_1 = require("./human-headwear.js");
const human_head_shapes_js_1 = require("./human-head-shapes.js");
const templates = new Map(), hairMaterials = new Map(), earMaterials = new Map(), earMaps = new Map();
const pi = Math.PI;
const gauss = (v) => Math.exp(-v * v);
let scalpStudy;
function makeHairMaterial(color, id, cut, variant) {
    const key = [color, id, cut, variant].join('/');
    let material = hairMaterials.get(key);
    if (material)
        return material;
    scalpStudy ??= atob(human_profile_data_js_1.scalpLuma64);
    const w = human_profile_data_js_1.scalpWidth, h = human_profile_data_js_1.scalpHeight, pixels = new Uint8Array(w * h * 4);
    const base = new T.Color(color).convertLinearToSRGB();
    const portrait = (0, human_complexion_js_1.complexion)(id).map.image;
    const dye = (0, human_complexion_js_1.skinTint)(variant).clone().convertLinearToSRGB();
    const natural = variant === 0;
    const age = (0, human_head_shapes_js_1.facialAge)(id, variant);
    const thinning = T.MathUtils.smoothstep(age,.61,.94) * (cut === 'part' || cut === 'crop' || cut === 'buzz' ? .70 : .26);
    const scalp = [198*dye.r,151*dye.g,132*dye.b];
    const roots = [new T.Color('#322821'), new T.Color('#47372c'), new T.Color('#9b948a'), new T.Color('#352720')][id].convertLinearToSRGB();
    const short = cut === 'buzz' || cut === 'fade';
    const contrast = short ? .58 : id === 2 ? .83 : 1;
    const channels = ['r', 'g', 'b'];
    const ratios = channels.map(c => T.MathUtils.clamp(base[c] / roots[c], .55, 1.6));
    for (let u = 0; u < w; u++) {
        const a = 2 * pi * u / w, theta = (u / (w - 1) - .5) * 2 * pi, rim = hairline(id, variant, theta);
        const ix = Math.round((0, human_head_shapes_js_1.headU)(theta) * (portrait.width - 1));
        const extent = .19 + .15 * Math.sin(theta) ** 2 + .13 * gauss((Math.abs(theta) - 1.26) / .39);
        const edge = 1.4 + 1.8 * Math.sin(28 * a + .5 * Math.sin(5 * a)) + .9 * Math.sin(61 * a);
        for (let v = 0; v < h; v++) {
            const t = v / (h - 1), grain = .5 + .5 * Math.sin(u * 57.21 + v * 29.78 + 1.9 * Math.cos(u * 13.7 - v));
            const photo = scalpStudy.charCodeAt(id * w * h + v * w + u) / 115;
            const direction = u * 2.7 + v * 1.37 * Math.sin(a + .8) + .9 * Math.cos(a * 7 + t * 5);
            const fiber = .044 * Math.cos(direction) + .027 * Math.cos(direction * 2.41);
            const strand = 1 + (photo - 1) * contrast + .03 * (grain - .5) + fiber;
            const nape = 1 - .17 * (1 - t) ** 3, at = 4 * (v * w + u), shift = Math.max(0, strand - 1);
            const py = rim + (.269 - rim) * Math.sin(t * pi * .5);
            const iy = Math.round(T.MathUtils.clamp((human_albedo_js_1.faceTop - py) / human_albedo_js_1.faceHeight, 0, 1) * (portrait.height - 1));
            const offset = 4 * (iy * portrait.width + ix);
            const shell = T.MathUtils.smoothstep(t, .014, extent);
            const tintStrength = natural ? 0 : T.MathUtils.smoothstep(py, rim - .003, rim + .028);
            const parting = gauss((theta + .37 - .16*t) / (.09 + .22*t));
            const bare = thinning * T.MathUtils.smoothstep(t,.28,.91) * (.25 + .75*parting) * (.52 + .48*grain);
            for (let c = 0; c < 3; c++) {
                const channel = channels[c], raw = portrait.data[offset + c];
                const matched = raw * T.MathUtils.lerp(dye[channel], ratios[c], tintStrength);
                const groom = 255 * base[channel] * strand * nape + (5 - c) * shift;
                pixels[at + c] = Math.min(255, T.MathUtils.lerp(matched, T.MathUtils.lerp(groom,scalp[c],bare), shell));
            }
            pixels[at + 3] = Math.round(255 * T.MathUtils.clamp(v - edge - .7 * grain, 0, 1));
        }
    }
    const map = (0, human_albedo_js_1.rgbaTexture)(pixels, w, h);
    map.wrapS = T.RepeatWrapping;
    material = new T.MeshLambertMaterial({ map, side: T.DoubleSide, alphaTest: .46 });
    hairMaterials.set(key, material);
    return material;
}
const hairlines = [[0, .220], [.23, .221], [.48, .222], [.66, .217], [.83, .207], [.99, .202],
    [1.10, .189], [1.18, .167], [1.24, .155], [1.29, .166], [1.37, .174], [1.51, .178],
    [1.63, .176], [1.75, .171], [1.86, .162], [1.96, .148], [2.07, .128], [2.26, .116], [2.64, .108], [pi, .103]];
const roleCuts = ['wave', 'knot', 'part', 'bob'];
const { residentCuts } = require('./human-kits.js');
const styles = {
    fade: { height: .009, rim: .005, crest: -.01, sweep: .23, wave: .0013 },
    part: { height: .016, rim: .007, crest: -.48, sweep: .66, wave: .0017 },
    wave: { height: .025, rim: -.004, crest: .38, sweep: -.69, wave: .0035 },
    slick: { height: .010, rim: .008, crest: .29, sweep: .41, wave: .0012 },
    knot: { height: .011, rim: -.001, crest: -.26, sweep: .46, wave: .0014 },
    tail: { height: .010, rim: -.003, crest: .12, sweep: -.54, wave: .0013 },
    buzz: { height: .002, rim: .010, crest: 0, sweep: .025, wave: .0005 },
    curl: { height: .033, rim: -.002, crest: .13, sweep: -.15, wave: .0075 },
    crop: { height: .012, rim: .002, crest: -.25, sweep: .37, wave: .0021 },
    bob: { height: .024, rim: -.002, crest: .28, sweep: .43, wave: .0041 }
};
function haircut(id, variant) { return variant ? residentCuts[(variant - 1) % residentCuts.length] : roleCuts[id]; }
function hairline(id, variant, a) {
    const style = styles[haircut(id, variant)], m = Math.abs(a);
    let k = 1;
    while (k < hairlines.length - 1 && m > hairlines[k][0])
        k++;
    const l = hairlines[k - 1], r = hairlines[k];
    let rim = l[1] + (r[1] - l[1]) * (m - l[0]) / (r[0] - l[0]);
    const temple = gauss((m - .81) / .27);
    rim += .0018*Math.sin(13*a+variant)*Math.cos(4*a)*gauss(m/1.55);
    rim += style.rim * gauss(m / 1.03) + .006 * style.sweep * Math.sin(3 * a) * Math.max(0, Math.cos(a));
    rim += (haircut(id, variant) === 'part' ? .014 : haircut(id, variant) === 'buzz' ? .007 : .002) * temple;
    const sideburn = gauss((m - 1.24) / .16);
    if (haircut(id, variant) === 'knot' || haircut(id, variant) === 'tail')
        rim += .012 * sideburn + .0015 * gauss(m / .9);
    if (haircut(id, variant) === 'fade')
        rim += .008 * sideburn;
    if (haircut(id, variant) === 'bob')
        rim -= .058 * T.MathUtils.smoothstep(m, .91, 1.63);
    if (haircut(id, variant) === 'crop')
        rim -= .012 * gauss((a + .35) / .45);
    if (haircut(id, variant) === 'curl')
        rim -= .005 * (1 + .39 * Math.sin(a * 12 + .5)) * gauss(m / .82);
    if (haircut(id, variant) === 'wave' && !variant && id === 0)
        rim += .009 * gauss((a + .46) / .4) - .002 * gauss((a - .35) / .54);
    rim += .0021 * Math.sin(5 * a + .6) * gauss(m / .85) + .0010 * Math.sin(17 * a + .5) + .0007 * Math.cos(31 * a);
    const nape = T.MathUtils.smoothstep(m, 2.08, 2.91);
    return rim - nape * (.008 + .002 * Math.cos(11*a) + .0013 * Math.cos(23*a));
}
function hairForm(id, variant, a, t, hat) {
    const cut = haircut(id, variant), style = styles[cut];
    const coatClearance = .029+.021*T.MathUtils.smoothstep(Math.abs(a),1.38,2.55);
    const rim = Math.max(hairline(id,variant,a),coatClearance);
    const y = rim + (.269 - rim) * Math.sin(t * pi * .5), p = (0, human_head_shapes_js_1.skull)(id, a, y, variant);
    const sideFade = (cut === 'wave' || cut === 'fade' || cut === 'buzz' || cut === 'crop') ? gauss((Math.abs(a) - 1.62) / 1.01) : 0;
    const crest = Math.sin(pi * t) ** .72;
    const swept = .65 * Math.sin(3 * a + style.sweep * t * 4) + .35 * Math.sin(7 * a + 1.2 * t);
    const tuck = Math.min(1, t * 14 + .24), fade = (1 - t * t) * tuck;
    const strand = a + style.sweep * Math.sin(t * 1.6);
    const lock = Math.max(0, Math.sin(strand * 11 + 1.4 * Math.cos(a * 4) + .67 * Math.sin(t * 8)));
    const part = cut === 'part' ? .0057 * gauss((a - style.crest - .13 * Math.sin(t * 4)) / .067) * Math.sin(t * pi) : 0;
    const crown = style.height * ((.37 + .63 * gauss((a - style.crest) / 1.19)) * crest + .48 * t * t) - part;
    const wave = style.wave * (lock - .35) * Math.sin(pi * t);
    const bobThickness = cut === 'bob' ? .014 * T.MathUtils.smoothstep(Math.abs(a), .76, 1.70) * (1 - t * t) : 0;
    const lift = cut === 'wave' ? .0078 * gauss((a - .31 + .65 * t) / .57) * gauss((t - .38) / .21) : 0;
    const ridge = cut === 'curl' ? .0024 * Math.cos(17 * a + 4 * t) * crest : 0;
    const thick = (.0012 + style.height * (.40 + .23 * swept) * crest * (1 - .72 * sideFade)) * fade + bobThickness + .66 * lift + ridge;
    const x = p.x + thick * Math.sin(a) + .004 * style.sweep * crest - .35 * lift;
    const nape = T.MathUtils.smoothstep(Math.abs(a), 2.22, 2.91) * (1 - T.MathUtils.smoothstep(y,.078,.132));
    const z = p.z - thick * Math.cos(a) + .0014 * swept * crest + nape * .009;
    const height = y + crown + wave + lift + .0027 * swept * crest * (cut === 'buzz' ? .10 : 1);
    if (!hat || hat === 'earband')
        return { x, y: height, z };
    const brim = hat === 'flat' ? .193 : hat === 'earflap' ? .151 : hat === 'rail' ? .178 : .172;
    const covered = T.MathUtils.smoothstep(height, brim + .002, brim + .052);
    const fit = hat === 'shell' || hat === 'rail' ? 1 : .69;
    return {
        x: x * (1 - .31 * fit * covered), y: height - covered * Math.max(0, height - .230) * (fit + .10),
        z: .010 + (z - .010) * (1 - .29 * fit * covered)
    };
}
const lockMaterial = new T.MeshPhongMaterial({ vertexColors: true, specular: '#282220', shininess: 26 });
function looseLocks(id, variant, cut, hat, color) {
    if (cut === 'buzz' || cut === 'fade' || hat === 'earflap')
        return;
    const b = new human_head_shapes_js_1.Surface(), ink = new T.Color(), base = new T.Color(color);
    const old = (0, human_head_shapes_js_1.facialAge)(id, variant), longer = cut === 'curl' || cut === 'bob';
    const across = cut === 'wave' || cut === 'crop' || cut === 'part' ? -.22 : .13;
    const starts = hat === 'knit' ? [.37,.63,1.10,1.32,1.89] : hat && hat !== 'earband' ? [1.10, 1.32, 1.89] : [.32, .66, 1.06, 1.39, 2.00];
    const sides = variant ? 4 : 6, rows = variant ? 4 : 5;
    for (const side of [-1, 1]) {
        for (let n = 0; n < starts.length; n++) {
            if (!hat && !longer && starts[n] < 1.25) continue;
            const theta = side * starts[n] + across * (n < 2 ? 1 : .28);
            const fringe = hat === 'knit' && n < 2;
            const y0 = fringe ? .201 : hairline(id, variant, theta) + .023 + (n % 2) * .006;
            const reach = (fringe ? .025 : longer ? .032 : .020) + (n % 3) * .0035, bend = side * (.21 - .044 * n);
            const curl = cut === 'curl' ? .055 : .014;
            for (let row = 0; row <= rows; row++) {
                const t = row / rows, a = theta + bend * t + curl * Math.sin(1.3 * Math.PI * t), y = y0 - reach * t;
                const p = (0, human_head_shapes_js_1.skull)(id, a, y, variant), s = Math.sin(a), c = Math.cos(a);
                const flare = (.0011 + .0054 * Math.sin(Math.PI * t) + (longer ? .0022 * t : 0));
                const width = (.0026 + n % 3 * .00042) * (.20 + .80 * Math.sin(Math.PI * (.10 + .90 * t)));
                for (let i = 0; i <= sides; i++) {
                    const u = i / sides * Math.PI * 2, rise = flare + width * .52 * Math.cos(u), lateral = width * Math.sin(u);
                    const skin = .70 + .32 * (.5 + .5 * Math.cos(u)) + .050 * Math.cos(t * 9.8 + n);
                    ink.copy(base).lerp(old > .63 && (n === 1 || n === 3) ? silverHair : base, old > .75 ? .32 : .16).multiplyScalar(skin);
                    const k = b.vertex(p.x + s * rise + c * lateral, y, p.z - c * rise + s * lateral, i / sides, t, ink);
                    if (i && row)
                        b.quad(k - sides - 2, k - 1, k, k - sides - 1);
                }
            }
        }
    }
    const locks = new T.Mesh(b.build(), lockMaterial);
    locks.name = 'groomed-temple-and-nape-locks';
    return locks;
}
const silverHair = new T.Color('#c0b6a9');
let beardMaterial;
function beardFiber() {
    if (beardMaterial)
        return beardMaterial;
    const w = 96, h = 48, data = new Uint8Array(w * h * 4);
    for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
            const offset = (y * w + x) * 4, row = y / (h - 1);
            const hash = Math.imul(x + 11, 1597334677) ^ Math.imul(y + 63, 1640531513);
            const noise=((hash>>>7)&255)/255;
            const hair = .33 + .12*Math.cos(x*2.76+y*.66)+.54*noise;
            const edge = T.MathUtils.smoothstep(row,0,.18)*(1-T.MathUtils.smoothstep(row,.58,.98))*
                (.84+.16*Math.sin(x*1.9+y*.42));
            data[offset] = data[offset + 1] = data[offset + 2] = 150 + 91 * hair;
            data[offset + 3] = 255 * edge * (.53 + .47 * hair);
        }
    }
    const map = (0, human_albedo_js_1.rgbaTexture)(data, w, h);
    map.wrapS = T.RepeatWrapping;
    beardMaterial = new T.MeshPhongMaterial({ map, vertexColors: true, transparent:true, depthWrite:false, opacity:.44, alphaTest: .025, side: T.FrontSide, specular: '#211e1a', shininess: 16 });
    return beardMaterial;
}
function facialHair(id, variant, color) {
    const strength = id===0&&!variant ? .69 : (0, human_head_shapes_js_1.beardFor)(id, variant);
    if (strength < .20)
        return;
    const b = new human_head_shapes_js_1.Surface(), base = new T.Color(color), ink = new T.Color();
    const full = T.MathUtils.smoothstep(strength, .38, .87), old = (0, human_head_shapes_js_1.facialAge)(id, variant);
    const columns = variant ? 32 : 48, rows = variant ? 10 : 14;
    for (let j = 0; j <= rows; j++) {
        const t = j / rows;
        for (let i = 0; i <= columns; i++) {
            const theta = (i / columns * 2 - 1) * (1.56 + full * .31), a = Math.abs(theta), s = Math.sin(theta), c = Math.cos(theta);
            const upper = .077 + .066 * T.MathUtils.smoothstep(a, .20, 1.46) + .011 * full * T.MathUtils.smoothstep(a, .43, .90);
            const lower = .043 + .026 * T.MathUtils.smoothstep(a, .55, 1.73);
            const y = T.MathUtils.lerp(lower, upper, t), p = (0, human_head_shapes_js_1.skull)(id, theta, y, variant);
            const mane = gauss((a - .34) / .53) * (.31 + .68 * Math.sin(Math.PI * t));
            const grain = .75 + .23 * Math.cos(i * .92 + t * 3) ** 2;
            const coat = .00065 + full * (.0028 + .0054 * mane) * grain;
            const point = p.y - full * .0045 * (1 - t) ** 3 * gauss(a / .67);
            ink.copy(base).lerp(silverHair, .28 * T.MathUtils.smoothstep(old, .48, .85) * grain).multiplyScalar(.80 + .23 * grain);
            const k = b.vertex(p.x + s * coat, point, p.z - c * coat, i / columns * 2, t, ink);
            if (i && j)
                b.quad(k - columns - 2, k - 1, k, k - columns - 1);
        }
    }
    if (full > .55) {
        const n = 16, shape = (variant || id) % 3;
        for (let j = 0; j <= 4; j++) {
            for (let i = 0; i <= n; i++) {
                const extent = [.48, .57, .39][shape];
                const theta = (i / n * 2 - 1) * extent, t = j / 4, arch = 1 - Math.abs(theta) / extent;
                const tip = shape === 1 ? -.004 * (1 - arch) ** 2 : shape === 2 ? .0025 * (1 - arch) : 0;
                const y = .105 + .006 * arch + tip + .002 * Math.sin(theta * 14) + t * (.0041 + (.0018 + shape * .0008) * arch);
                const p = (0, human_head_shapes_js_1.skull)(id, theta, y, variant);
                const thick = .0007 + full * .0022 * arch * Math.sin(t * Math.PI);
                ink.copy(base).lerp(silverHair, .19 * old).multiplyScalar(.86 + .15 * arch);
                const k = b.vertex(p.x, y, p.z - thick, i / n, t, ink);
                if (i && j)
                    b.quad(k - n - 2, k - 1, k, k - n - 1);
            }
        }
    }
    const fiber=beardFiber().clone();
    fiber.opacity=.16+.69*strength;
    const result = new T.Mesh(b.build(),fiber);
    result.name = full > .50 ? 'sculpted-beard-and-moustache' : 'textured-stubble';
    return result;
}
function plait(color) {
    const surface = new human_head_shapes_js_1.Surface(), ink = new T.Color(color), shade = new T.Color();
    // Three interwoven strands taper to a bound end above the coat collar.
    for (let strand = 0; strand < 3; strand++) {
        for (let row = 0; row <= 20; row++) {
            const t = row / 20, a = t * Math.PI * 5 + strand * 2 * Math.PI / 3;
            const r = .009 - .0045 * t, x = Math.sin(a) * r + .026 * t;
            const z = .102 + .022 * Math.sin(Math.PI * t) + Math.cos(a) * r * .64;
            for (let col = 0; col <= 6; col++) {
                const turn = col * Math.PI / 3;
                shade.copy(ink).multiplyScalar(.84 + .23 * (.5 + .5 * Math.cos(turn + a)));
                const k = surface.vertex(x + r * Math.cos(turn), .177 - .116 * t, z + r * Math.sin(turn), col / 6, t, shade);
                if (row && col) surface.quad(k - 8, k - 1, k, k - 7, true);
            }
        }
    }
    const braid = new T.Mesh(surface.build(), lockMaterial);
    braid.name = 'winter-plait';
    return braid;
}
// Tapered, swept locks follow the skull, with darker roots and split tips.
function sweptLocks(id,variant,color,cut) {
    const b=new human_head_shapes_js_1.Surface();
    const hero=cut==='wave',curl=cut==='curl',bob=cut==='bob',rows=hero?10:7,cols=hero?9:6;
    const count=hero?38:22;
    for(let j=0;j<count;j++){
        const front=j<(hero?22:10);
        const a0=front?(-.96+1.99*j/(hero?21:9)):Math.PI*2*j/(count-1);
        const start=front ? .80-.31*(j%4)/4 : .57+.17*Math.cos(21*j);
        const length=front?(hero?.001:.005)+.002*Math.sin(j*17):bob?.012:.006;
        const sign=front?-1:(a0>Math.PI?-1:1);
        const width=front?.086+.031*Math.cos(j*5):.121;
        for(let n=0;n<=rows;n++){
            const u=n/rows,mid=Math.sin(Math.PI*u),t=start*(1-u)+.03+.084*(1+Math.sin(j*4))+(front?(hero?.036:0):.07);
            const sweep=sign*(hero?1.43:.43)*(u-.55)+.135*Math.sin(u*5+.2*j);
            const arc=(hero?.007:.006)*mid+(curl?.006*Math.sin(u*9):0)-.0015+.002*u**2;
            for(let k=0;k<=cols;k++){
                const phi=2*pi*k/cols;
                const spread=(.09+.95*Math.sin((.15+.85*u)*pi)**.72);
                const a=a0+sweep+width*spread*Math.sin(phi);
                const p=hairForm(id,variant,Math.atan2(Math.sin(a),Math.cos(a)),Math.min(t,.998));
                const depth=arc+spread*.005*Math.cos(phi);
                const fall=length*u**3;
                const index=b.vertex(p.x+depth*Math.sin(a),p.y+.48*depth-fall,p.z-depth*Math.cos(a),.5+a/(2*pi),.13+t*.74);
                if(k&&n)b.quad(index-cols-2,index-1,index,index-cols-1,true);
            }
        }
    }
    const mesh=new T.Mesh(b.build(),makeHairMaterial(color,id,cut,variant));
    mesh.name='swept-layered-locks';
    return mesh;
}
function hairSurface(role, id, variant, color, indoor, kit) {
    const b = new human_head_shapes_js_1.Surface(), cut = haircut(id, variant), hat = indoor && kit!=='baker' ? undefined : (0, human_headwear_js_1.wearableHeadwear)(role, variant, kit)?.cut;
    const covered = hat && hat !== 'earband', lead = role !== 'resident', rows = covered ? 8 : lead ? 15 : 10, cols = covered ? 42 : lead ? 68 : 46;
    for (let j = 0; j <= rows; j++)
        for (let i = 0; i <= cols; i++) {
            const a = (i / cols - .5) * 2 * pi, t = j / rows, p = hairForm(id, variant, a, t, hat);
            const off = b.vertex(p.x, p.y, p.z, i / cols, t);
            if (i && j)
                b.quad(off - cols - 2, off - 1, off, off - cols - 1);
        }
    const mat = makeHairMaterial(color, id, cut, variant), hair = new T.Mesh(b.build(), mat);
    hair.name = 'scalp-hair';
    if(!covered&&['wave','bob','curl','part'].includes(cut))hair.add(sweptLocks(id,variant,color,cut));
    const locks = looseLocks(id, variant, cut, hat, color);
    if (locks)
        hair.add(locks);
    if (role === 'resident' && variant === 10) {
        hair.add(plait(color));
    } else if (cut === 'knot' || cut === 'tail') {
        const pinned = cut === 'knot', knot = new human_head_shapes_js_1.Surface(), cols = 20, rows = 14;
        for (let j = 0; j <= rows; j++)
            for (let i = 0; i <= cols; i++) {
                const a = i / cols * 2 * pi, t = j / rows, e = (t - .5) * pi, r = Math.cos(e), s = Math.sin(e);
                const twist = pinned ? 4.3 : 1.7;
                const n = 1 + .095 * Math.sin(5 * a + e * twist) * r + .035 * Math.cos(9 * a - e * 3);
                const tailRadius = r * (.48 + .63 * t + .42 * gauss((t - .61) / .16) - .32 * gauss((t - .80) / .08));
                const x = pinned ? .036 * r * Math.sin(a) * n : .021 * tailRadius * Math.sin(a) * n + .012 * (1 - t) ** 2;
                const y = pinned ? .161 + .028 * s : .079 + .093 * t;
                const z = pinned ? .108 + .032 * r * Math.cos(a) * n - .009 * s : .107 + .027 * tailRadius * Math.cos(a) * n + .009 * Math.sin(2 * pi * t);
                const k = knot.vertex(x, y, z, .20 + .57 * i / cols + .10 * Math.sin(e), .10 + .83 * t);
                if (i && j)
                    knot.quad(k - cols - 2, k - 1, k, k - cols - 1, true);
            }
        const bun = new T.Mesh(knot.build(), mat);
        bun.name = pinned ? 'pinned-chignon' : 'bound-ponytail';
        hair.add(bun);
    }
    return hair;
}
function earSurface(id, variant) {
    const key = id + '/' + variant;
    let mat = earMaterials.get(key);
    let map = earMaps.get(id);
    if (!map) {
        const rgb = atob(human_profile_data_js_1.sideEars64), rgba = new Uint8Array(32 * 64 * 4);
        for (let i = 0; i < 32 * 64; i++) {
            for (let c = 0; c < 3; c++)
                rgba[i * 4 + c] = rgb.charCodeAt((id * 32 * 64 + i) * 3 + c);
            rgba[i * 4 + 3] = 255;
        }
        map = (0, human_albedo_js_1.rgbaTexture)(rgba, 32, 64);
        earMaps.set(id, map);
    }
    if (!mat) {
        mat = new T.MeshLambertMaterial({ map, color: (0, human_complexion_js_1.skinTint)(variant), side: T.DoubleSide, vertexColors: true });
        earMaterials.set(key, mat);
    }
    const ear = new human_head_shapes_js_1.Surface();
    const ink = new T.Color();
    const radii = [.012, .16, .31, .44, .55, .66, .77, .86, .94, 1, .95, .79];
    const shell = [.0011, .0021, .0034, .0048, .0060, .0062, .0071, .0087, .0074, .0048, .0018, -.0039];
    for (const side of [-1, 1]) {
        const form = (0, human_head_shapes_js_1.earsFor)(id, variant, side);
        const n = 24;
        for (let j = 0; j < radii.length; j++)
            for (let i = 0; i <= n; i++) {
                const a = i / n * 2 * pi, r = radii[j], back = Math.sin(a), height = Math.cos(a);
                const u = r * back, v = r * height;
                const y = form.height + form.size * (.027 * v + .0022 * u + .0012 * u * v) - form.drop * Math.max(0, -v) ** 2;
                const z = form.depth + form.size * ((.0148 + .0028 * v) * u + form.slope * v - .0029 * v * v);
                const root = Math.abs((0, human_head_shapes_js_1.skull)(id, side * (pi / 2 + (z - .006) * 10.2), y, variant).x);
                const bowl = gauss((u + .14) / .27) * gauss((v + .13) / .35);
                const antihelix = gauss((u - .35 + .28 * v * v) / .15) * gauss((v - .16) / .59);
                const helix = gauss((r - .86) / .107) * T.MathUtils.smoothstep(v, -.98, .18);
                const tragus = gauss((u + .68) / .14) * gauss((v + .17) / .18);
                const lobule = gauss((u + .025) / .42) * gauss((v + .85) / .25);
                const relief = .0028 * antihelix + .0018 * helix + .0032 * tragus + .0039 * lobule - .0034 * bowl;
                const fold = j < radii.length - 2 ? relief : 0;
                const x = side * (root + form.size * (shell[j] + fold) + .48 * form.flare * u - .0017 * v * v);
                const occlusion = .21 * bowl + .075 * gauss((r - .71) / .105) * T.MathUtils.smoothstep(u, .23, .85);
                const flush = .12 * (helix + .67 * lobule) * (1 - .22 * Math.max(0, -u));
                ink.setRGB(1 - occlusion * .70 + .03 * flush, 1 - occlusion - flush, 1 - occlusion * .96 - .63 * flush);
                const k = ear.vertex(x, y, z, .51 - .43 * u, .50 - .445 * v, ink);
                if (j && i)
                    ear.quad(k - n - 2, k - 1, k, k - n - 1, side > 0);
            }
    }
    const ears = new T.Mesh(ear.build(), mat);
    ears.name = 'auricles';
    return ears;
}
function neckSurface(id, variant) {
    const b = new human_head_shapes_js_1.Surface(), n = 36;
    const fit = (0, human_head_shapes_js_1.neckFit)(id, variant), ink = new T.Color();
    const rings = [[-.073, .082, .060, .016], [-.054, .073, .055, .017], [-.034, .064, .051, .018], [-.015, .056, .047, .018],
        [.005, .055, .048, .016], [.020, .052, .046, .017], [.038, .048, .044, .018], [.054,.046,.045,.020], [.068,.046,.047,.021], [.082, .049, .047, .020], [.105, .052, .049, .017]];
    for (let j = 0; j < rings.length; j++)
        for (let i = 0; i <= n; i++) {
            const a = (i / n - .5) * 2 * pi, [y, w, d, c] = rings[j], s = Math.sin(a), f = Math.cos(a);
            const tendon = (.0036 + .0015 * fit.old - .0013 * fit.young) * gauss((Math.abs(s) - (.22 + .65 * j / (rings.length - 1))) / .17) * Math.max(0, f) * gauss((y - .026) / .076);
            const larynx = (id % 2 === 0 ? .0028 : .0011) * gauss(s / .24) * gauss((y - .034) / .013);
            const fold = fit.old * Math.max(0, f) * (.003 * gauss((y - .010) / .012) + .0015 * gauss((y - .039) / .009));
            const shape = 1 - T.MathUtils.smoothstep(Math.abs(y - .016), .063, .091);
            const x = s * (w + tendon) * (1+.112*gauss((y-.035)/.045)) * T.MathUtils.lerp(1, fit.width, shape), z = c - f * (d * T.MathUtils.lerp(1, fit.depth, shape) + tendon + larynx + fold);
            const collarShade = .29 * (1 - T.MathUtils.smoothstep(y,.013,.056)) * (.88 - .12*f);
            const shade = 1 - (.14+.38*Math.max(0,-f))*gauss((y-.084)/.035) - collarShade - fit.old * Math.max(0, f) * .14 * gauss((y - .024) / .008);
            ink.setRGB(shade, shade * (1 - .02 * fit.old), shade);
            const k = b.vertex(x, y + .0034 * Math.max(0, -f) * gauss((y - .054) / .036), z, i/n, .12 + (.11 - y) / .24, ink);
            if (i && j)
                b.quad(k - n - 2, k - 1, k, k - n - 1);
        }
    const material = (0, human_complexion_js_1.complexion)(id, true, variant).clone();
    material.vertexColors = true;
    const geometry = b.build(), normals = geometry.attributes.normal;
    const normal = new T.Vector3(), other = new T.Vector3();
    for (let j=0; j<rings.length; j++) {
        const k=j*(n+1);
        normal.fromBufferAttribute(normals,k).add(other.fromBufferAttribute(normals,k+n)).normalize();
        for (const i of [k,k+n]) normals.setXYZ(i,normal.x,normal.y,normal.z);
    }
    const neck = new T.Mesh(geometry, material);
    neck.name = 'cervical-muscles';
    return neck;
}
function humanHead(role, variant = 0, skin = '#be8f76', hair, indoor = false, kit) {
    const id = (0, human_head_shapes_js_1.identity)(role, variant), v = (0, human_head_shapes_js_1.faceVariant)(role, variant);
    const tone = role === 'courier' ? '#483b34' : role === 'resident' && hair ? hair : ['#322821', '#47372c', '#9b948a', '#38251e'][id];
    const key = [role, v, skin, tone, indoor, kit].join('/');
    let template = templates.get(key);
    if (!template) {
        const material = (0, human_complexion_js_1.complexion)(id, false, v, true).clone();
        material.vertexColors = true;
        const geometry = (0, human_head_shapes_js_1.facialGeometry)(id, v, role === 'resident' ? 'street' : 'close');
        if (!indoor) {
            const positions = geometry.getAttribute('position'), colors = geometry.getAttribute('color');
            const visor = (0, human_headwear_js_1.wearableHeadwear)(role, v, kit)?.cut;
            if (colors) for (let i = 0; i < colors.count; i++) {
                const x = positions.getX(i), y = positions.getY(i), z = positions.getZ(i);
                if (z > -.045) continue;
                const cheek = gauss((Math.abs(x) - .049) / .024) * gauss((y - .121) / .018);
                const nose = gauss(x / .016) * gauss((y - .121) / .013);
                const lips = gauss(x / .023) * gauss((y - .096) / .0065);
                const flush = .068 * cheek + .102 * nose + (role === 'mechanic' || role === 'courier' ? .12 * lips : 0);
                const eyeSocket=gauss((Math.abs(x)-.034)/.023)*gauss((y-.151)/.010);
                const shade = 1-.059*eyeSocket-(visor ? .12 * gauss((y - .19) / .019) * gauss(x / .078) : 0);
                colors.setXYZ(i, shade * colors.getX(i) * (1 + flush * .38), shade * colors.getY(i) * (1 - flush), shade * colors.getZ(i) * (1 - flush * .75));
            }
        }
        const head = new T.Mesh(geometry, material);
        head.name = 'anatomical-face';
        head.userData.faceStructure = id;
        const size = (0, human_head_shapes_js_1.headScale)(role, v);
        head.scale.set(size.x, size.y, size.z);
        head.add(neckSurface(id, v), earSurface(id, v), hairSurface(role, id, v, tone, indoor, kit));
        const beard = facialHair(id, v, tone);
        if (beard)
            head.add(beard);
        const accessories = (0, human_headwear_js_1.workAccessories)(role, id, v, indoor, kit);
        if (accessories)
            head.add(accessories);
        template = head;
        templates.set(key, head);
    }
    return template.clone();
}
