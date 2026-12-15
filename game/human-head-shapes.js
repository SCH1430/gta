"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Surface = exports.earsFor = exports.faceVariant = exports.headU = void 0;
exports.identity = identity;
exports.ageFor = ageFor;
exports.facialAge = facialAge;
exports.beardFor = beardFor;
exports.neckFit = neckFit;
exports.headScale = headScale;
exports.faceInk = faceInk;
exports.skull = skull;
exports.faceTheta = faceTheta;
exports.eyesFor = eyesFor;
exports.facialGeometry = facialGeometry;
exports.featureGeometry = featureGeometry;
const T = require("../engine/three.module.min.js");
const human_albedo_js_1 = require("./human-albedo.js");
const headU = (theta) => .5 + Math.sign(theta) * (Math.abs(theta) <= 1 ? .248 * Math.abs(theta) : .248 + .252 * (Math.abs(theta) - 1) / (Math.PI - 1));
exports.headU = headU;
const residentPortraits = [0, 3, 0, 1, 2, 1, 2, 3, 0, 3, 0, 1, 2, 1, 0,
    1, 0, 3, 0, 1, 0, 3, 2, 3, 0, 1, 0, 1, 2, 3];
function identity(role, variant) {
    return role === 'hero' || role === 'courier' ? 0 : role === 'vendor' ? 1 : role === 'dispatcher' ? 2 : role === 'mechanic' ? 3 : residentPortraits[Math.abs(variant) % residentPortraits.length];
}
const principals = [
    { jaw: .084, cheek: .045, temple: -.021, chin: .003, nose: .0019, nostrils: .0003, dome: -.0012, eye: .0325, tilt: .0009 },
    { jaw: -.038, cheek: .086, temple: .016, chin: -.0020, nose: -.0028, nostrils: -.0011, dome: .004, eye: .0314, tilt: .0015 },
    { jaw: .058, cheek: -.072, temple: -.030, chin: .0045, nose: .0081, nostrils: .0009, dome: -.004, eye: .0314, tilt: -.0010 },
    { jaw: .054, cheek: .061, temple: .018, chin: -.0010, nose: -.0009, nostrils: .0010, dome: .0011, eye: .0324, tilt: .0008 }
];
const residents = [
    { jaw: .10, cheek: .055, temple: .027, chin: .004, nose: -.004, nostrils: .002, dome: -.004, eye: .0354, tilt: -.0008 },
    { jaw: .089, cheek: .051, temple: .018, chin: -.004, nose: -.001, nostrils: .001, dome: .002, eye: .0340, tilt: .0007 },
    { jaw: -.096, cheek: -.037, temple: -.031, chin: .005, nose: .006, nostrils: -.001, dome: .005, eye: .0298, tilt: -.0014 },
    { jaw: .058, cheek: .078, temple: .002, chin: .002, nose: -.004, nostrils: .001, dome: -.003, eye: .0343, tilt: .0019 },
    { jaw: .125, cheek: .053, temple: .018, chin: .001, nose: .002, nostrils: .002, dome: -.003, eye: .0357, tilt: -.0011 },
    { jaw: -.057, cheek: .031, temple: -.027, chin: .003, nose: .001, nostrils: -.002, dome: .004, eye: .0299, tilt: .0021 },
    { jaw: .069, cheek: .070, temple: .034, chin: .006, nose: -.003, nostrils: .001, dome: .001, eye: .0360, tilt: .0002 },
    { jaw: .033, cheek: -.021, temple: .01, chin: -.004, nose: .005, nostrils: .001, dome: .002, eye: .0312, tilt: -.0011 },
    { jaw: -.048, cheek: -.016, temple: -.046, chin: .007, nose: .003, nostrils: -.001, dome: .004, eye: .0302, tilt: -.0007 },
    { jaw: .065, cheek: .086, temple: .016, chin: -.002, nose: -.005, nostrils: .001, dome: -.002, eye: .0347, tilt: .0014 },
    { jaw: .113, cheek: .026, temple: .01, chin: .008, nose: .004, nostrils: .002, dome: -.004, eye: .0343, tilt: -.0014 },
    { jaw: -.078, cheek: .044, temple: .005, chin: .003, nose: .004, nostrils: -.001, dome: .006, eye: .0305, tilt: .0019 },
    { jaw: .107, cheek: .037, temple: -.012, chin: -.006, nose: -.003, nostrils: .001, dome: -.004, eye: .0355, tilt: .0003 },
    { jaw: .034, cheek: .014, temple: .036, chin: -.005, nose: .006, nostrils: .002, dome: .001, eye: .0328, tilt: -.0007 },
    { jaw: -.046, cheek: .074, temple: -.012, chin: .006, nose: .001, nostrils: -.001, dome: .003, eye: .0334, tilt: .0008 },
    { jaw: -.119, cheek: .073, temple: .033, chin: -.001, nose: -.002, nostrils: -.001, dome: .005, eye: .0324, tilt: .002 },
    { jaw: .132, cheek: .041, temple: -.008, chin: .001, nose: .001, nostrils: .002, dome: -.006, eye: .0351, tilt: -.001 },
    { jaw: -.057, cheek: -.023, temple: .024, chin: .004, nose: .005, nostrils: -.001, dome: .002, eye: .0309, tilt: -.0013 },
    { jaw: .056, cheek: .092, temple: -.012, chin: .007, nose: -.001, nostrils: .001, dome: .001, eye: .0339, tilt: .0012 },
    { jaw: .092, cheek: .074, temple: .018, chin: -.006, nose: .006, nostrils: .001, dome: -.005, eye: .0345, tilt: -.0017 },
    { jaw: -.045, cheek: .020, temple: -.027, chin: .002, nose: .006, nostrils: -.001, dome: .003, eye: .0316, tilt: -.0007 },
    { jaw: .091, cheek: -.051, temple: .003, chin: -.003, nose: -.005, nostrils: -.001, dome: .004, eye: .0334, tilt: .001 },
    { jaw: .138, cheek: .031, temple: .042, chin: .008, nose: .004, nostrils: .003, dome: -.003, eye: .0321, tilt: -.0012 },
    { jaw: -.052, cheek: .102, temple: -.012, chin: -.005, nose: -.002, nostrils: .002, dome: .003, eye: .0359, tilt: .0012 },
    { jaw: -.073, cheek: .014, temple: .035, chin: .003, nose: .003, nostrils: -.002, dome: .005, eye: .0302, tilt: -.0006 },
    { jaw: .033, cheek: .044, temple: .024, chin: -.003, nose: -.002, nostrils: .001, dome: .002, eye: .0325, tilt: .0022 },
    { jaw: .124, cheek: -.034, temple: -.018, chin: .006, nose: .002, nostrils: .003, dome: -.004, eye: .0344, tilt: .0002 },
    { jaw: -.088, cheek: .071, temple: -.013, chin: .003, nose: -.004, nostrils: -.002, dome: .006, eye: .0345, tilt: .0012 },
    { jaw: -.017, cheek: -.023, temple: -.014, chin: .005, nose: .007, nostrils: .002, dome: -.002, eye: .0326, tilt: -.0014 },
    { jaw: .037, cheek: .116, temple: .018, chin: .002, nose: -.003, nostrils: .001, dome: -.004, eye: .0311, tilt: .002 },
    { jaw: -.102, cheek: -.039, temple: .026, chin: -.003, nose: -.0036, nostrils: .0012, dome: .004, eye: .0307, tilt: .0008 }
];
const courierFace = residents.length;
const faceVariant = (role, variant) => role === 'courier' ? courierFace : role === 'resident' ? Math.abs(variant) % (courierFace - 1) + 1 : 0;
exports.faceVariant = faceVariant;
const cranialFits = [
    [1.045, .993, 1.025], [1.021, 1.011, 1.018], [.945, 1.025, .964], [1.030, .965, .977], [1.032, .978, 1.042],
    [.955, 1.018, 1.020], [1.014, 1.054, 1.060], [.986, .990, 1.013], [1.057, .991, 1.035], [1.016, .987, .979],
    [1.036, 1.023, 1.025], [.944, 1.047, .978], [1.040, 1.054, 1.037], [.987, .993, 1.010], [1.010, .971, .973],
    [1.012,.995,.966], [1.041,.98,1.015], [.962,1.042,.985], [1.029,1.019,1.025], [1.061,.974,1.042],
    [.987,1.029,1.018], [.968,.973,.994], [1.048,1.015,1.043], [1.023,.958,.98], [.977,1.036,.963],
    [1.025,1.013,1.012], [1.041,.977,.991], [.98,.964,1.011], [.991,1.033,1.028], [1.015,1.025,1.022]
];
const leads = {
    hero: [1.064, 1.007, 1.032], vendor: [1.055, .987, 1.012], dispatcher: [1.036, 1.032, 1.048], mechanic: [1.035, .992, 1.030], courier: [1.043, 1.013, 1.012]
};
function headScale(role, v) {
    const [x, y, z] = role === 'resident' ? cranialFits[(v + cranialFits.length - 1) % cranialFits.length] : leads[role];
    if (role === 'resident') {
        const young = 1 - T.MathUtils.smoothstep(facialAge(0, v), .04, .25);
        return { x: 1.030 + (x - 1) * 1.48 + .027 * young, y: 1.015 + (y - 1) * 1.22 - .012 * young, z: 1.012 + (z - 1) * 1.32 + .023 * young };
    }
    return { x, y, z };
}
const sculpt = (id, variant) => variant ? residents[(variant - 1) % residents.length] : principals[id];
const profile = [
    [.042, .0005, .069, -.068, -.0685], [.045, .016, .075, -.056, -.064],
    [.052, .034, .084, -.034, -.054], [.061, .049, .086, -.010, -.041],
    [.075, .061, .082, .019, -.021], [.089, .069, .083, .044, -.008],
    [.102, .073, .084, .067, .001], [.122, .076, .082, .083, .005],
    [.145, .0805, .082, .095, .008], [.164, .0815, .080, .100, .006],
    [.182, .080, .084, .102, .006], [.204, .080, .085, .100, .005],
    [.224, .077, .081, .095, .004], [.242, .068, .069, .082, .004],
    [.254, .052, .052, .064, .005], [.263, .033, .029, .046, .007],
    [.268, .012, .008, .025, .008], [.269, .0002, -.008, .010, .009]
];
const gauss = (v) => Math.exp(-v * v);
const principalBones = [
    { cornerY: .082, cheekY: .150, mandible: .006, forehead: .004, occiput: -.004, chinBreadth: .034, brow: .0032, bridge: .0018, tipY: .132, tipWidth: .0122, hook: .0008, earSize: 1.02, earSlope: .006 },
    { cornerY: .089, cheekY: .148, mandible: -.0035, forehead: .005, occiput: .004, chinBreadth: .025, brow: -.0013, bridge: -.0031, tipY: .136, tipWidth: .0098, hook: -.0009, earSize: .93, earSlope: .009 },
    { cornerY: .091, cheekY: .139, mandible: .0045, forehead: -.005, occiput: -.006, chinBreadth: .034, brow: .0047, bridge: .0058, tipY: .129, tipWidth: .0128, hook: .0058, earSize: 1.13, earSlope: .005 },
    { cornerY: .079, cheekY: .146, mandible: .007, forehead: .001, occiput: .004, chinBreadth: .034, brow: .0004, bridge: -.0026, tipY: .137, tipWidth: .0129, hook: -.0004, earSize: .96, earSlope: .008 },
    { cornerY: .094, cheekY: .153, mandible: -.0045, forehead: .003, occiput: .003, chinBreadth: .023, brow: -.0014, bridge: -.0029, tipY: .137, tipWidth: .0108, hook: -.0005, earSize: 1.05, earSlope: .010 }
];
const residentBones = residents.map((person, v) => ({
    cornerY: .085 + person.jaw * .036, cheekY: .145 + person.cheek * .062, mandible: person.jaw * .038,
    forehead: person.dome * 1.13, occiput: person.temple * .089, chinBreadth: .029 + person.jaw * .027,
    brow: person.temple * .057, bridge: person.nose * .47, tipY: .134 + person.tilt * 1.1,
    tipWidth: .0116 + person.nostrils * .61, hook: person.nose * .31, earSize: .94 + (v % 5) * .035, earSlope: .0055 + (v % 4) * .0011
}));
const bones = (id, variant) => variant === courierFace ? principalBones[4] : variant ? residentBones[variant - 1] : principalBones[id];
const earsFor = (id, variant, side = 0) => {
    const b = bones(id, variant);
    const offset = side * asymmetry(id, variant), old = T.MathUtils.smoothstep(facialAge(id, variant), .48, 1);
    return { size: b.earSize * (1 + .078 * offset + .059 * old), slope: b.earSlope + offset * .0028,
        height: .148 + .0046 * offset, depth: .0124 + .0051 * offset, flare: .0104 + (b.mandible > 0 ? .0012 : 0) + .0069 * offset, drop: .004 * old };
};
exports.earsFor = earsFor;
const profileTangents = profile.map((row, i) => row.slice(1).map((value, k) => {
    const left = profile[i - 1], right = profile[i + 1];
    if (!left)
        return (right[k + 1] - value) / (right[0] - row[0]);
    if (!right)
        return (value - left[k + 1]) / (row[0] - left[0]);
    const h0 = row[0] - left[0], h1 = right[0] - row[0];
    const d0 = (value - left[k + 1]) / h0, d1 = (right[k + 1] - value) / h1;
    if (d0 * d1 <= 0)
        return 0;
    const w0 = 2 * h1 + h0, w1 = h1 + 2 * h0;
    return (w0 + w1) / (w0 / d0 + w1 / d1);
}));
const age = [.31, .55, .05, .06, .65, .12, 1, .38, .53, .21, .28, .15, .84, .49, .08,
    .14,.46,.22,.32,.93,.37,.12,.83,.58,.35,.24,.16,.18,.74,.43, .06];
