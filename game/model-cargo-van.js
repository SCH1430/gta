"use strict";
const T=require("../engine/three.module.min.js");
const model_geometry_js_1=require("./model-geometry.js");
const slideStart = -.07, slideEnd = 1.21;
function cargoVanShell(batch,spec,far) {
    const w=spec.w, h=spec.belt, vh=spec.roof+.08, r=spec.rear;
    const rows=[
        [-.242,w*.92,h-.10,vh-.10,vh-.025],[-.112,w*.99,h-.10,vh-.08,vh+.015],
        [slideStart,w*.99,h-.10,vh-.08,vh+.015],[slideEnd,w*.984,h-.10,vh-.08,vh+.014],
        [r-.14,w*.98,h-.10,vh-.08,vh+.012],[r-.03,w*.932,h-.10,vh-.11,vh-.02]
    ];
    (0,model_geometry_js_1.shell)(batch,rows,'#ffffff','rear',(j,i) => j===2 && (i===1 || i===2));
    if (far) return;
    const dz=slideEnd-slideStart;
    batch.box(w*.978,vh-.114,(slideStart+slideEnd)*.5,.050,.079,dz,'#f1f0e9');
    batch.box(w*.952,h+.007,(slideStart+slideEnd)*.5,.097,.072,dz,'#dadecf');
}
function vanCargoDetail(trim, paint, spec, far) {
    const { w } = spec;
    const slideTop = 2.063, slideFoot = 1.142;
    const right = (w * .991 + .007);
    const run = (x, y, z, length, height, depth, color) => trim.box(x, y, z, depth, height, length, color);
    const edge = '#36454a', rail = '#707d7b';
    for (const side of [-1, 1]) {
        const x = side * (right + .018);
        for (const z of [slideStart, slideEnd])
            run(x, (slideTop + slideFoot) / 2, z, .020, slideTop - slideFoot, .012, edge);
        for (const y of [slideFoot, slideTop])
            run(x, y, (slideStart + slideEnd) / 2, slideEnd - slideStart, .020, .012, edge);
    }
    run(right + .029, 2.137, 1.11, 2.32, .045, .040, edge);
    run(right + .051, 2.126, 1.11, 2.30, .010, .011, rail);
    trim.box(w+.033,.736,.44,.133,.038,.83,'#5d6968');
    trim.box(w + .029, .389, .26, .229, .086, 1.00, '#28343b');
    trim.box(w + .083, .434, .26, .152, .026, .98, '#758280');
    for (const dz of [-.11,.14,.43])
        trim.box(w+.138,.449,dz,.018,.007,.064,'#abb1a4');
    far.box(w + .040, .409, .26, .220, .093, 1.02, '#3d4d52');
    far.box(right + .021, 2.137, 1.11, .033, .043, 2.32, edge);
    for (const side of [-1, 1]) {
        const x = side * (right + .022);
        for (const [z0, z1] of [[.012, 1.174], [1.31, 2.18]]) {
            if (side > 0 && z0 < slideEnd) continue;
            const y0 = 1.567, y1 = 1.997, bevel = .043, gap = .027;
            const point = (dx, y, z) => [x + side * dx, y, z];
            const p = [point(0, y0, z0 + bevel), point(0, y0, z1 - bevel), point(0, y0 + bevel, z1),
                point(0, y1 - bevel, z1), point(0, y1, z1 - bevel), point(0, y1, z0 + bevel),
                point(0, y1 - bevel, z0), point(0, y0 + bevel, z0)];
            const midY = (y0 + y1) / 2, midZ = (z0 + z1) / 2;
            const inner = p.map(([, y, z]) => point(.022, y + Math.sign(midY - y) * gap, z + Math.sign(midZ - z) * gap));
            for (let i = 0; i < p.length; i++) {
                const j = (i + 1) % p.length;
                paint.quad(p[i], p[j], inner[j], inner[i], i < 4 ? '#aab2a9' : '#d9ded3', [side, 0, 0]);
            }
            for (let i = 1; i < inner.length - 1; i++)
                paint.tri(inner[0], inner[i], inner[i + 1], '#dce1d7', [side, 0, 0]);
            far.box(side * (right + .020), midY, midZ, .017, y1 - y0, z1 - z0, '#879894');
        }
    }
    for (let i = 0; i < 7; i++)
        trim.box(w + .085, .45, -.125 + i * .127, .111, .007, .031, '#414d51');
}
function vanSlideTemplate(s,distant) {
    const group = new T.Group(), metal = new model_geometry_js_1.Batch(), fittings = new model_geometry_js_1.Batch();
    const x=s.w+.008, mid=(slideStart+slideEnd)/2, length=slideEnd-slideStart;
    metal.box(x,1.601,mid,.040,1.014,length-.021,'#f6f7ef');
    metal.box(x+.024,1.78,mid,.016,.388,length-.146,'#e0e2d7');
    fittings.box(x+.030,1.49,mid,.016,.044,length-.032,'#c49c79');
    fittings.box(x+.044,1.51,slideStart+.153,.042,.059,.143,'#37474a');
    const skin=metal.mesh();
    skin.name='cargo-door-paint';
    group.add(skin);
    if (!distant) {
        fittings.box(x-.030,1.587,mid,.019,.92,length-.074,'#947a58');
        for (const z of [slideStart+.10,slideEnd-.10]) {
            fittings.box(x,2.101,z,.058,.064,.058,'#637270');
            fittings.add(model_geometry_js_1.tube,[x+.022,2.127,z],[.065,.030,.065],'#858e87',[0,0,Math.PI/2]);
        }
        fittings.box(x+.069,1.52,slideStart+.153,.013,.020,.101,'#a1aba1');
    }
    const hardware=fittings.mesh();
    hardware.name=distant ? 'low-cargo-door-trim' : 'cargo-door-rollers-and-trim';
    group.add(hardware);
    return group;
}
// Only the shuttle gets the tinted passenger panels. Model them in door space
// on the right so the lettering travels with the sliding leaf in both LODs.
function shuttleTrim(s, distant, doorOnly) {
    const b=new model_geometry_js_1.Batch(), dark='#1b303b', cream='#ffdfa2';
    const pane=(side,z,len,number)=>{
        const at=(u,y,d)=>[side*(s.w+d),y,z-side*u];
        const strip=(u,y,w,h,d,col)=>b.box(...at(u,y,d),.009,h,w,col);
        if(distant) {
            b.box(...at(0,1.784,.058),.021,.442,len,dark);
            strip(0,1.356,len,.118,.031,'#2c6867');
            return;
        }
        b.rounded(...at(0,1.784,.037),.054,.454,len,.024,dark);
        strip(0,1.77,len-.067,.349,.064,'#375260');
        strip(0,1.816,len-.068,.24,.065,'#496978');
        strip(0,1.896,len-.072,.073,.066,'#70888c');
        strip(0,1.846,len-.071,.016,.067,dark);
        strip(len*.206,1.78,.029,.381,.069,dark);
        strip(0,1.367,len,.125,.033,'#215756');
        strip(0,1.298,len,.026,.035,cream);
        if (number) {
            strip(-.121,1.756,.407,.264,.077,'#193237');
            model_geometry_js_1.stencil(b,'77',[-.121,1.756,.084],.039,cream,1,at,[side,0,0]);
        }
    };
    if (doorOnly) pane(1,.561,1.125,false);
    else {
        pane(-1,.579,1.133,false);
        for(const side of [-1,1])pane(side,1.739,.893,true);
        b.box(0,2.193,-.95,.601,.077,.19,dark);
        b.rounded(0,2.302,-.95,.712,.234,.203,.039,'#245757');
        b.box(0,2.299,-1.052,.592,.191,.018,dark);
        for(let sign of [-1,1]) b.box(sign*.221,2.3,-1.063,.069,.038,.009,cream);
        model_geometry_js_1.stencil(b,'77',[0,2.30,-1.066],.032,cream,-1);
    }
    const piece=b.mesh();
    piece.name=(distant?'low-':'')+(doorOnly?'shuttle-door-window':'shuttle-route-77');
    return piece;
}
module.exports={cargoVanShell,vanCargoDetail,vanSlideTemplate,shuttleTrim};
