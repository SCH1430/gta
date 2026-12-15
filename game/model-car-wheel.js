"use strict";

const T = require('../engine/three.module.min.js');
const { Batch, tube } = require('./model-geometry.js');

const rubber = new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: .91, metalness: .015, envMapIntensity: .29 });
const alloy = new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: .31, metalness: .48, envMapIntensity: .96 });
const barrel=new T.CylinderGeometry(.5,.5,1,32);
// The hub, tyre wall and brake disc remain concentric when the visible
// spokes split or sweep. Wheel rotation is still around local X.
const rimDesigns={
    coupe: {count:5, radius:.762, split:.48, sweep:-.145, finish:'#d6deda', recess:'#505a5d'},
    sedan: {count:8, radius:.708, split:.36, sweep:.075, finish:'#dce1da', recess:'#889297'},
    patrol:{count:5, radius:.663, split:0, sweep:0, finish:'#8d9b9f', recess:'#394448'},
    pickup:{count:6, radius:.608, split:.39, sweep:0, finish:'#999891', recess:'#4f5554'},
    suv:   {count:5, radius:.562, split:0, sweep:0, finish:'#aaa58e', recess:'#525d57'},
    van:   {count:7, radius:.636, split:0, sweep:.25, finish:'#b5c6c5', recess:'#687878'}
};

function tyreProfile(kind) {
    if (kind === 'suv' || kind === 'pickup')
        return { width: .130, crown: .86, shoulder: .990, rows: 4, steps: 25 };
    if (kind === 'towtruck' || kind === 'utility' || kind === 'van')
        return { width: kind === 'van' ? .126 : .143, crown: .76, shoulder: .977, rows: 4, steps: 28 };
    return { width: kind === 'coupe' ? .124 : .112, crown: .67, shoulder: .957, rows: 3, steps: 36 };
}

const stamp = [['101', '110', '101'], ['111', '001', '010'], ['111', '001', '010']];
function sidewallStamp(batch, point, side, width, radius) {
    const start = -.135, step = .027;
    stamp.forEach((glyph, digit) => glyph.forEach((row, y) => [...row].forEach((pixel, x) => {
        if (pixel === '0')
            return;
        const a = start + (digit * 4 + x) * step, r = .906 - y * .024;
        const stroke = step * .82, depth = Math.min(.0014, radius * .004);
        batch.quad(point(width + depth, r, a), point(width + depth, r, a + stroke),
            point(width + depth, r - .017, a + stroke), point(width + depth, r - .017, a), '#474c4c', [side, 0, 0]);
    })));
}