const beard = [.34, 0, 0, 0, .26, 0, .73, 0, .9, 0, .28, 0, .82, 0, 0,
    0,.63,0,.12,0,.93,0,.69,0,.22,0,.42,0,.36,0, .02];
const cheekFault = [.8, -.6, -.25, .81, -.60, .31, 1, -.58, .66, .44, -.75, -.22, -.9, .24, .64,
    -.45,.17,.83,-.26,.66,-.65,.35,-.79,.38,.23,-.89,.74,.25,-.46,.07, .91];
const leadAsymmetry = [-.62, .54, -.82, .75];
const leadAge = [.30, .46, .94, .40];
const leadBeard = [.42, 0, .25, 0];
const asymmetry = (id, variant) => variant ? cheekFault[variant - 1] : leadAsymmetry[id];
function facialAge(id, variant) { return variant ? age[variant - 1] : leadAge[id]; }
function ageFor(role, variant = 0) { return facialAge(identity(role, variant), faceVariant(role, variant)); }
function beardFor(id, variant) { return variant ? beard[variant - 1] : leadBeard[id]; }
function neckFit(id, variant) {
    const years = facialAge(id, variant);
    const old = T.MathUtils.smoothstep(years, .45, 1), young = 1 - T.MathUtils.smoothstep(years, .05, .25);
    return { width: (id % 2 === 0 ? 1 : .92) * (1 - .12 * young + .027 * old), depth: 1 - .10 * young - .045 * old, old, young };
}
const profileColumns = [1, 2, 3, 4];
const warmth = [.75, .55, .48, .78, .60, .72, .61, .52, .57, .65, .41, .85, .73, .70, .38,
    .4,.71,.64,.45,.67,.72,.49,.46,.73,.62,.54,.79,.66,.58,.76, .87];
const vertexTint = new T.Color();
const lipTone=new T.Color();
function faceInk(id, variant, theta, x, y, result) {
    const profile = variant - 1, side = Math.abs(x), forward = Math.max(0, Math.cos(theta));
    const exposed = .72 * gauss((side - .049) / .026) * gauss((y - .141) / .015) + .54 * gauss(x / .022) * gauss((y - .134) / .010);
    const red = exposed * (variant ? warmth[profile] : [.39, .32, .23, .62][id]) * forward;
    const stubble = !variant&&id===0 ? .68 : beardFor(id, variant);
    const jaw = 1 - T.MathUtils.smoothstep(y, .071 + side * .58, .092 + side * .69);
    const mouth = gauss(x / .033) * gauss((y - .090) / .021);
    const temple = Math.sin(theta) ** 2 * .6 * gauss((y - .139) / .039);
    const fuzz = (.82 + .065 * Math.sin(x * 1470 + y * 83) + .042 * Math.cos(y * 1290 + x * 86));
    const dark = stubble * (jaw * (1 - mouth) * (.86 + .11 * gauss(x / .032)) + .42 * temple) * fuzz * (.52 + .48 * forward);
    const years = facialAge(id, variant), old = T.MathUtils.smoothstep(years, .46, .97);
    const bruising = .61 * years * gauss((side - .039) / .022) * gauss((y - .149) / .008) * forward;
    const lines = .066 * old * gauss((side - .043) / .035) * gauss((y - .201) / .020) * Math.pow(.5 + .5 * Math.cos(y * 713 + x * 3.7), 5) * forward;
    const mole = !variant && id === 1 ? .24 * gauss((x + .056) / .0028) * gauss((y - .119) / .0033) * forward
        : !variant && id === 3 ? .21 * gauss((x - .042) / .0032) * gauss((y - .156) / .0031) * forward : 0;
    const wind = !variant && id === 3 ? .092 * exposed * forward : 0;
    const flush = .07 * gauss((side - .048 - .007 * asymmetry(id, variant)) / .027) * gauss((y - .132) / .021) * forward;
    const nostril=gauss((side-.011)/.004)*gauss((y-.124)/.0029)*forward;
    const line=gauss((y-.096+.0014*gauss((side-.021)/.007))/.0017)*gauss(x/.023)*forward;
    const underside=gauss(x/.023)*gauss((y-.083)/.003)*forward;
    const lips=gauss((y-.096)/.0064)*gauss(x/.022)*forward;
    const browArch=.178+.005*gauss((side-.045)/.013)+.0015*Math.sign(x)*asymmetry(id,variant);
    const brow=gauss((y-browArch)/(id%2?.003:.0045))*gauss((side-.032)/.021)*forward;
    const beard = !variant&&id===0 ? gauss((y-.11+.004*(side/.023)**2)/.005)*gauss(x/.024)*forward : 0;
    const socket=gauss((side-.032)/.026)*gauss((y-.17)/.013)*forward;
    const ambient=1-.47*nostril-.35*line-.095*underside-.31*brow-.12*socket-.43*beard;
    return result.setRGB(1 - .46 * dark - .053 * bruising + red * .045 - lines - mole - wind * .32 + flush * .12, 1 - .54 * dark - .071 * bruising - red * .15 - lines - mole - wind - flush, 1 - .53 * dark - .031 * bruising - red * .067 - lines * .9 - mole * .9 - wind * .76 - flush * .63).multiplyScalar(ambient).multiply(lipTone.setRGB(1+.046*lips,1-.137*lips,1-.087*lips));
}
function skullRow(y) {
    let i = 1;
    while (i < profile.length - 1 && profile[i][0] < y)
        i++;
    const a = profile[i - 1], b = profile[i], delta = b[0] - a[0], t = T.MathUtils.clamp((y - a[0]) / delta, 0, 1), t2 = t * t, t3 = t2 * t;
    const aBasis = 2 * t3 - 3 * t2 + 1, bBasis = 3 * t2 - 2 * t3;
    const aTangent = (t3 - 2 * t2 + t) * delta, bTangent = (t3 - t2) * delta;
    const m0 = profileTangents[i - 1], m1 = profileTangents[i];
    return profileColumns.map(k => a[k] * aBasis + b[k] * bBasis + m0[k - 1] * aTangent + m1[k - 1] * bTangent);
}
function skullWidth(id, y, width, form, shape) {
    const male = id === 0 || id === 2;
    const jaw = gauss((y - .082) / .035);
    return width * (male ? 1 - .115 * jaw : .970 - .132 * jaw) * (1 + form.jaw * jaw * .54 +
        form.cheek * gauss((y - shape.cheekY) / .020) + form.temple * gauss((y - .204) / .025));
}
function sideBreadth(width, theta, y, shape, asymmetry) {
    const side = Math.abs(theta);
    const masseter = gauss((y - shape.cornerY) / .024) * gauss((side - 1.16) / .61);
    const templeHollow = gauss((y - .188) / .026) * gauss((side - 1.31) / .34);
    const cheek = .0031 * asymmetry * Math.sin(theta) * gauss((y - shape.cheekY) / .024) * gauss((side - .86) / .46);
    return Math.sin(theta) * (width + .51 * shape.mandible * masseter - .0028 * templeHollow + cheek) +
        .0021 * asymmetry * Math.max(0, Math.cos(theta)) * gauss((y - .091) / .043);
}
function skull(id, theta, y, variant) {
    const [w, f, b, center] = skullRow(y), male = id === 0 || id === 2, form = sculpt(id, variant), shape = bones(id, variant);
    // Narrow the lower jaw independently of the temples, keeping the eye
    // sockets registered to the moving eyelids. The beard uses this same surface.
    const jawTaper=(!variant?[.045,.058,.027,.068][id]:.013+.016*(variant%5));
    const width = skullWidth(id, y, w, form, shape)*(1-jawTaper*gauss((y-.078)/.031));
    const c = Math.cos(theta), older = facialAge(id, variant);
    const young = 1 - T.MathUtils.smoothstep(older, .05, .25), individual = asymmetry(id, variant);
    const x = sideBreadth(width, theta, y, shape, individual);
    const browWidth = .0165 + .0009 * (male ? 1 : 0);
    const depth = Math.abs(c);
    let z = c > 0 ? center - (f + center) * depth * (1.42 - .42 * depth) : center + (b - center) * depth * (1.17 - .17 * depth);
    z += form.dome * gauss((y - .217) / .037) * (.34 - .65 * c);
    z += Math.max(0, -c) * shape.occiput * gauss((y - .207) / .039);
    if (c > 0) {
        const ax = Math.abs(x);
        const eyeSocket = .0058 * gauss((ax - form.eye) / browWidth) * gauss((y - .165) / .0089);
        const brow = ((male ? .0050 : .0038) + shape.brow) * gauss((ax - form.eye - .002) / .021) * gauss((y - .178) / .0075);
        const sideOffset = Math.sign(x) * individual;
        const malar = (.0071 + form.cheek * .035 + older * .0007 + .00145 * sideOffset + .0022 * young) * gauss((ax - .048) / .020) * gauss((y - shape.cheekY - .0049 * sideOffset) / .012);
        const muzzle = (.005 - .0014 * older) * gauss(x / .034) * gauss((y - .106) / .022);
        const sag = .0026 * older * gauss((ax - .054) / .017) * gauss((y - .084) / .017);
        const crease = older * .002 * gauss((ax - .020 - (.127 - y) * .40) / .0038) * gauss((y - .107) / .018);
        const lowerOrbit = .00115 * older * gauss((ax - form.eye) / .019) * gauss((y - .149) / .0048);
        const crooked = x - .0042 * individual * gauss((y - .149) / .028);
        const tipAxis = crooked + .0022 * individual * gauss((y - .130) / .0065);
        const dorsum = .010 + .0024 * gauss((y - .139) / .010);
        const bridge = (.0132 + shape.bridge) * gauss(crooked / dorsum) * gauss((y - .150) / .024);
        const septum = .0032 * gauss(crooked / .0046) * gauss((y - .127) / .0054);
        const hook = shape.hook * gauss(crooked / .0094) * gauss((y - .146) / .010);
        const nose = (.0146 + form.nose - .0014 * young) * gauss(tipAxis / shape.tipWidth) * gauss((y - shape.tipY) / .0080);
        const wing = (.0081 + form.nostrils * .41) * gauss((ax - .0125 - form.nostrils) / .006) * gauss((y - .128) / .0048);
        const dip = .0051 * gauss((ax - .010 - form.nostrils) / .0038) * gauss((y - .124) / .0030);
        const philtrum = .0023 * gauss((ax - .004) / .0024) * gauss((y - .113) / .006);
        const bow=.0014*gauss((ax-.005)/.004) - .0013*gauss(x/.003);
        const lipLine=.096+.0007*sideOffset*gauss((ax-.016)/.012)-.0019*gauss((ax-.021)/.007);
        const lips = gauss(x/.020)*(.0041*gauss((y-lipLine-.0036-bow)/.0033)+
            .0043*gauss((y-lipLine+.0042)/.0041)-.00155*gauss((y-lipLine)/.0016));
        const fold = .00165*gauss((ax-.022)/.005)*gauss((y-.094)/.005);
        const lid = (.0009+older*.0014)*gauss((ax-form.eye)/.016)*gauss((y-.153)/.0045);
        const hollow = .0015*gauss((ax-.041)/.017)*gauss((y-.148)/.0033);
        const chin = ((id===0?.0081:.006) + form.chin - .0021 * young) * gauss(x / shape.chinBreadth) * gauss((y - .065) / .011);
        const infraMalar = (.0022 + older * .0023 - .0014 * young) * gauss((ax - .050) / .014) * gauss((y - .119) / .018);
        const mentolabial = .0036 * gauss(x / .022) * gauss((y - .082) / .006);
        const subnasal = .0028 * gauss(x / .008) * gauss((y - .122) / .0032);
        const frontalPlane = shape.forehead * gauss((y - .217) / .038) * gauss(x / .062);
        z += c * (eyeSocket + fold + hollow - lid + dip + infraMalar + mentolabial + subnasal + crease - brow - malar - muzzle - bridge - nose - wing - septum - hook - philtrum - lips - chin - sag - lowerOrbit - frontalPlane);
    }
    const side = Math.min(1, Math.max(0, (Math.abs(theta) - .87) / 1.02));
    const texX = (1 - side) * x + side * Math.sign(theta) * .105;
    return { x, y, z, uv: (0, human_albedo_js_1.uvOf)(texX, y) };
}
function faceTheta(id, x, y, variant) {
    const [w] = skullRow(y), shape = bones(id, variant), individual = asymmetry(id, variant);
    const width = skullWidth(id, y, w, sculpt(id, variant), shape);
    let a = Math.asin(T.MathUtils.clamp(x / width, -1, 1));
    for (let j = 0; j < 2; j++) {
        const p = sideBreadth(width, a, y, shape, individual), slope = sideBreadth(width, a + .001, y, shape, individual) - p;
        if (Math.abs(slope) < .000001)
            break;
        a = T.MathUtils.clamp(a + .001 * (x - p) / slope, -Math.PI / 2, Math.PI / 2);
    }
    return a;
}
function eyesFor(id, variant) {
    const f = sculpt(id, variant);
    return { x: f.eye, y: .1657, radius: id % 2 === 0 ? .0136 : .0139, slant: f.tilt, age: facialAge(id, variant), asymmetry: asymmetry(id, variant) };
}
class Surface {
    p = [];
    uv = [];
    c = [];
    index = [];
    vertex(x, y, z, u = 0, v = 0, color) {
        const n = this.p.length / 3;
        this.p.push(x, y, z);
        this.uv.push(u, v);
        if (color)
            this.c.push(color.r, color.g, color.b);
        return n;
    }
    quad(a, b, c, d, reverse = false) {
        if (reverse)
            this.index.push(a, c, b, a, d, c);
        else
            this.index.push(a, b, c, a, c, d);
    }
    build() {
        const g = new T.BufferGeometry();
        g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3));
        g.setAttribute('uv', new T.Float32BufferAttribute(this.uv, 2));
        if (this.c.length)
            g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3));
        g.setIndex(this.index);
        g.computeVertexNormals();
        g.computeBoundingSphere();
        g.userData.humanSurface = true;
        return g;
    }
}
exports.Surface = Surface;
const crownAngles = [0, .048, .091, .138, .186, .237, .295, .359, .428, .503, .586, .670, .759, .854, .951, 1.06, 1.19, 1.32, 1.47, 1.64, 1.87, 2.12, 2.38, 2.64, 2.9, Math.PI];
const mirrorAngles = (half) => [...half.slice(1).reverse().map(t => -t), ...half];
// Sample the bridge, nostrils and eyelids more densely than the back of the skull.
const closeAngles=mirrorAngles(crownAngles.flatMap((a,i,arr)=>
    a<.85?[a,(a+arr[i+1])*.5]:[a]));