function buildWheel(radius, side, kind) {
    const tyre = new Batch(), rim = new Batch(), brake = new Batch(), mount = new Batch();
    const cast = kind === 'coupe' || kind === 'sedan', ladoga = kind === 'hatch';
    const design=rimDesigns[kind];
    const count = design?.count ?? (ladoga ? 8 : 6), slices = 32;
    const ring = design?.radius ?? .64;
    const { width, crown, shoulder, steps, rows } = tyreProfile(kind);
    const sidewall = Math.max(width, .129), bead = sidewall - .006;
    const point = (x, r, a) => [side * x, radius * r * Math.sin(a), radius * r * Math.cos(a)];
    const rings = [[-width * .94, .83], [-width * .99, .94], [-width * .91, shoulder], [-width * crown, 1],
        [width * crown, 1], [width, shoulder], [sidewall, .82], [bead, ring + .027]];
    const bands = ['#2e3234', '#333839', '#292d2f', '#313537', '#383d3e', '#313637', '#282c2d'];
    for (let i = 0; i < slices; i++) {
        const a = i * Math.PI * 2 / slices, next = (i + 1) * Math.PI * 2 / slices;
        for (let j = 1; j < rings.length; j++) {
            const [x0, r0] = rings[j - 1], [x1, r1] = rings[j];
            const m = (a + next) * .5;
            tyre.quad(point(x0, r0, a), point(x0, r0, next), point(x1, r1, next), point(x1, r1, a), bands[j - 1],
                [side * (r0 - r1) * radius, (x1 - x0) * Math.sin(m), (x1 - x0) * Math.cos(m)]);
        }
        tyre.tri(point(-width * .92, 0, a), point(-width * .94, .83, a), point(-width * .94, .83, next), '#2e3234', [-side, 0, 0]);
        const edge = sidewall + .016, lip = ring - .079;
        const lipX = sidewall + .002;
        tyre.quad(point(lipX,.82,a),point(lipX,.82,next),point(lipX,.795,next),point(lipX,.795,a),'#424748',[side,0,0]);
        rim.quad(point(edge+.001,ring,a),point(edge+.001,ring,next),point(edge+.001,ring-.021,next),point(edge+.001,ring-.021,a),'#d3d8d3',[side,0,0]);
        rim.quad(point(bead, ring + .028, a), point(bead, ring + .028, next), point(edge, ring, next), point(edge, ring, a), cast ? '#bdc8c3' : '#949e99', [side, 0, 0]);
        rim.quad(point(edge, ring, a), point(edge, ring, next), point(.117, lip, next), point(.117, lip, a), '#677170', [side, 0, 0]);
        rim.tri(point(.165, 0, a), point(.154, .225, a), point(.154, .225, next), cast ? '#a3aca8' : '#a6ada5', [side, 0, 0]);
    }
    for (let j = 0; j < count; j++) {
        const a = j * 2 * Math.PI / count, span = Math.PI / count;
        const out = [side, 0, 0], at = (x, r, offset) => point(x, r, a + span * offset);
        if (ladoga) {
            rim.quad(at(.150, .213, -1), at(.150, .213, 1), at(.131, .382, 1), at(.131, .382, -1), '#7d8988', out);
            rim.quad(at(.131, .382, -1), at(.131, .382, -.49), at(.126, .565, -.42), at(.126, .565, -1), '#8a9592', out);
            rim.quad(at(.131, .382, .49), at(.131, .382, 1), at(.126, .565, 1), at(.126, .565, .42), '#8a9592', out);
            rim.quad(at(.131, .382, -.49), at(.131, .382, .49), at(.113, .426, .46), at(.113, .426, -.46), '#566063', out);
            rim.quad(at(.124, .528, -.46), at(.124, .528, .46), at(.126, .565, .42), at(.126, .565, -.42), '#a2aaa2', out);
        } else if (design) {
            const width=design.split?.16:.43, tip=ring-.049;
            for(const fork of (design.split ? [-1,1] : [0])) {
                const root=fork*.154, end=fork*design.split+design.sweep;
                const a=at(.160,.19,root-width*1.22), b=at(.160,.19,root+width*1.22);
                const c=at(.144,tip,end+width), d=at(.144,tip,end-width);
                const bevel=at(.166,.352,root*.85+end*.15);
                rim.tri(a,b,bevel,design.finish,out);
                rim.tri(b,c,bevel,design.recess,out);
                rim.tri(c,d,bevel,design.finish,out);
                rim.tri(d,a,bevel,design.finish,out);
                rim.quad(d,a,at(.127,.19,root-width*1.22),at(.122,tip,end-width),design.recess);
            }
        } else {
            const aOuter = a - span * .56, bOuter = a + span * .56;
            rim.quad(at(.155, .185, -.91), at(.155, .185, .91),
                point(.136, ring - .055, bOuter), point(.136, ring - .055, aOuter), '#869293', out);
        }
    }
    if (ladoga)
        for (let j = 0; j < 4; j++)
            rim.box(...point(.165, .163, (j + .5) * Math.PI / 2), .011, .023, .023, '#bbc0b0');

    const disc = radius * (cast ? .565 : .47), dir = [0, 0, -side * Math.PI / 2];
    rim.add(barrel,[side*.165,0,0],[radius*.25,.012,radius*.25],cast?'#3f4a4d':'#707b7a',dir);
    rim.add(barrel,[side*.172,0,0],[radius*.154,.008,radius*.154],'#bbc3be',dir);
    const bolts=cast?5:6;
    if (!ladoga) for(let bolt=0;bolt<bolts;bolt++) {
        const a=(bolt+.5)*Math.PI*2/bolts;
        rim.add(tube,point(.162,.171,a),[.022,.011,.022],'#293336',dir);
        rim.add(tube,point(.168,.171,a),[.013,.008,.013],'#c5c7be',dir);
    }
    brake.add(barrel, [side * .087, 0, 0], [disc * 2.05, .031, disc * 2.05], '#454b4d', dir);
    brake.add(barrel, [side * .106, 0, 0], [disc * 1.98, .011, disc * 1.98], cast ? '#8f9695' : '#5d6869', dir);
    brake.add(barrel, [side * .114, 0, 0], [disc * .94, .019, disc * .94], '#555d60', dir);
    if (kind === 'coupe')
        for (let i = 0; i < 10; i++) {
            const a = (i + .19) * Math.PI / 5;
            for (const rr of [.392, .466]) {
                const center = point(.112, rr, a + rr * 3);
                brake.box(...center, .002, .009, .009, '#303a3b', [-a, 0, 0]);
            }
        }
    const position = point(.113, (disc / radius) * .93, .84);
    mount.box(...position, .026, disc * .43, disc * .55, kind === 'coupe' ? '#a55440' : '#626b65', [-.50, 0, 0]);
    mount.box(position[0] + side * .013, position[1], position[2], .007, disc * .31, disc * .32, kind === 'coupe' ? '#ca886b' : '#838b84', [-.50, 0, 0]);

    const engraving = new Batch();
    const surface = (x, a) => point(x, 1.001, a);
    const across = width * crown;
    for (let i = 0; i < steps; i++) {
        const a = i * Math.PI * 2 / steps;
        for (let j = 0; j < rows; j++) {
            const left = across * (2 * j / rows - 1) + .003, right = across * (2 * (j + 1) / rows - 1) - .003;
            const angle = a + (j % 2 ? .057 : 0), edge = angle + (rows === 3 ? .065 : .096);
            engraving.quad(surface(left, angle), surface(right, edge), surface(right, edge + .038), surface(left, angle + .038), '#151b1c');
        }
    }
    for (let j = 1; j < rows; j++) {
        const x = across * (2 * j / rows - 1);
        for (let i = 0; i < slices; i++) {
            const a = i * Math.PI * 2 / slices, next = (i + 1) * Math.PI * 2 / slices;
            engraving.quad(surface(x - .0034, a), surface(x + .0034, a), surface(x + .0034, next), surface(x - .0034, next), '#1c2222');
        }
    }
    const capSector = new Batch(), grime = new Batch();
    for (let i=0;i<13;i++) {
        const a=i*.46, b=a+.095+(i%3)*.013;
        grime.quad(point(.119,.50,a),point(.119,.50,b),point(.126,.59,b),point(.126,.59,a),'#696153',[side,0,0]);
    }
    if (kind === 'wagon' || kind === 'taxi') {
        for (let j=0;j<32;j++) {
            const a=j*Math.PI/16,b=a+Math.PI/16, disk=j<5?capSector:rim;
            disk.tri(point(sidewall+.046,0,a),point(sidewall+.046,.445,a),point(sidewall+.046,.445,b),'#a8aaa4',[side,0,0]);
            disk.quad(point(sidewall+.014,.445,a),point(sidewall+.014,.445,b),point(sidewall+.046,.445,b),point(sidewall+.046,.445,a),'#969991');
        }
        for(let i=0;i<8;i++){
            const a=i*Math.PI/4;
            (i<2?capSector:rim).box(side*(sidewall+.047),radius*.32*Math.sin(a),radius*.32*Math.cos(a),.007,radius*.07,radius*.13,'#585e5b',[-a,0,0]);
        }
    }
    sidewallStamp(engraving, point, side, sidewall, radius);
    const roller = new T.Group();
    roller.name = 'wheel-roller';
    const tireSkin = tyre.smooth(49).mesh(rubber), rimSkin = rim.smooth(34).mesh(alloy), tread = engraving.mesh(rubber), discMesh = brake.mesh(alloy), caliper = mount.mesh(alloy);
    tireSkin.name = 'wheel-rubber';
    tread.name = 'tyre-tread-and-marking';
    rimSkin.name = 'wheel-rim';
    discMesh.name = 'brake-rotor';
    caliper.name = 'brake-caliper';
    roller.add(tireSkin, tread, discMesh, rimSkin);
    const brakeDust=grime.mesh();
    brakeDust.name='inner-rim-dirt';
    brakeDust.visible=false;
    roller.add(brakeDust);
    if (capSector.pos.length) {
        const piece=capSector.mesh(alloy);
        piece.name='hubcap-sector';
        roller.add(piece);
    }
    return { roller, caliper };
}

module.exports = { buildWheel };