const closeY = [.042, .045, .049, .055, .060, .065, .071, .078, .084, .088, .090, .092, .094, .096, .098, .100, .102, .105, .107, .112, .118, .121, .123, .125, .127, .129, .132, .135, .139, .144, .148, .151, .154, .157, .159, .162, .164, .167, .169, .171, .173, .178, .184, .190, .201, .213, .225, .236, .246, .254, .261, .266, .269];
const streetAngles = mirrorAngles(crownAngles.filter((a, i) => (a < .87) || i % 2 === 0 || i === crownAngles.length - 1));
const streetY = [.042, .046, .052, .059, .065, .073, .082, .089, .092, .096, .099, .102, .106, .114, .121, .124, .127, .130, .133, .140, .149, .157, .161, .165, .169, .173, .182, .194, .208, .224, .235, .245, .256, .261, .269];
const distantAngles = mirrorAngles([0, .238, .51, .88, 1.48, 2.25, Math.PI]);
const distantY = [.042, .061, .099, .130, .151, .172, .205, .240, .269];
function facialGeometry(id, variant, detail = 'close') {
    const mesh = new Surface(), photoCoordinates = [];
    const angles = detail === 'close' ? closeAngles : detail === 'street' ? streetAngles : distantAngles;
    const ys = detail === 'close' ? closeY : detail === 'street' ? streetY : distantY;
    for (let j = 0; j < ys.length; j++)
        for (let i = 0; i < angles.length; i++) {
            const { x, y, z, uv } = skull(id, angles[i], ys[j], variant);
            photoCoordinates.push(uv[0], uv[1]);
            const a = mesh.vertex(x, y, z, (0, exports.headU)(angles[i]), uv[1], faceInk(id, variant, angles[i], x, y, vertexTint)), n = angles.length;
            if (i && j)
                mesh.quad(a - n - 1, a - 1, a, a - n);
        }
    const g = mesh.build(), normals = g.getAttribute('normal'), n = angles.length, smooth = new T.Vector3();
    for (let row = 0; row < ys.length; row++) {
        const a = row * n, b = a + n - 1;
        smooth.set(normals.getX(a) + normals.getX(b), normals.getY(a) + normals.getY(b), normals.getZ(a) + normals.getZ(b)).normalize();
        normals.setXYZ(a, smooth.x, smooth.y, smooth.z);
        normals.setXYZ(b, smooth.x, smooth.y, smooth.z);
    }
    g.setAttribute('portraitUv', new T.Float32BufferAttribute(photoCoordinates, 2));
    return g;
}
function featureGeometry(source) {
    const rect = human_albedo_js_1.lipArea, pos = source.getAttribute('position'), normal = source.getAttribute('normal'), uv = source.getAttribute('portraitUv');
    const surface = new Surface(), normals = [], index = source.index, shares = new Map();
    for (let i = 0; i < index.count; i += 3) {
        const tri = [index.getX(i), index.getX(i + 1), index.getX(i + 2)];
        const ux = tri.map(k => uv.getX(k)), vy = tri.map(k => uv.getY(k));
        if (Math.min(...ux) < rect[0] || Math.max(...ux) > rect[2] || Math.min(...vy) < rect[1] || Math.max(...vy) > rect[3])
            continue;
        if (tri.some(k => pos.getZ(k) > -.045))
            continue;
        for (const k of tri) {
            let n = shares.get(k);
            if (n === undefined) {
                const nx = normal.getX(k), ny = normal.getY(k), nz = normal.getZ(k), offset = .00024;
                n = surface.vertex(pos.getX(k) + offset * nx, pos.getY(k) + offset * ny, pos.getZ(k) + offset * nz, (uv.getX(k) - rect[0]) / (rect[2] - rect[0]), (uv.getY(k) - rect[1]) / (rect[3] - rect[1]));
                normals.push(nx, ny, nz);
                shares.set(k, n);
            }
            surface.index.push(n);
        }
    }
    const g = surface.build();
    g.setAttribute('normal', new T.Float32BufferAttribute(normals, 3));
    return g;
}
