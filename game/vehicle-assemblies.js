"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.rearEquipment = rearEquipment;
const T = require("../engine/three.module.min.js");
const model_geometry_js_1 = require("./model-geometry.js");
const vehicle_cabin_js_1 = require("./vehicle-cabin.js");
const { heatingGrid } = require("./model-car-exterior.js");
function rearEquipment(kind) {
    if (kind === 'towtruck' || kind === 'utility')
        return (_paint) => ({ root: new T.Group(), update(_dt, _time, _e) { } });
    const s = vehicle_cabin_js_1.specs[kind], van = kind === 'van', hatch = kind === 'hatch', pickup = kind === 'pickup', suv = kind === 'suv', x = s.w * .92, r = s.rear, h = s.belt;
    const liftgate = hatch || kind === 'wagon';
    const deck = (0, vehicle_cabin_js_1.rearDeckStart)(kind), bin = new model_geometry_js_1.Batch(), lid = new model_geometry_js_1.Batch(), liner = new model_geometry_js_1.Batch(), otherDoor = new model_geometry_js_1.Batch();
    const depth = r - deck - .10;
    let hatchGlass;
    bin.box(0, van ? 1.04 : .625, (r + deck) * .5, 1.65 * s.w, .045, depth, '#303d41');
    for (const side of [-1, 1])
        bin.box(side * s.w * .845, (h + .62) * .5, (r + deck) * .5, .035, h - .60, depth, '#475356');
    if (van) {
        for (const side of [-1, 1]) {
            const panel = side * s.w * .881;
            const back = r - .154, start = side > 0 ? 1.22 : deck + .19, center = (start + back) * .5;
            bin.box(panel, 1.583, center, .032, .937, back - start, '#947a58');
            for (let i = 0; i < 8; i++) {
                const y = 1.15 + i * .116, off = side * (Math.abs(panel) - .025);
                bin.rod([off, y, start], [off, y + .013, back], .0028, i % 2 ? '#9e8561' : '#7b674f', true);
            }
            for (const z of [start + .158, center, back - .152]) {
                const x = panel - side * .075, y = 1.118;
                bin.box(x, y, z, .095, .018, .123, '#5c5e56');
                bin.rod([x, y + .008, z - .043], [x, y + .067, z - .029], .009, '#9fa095');
                bin.rod([x, y + .067, z - .029], [x, y + .067, z + .029], .009, '#9fa095');
                bin.rod([x, y + .067, z + .029], [x, y + .008, z + .043], .009, '#9fa095');
            }
            const b = side < 0 ? liner : otherDoor, dx = -side * x * .50;
            b.box(dx, .24, 0, x * .985, 1.09, .057, '#43575a');
            b.box(dx, .25, .034, x * .92, .995, .018, '#b6c0ae');
            for (const dy of [-.10,.007,.32])
                b.rod([dx-side*.37,dy,.048],[dx-side*.308,dy+.032,.048],.0028,'#818780',true);
            b.box(dx, .43, .047, x * .80, .44, .014, '#33474c');
            b.box(dx, .43, .056, x * .75, .40, .010, '#526c71');
            for (const offset of [-.24,0,.24])
                b.box(dx+offset,.43,.068,.014,.408,.016,'#3c4948');
            for (const y of [.32,.53])
                b.box(dx,y,.076,x*.75,.014,.014,'#435150');
            b.box(-side * x * .85, .10, .073, .078, .17, .050, '#26323a');
            for (const y of [-.12, .61])
                b.box(-side * .063, y, .023, .12, .06, .079, '#39484d');
            const lockX = -side * x * .79;
            b.rod([lockX, -.21, .067], [lockX, .715, .067], .012, '#94978b');
            for (const y of [-.18, .29, .68])
                b.box(lockX, y, .074, .054, .042, .032, '#7d7464');
            b.rod([lockX, .024, .085], [lockX + side * .15, .042, .085], .013, '#69716b', true);
            for (const y of [-.12, .61])
                b.box(-side * .066, y - .017, .068, .032, .025, .016, '#92745b');
            for (const edge of [-.47, .47])
                b.box(dx + x * edge, .24, .046, .017, 1.05, .011, '#384442');
            for (const y of [-.281, .76])
                b.box(dx, y, .046, x * .94, .015, .011, '#384442');
        }
    }
    else if (liftgate) {
        const window = new model_geometry_js_1.Batch(), slopeZ = s.d + (hatch ? .145 : 0) - s.c, slopeY = h - s.roof;
        const top = (0, vehicle_cabin_js_1.roofWidth)(kind) * .98, bottom = s.w * .935;
        const point = (u, t) => [u * (top + (bottom - top) * t), slopeY * t, slopeZ * t];
        const band = (mesh, u0, u1, t0, t1, color) =>
            mesh.quad(point(u0, t0), point(u1, t0), point(u1, t1), point(u0, t1), color, [0, .65, 1]);
        band(lid, -1, 1, 0, .096, '#ffffff');
        band(lid, -1, 1, .865, 1, '#ffffff');
        for (const side of [-1, 1]) {
            band(lid, side * .92, side, .096, .865, '#ffffff');
            band(liner, side * .89, side * .92, .096, .865, '#374247');
        }
        band(window, -.89, .89, .096, .865, '#ffffff');
        hatchGlass = require("./model-car-doors.js").glazedMesh(window, slopeY, 0);
        hatchGlass.name = 'liftgate-glass';
        const demister = new model_geometry_js_1.Batch();
        heatingGrid(demister, (u, t) => { const p = point(u, t); p[2] -= .006; return p; }, .166, .81, .84);
        const lines = demister.mesh();
        lines.name = 'liftgate-demister';
        hatchGlass.add(lines);
        lid.quad(point(-1, 1), point(1, 1), [s.w * .78, slopeY - .048, r - s.c], [-s.w * .78, slopeY - .048, r - s.c], '#ffffff', [0, 1, .1]);
        // The spoiler is part of the hinged liftgate, including its brake lens.
        const length=hatch?.225:.163;
        for(const side of [-1,1]) {
            const p=(x,y,z)=>[side*x*top,y,z];
            lid.quad(p(0,.029,-.018),p(.971,.018,-.018),p(.906,.012,length),p(0,.036,length),'#f7f9f7',[0,1,0]);
            liner.quad(p(0,.036,length),p(.906,.012,length),p(.906,-.029,length),p(0,-.018,length),'#34434c',[0,0,1]);
            liner.quad(p(.971,.018,-.018),p(.906,.012,length),p(.906,-.029,length),p(.98,-.052,.028),'#363f43',[side,0,0]);
            liner.quad(p(0,-.018,length),p(.906,-.029,length),p(.98,-.052,.028),p(0,-.059,.037),'#263338',[0,-1,0]);
        }
        liner.box(0,.004,length+.006,top*.71,.022,.014,'#bb423d');
    }
    else if (pickup) {
        lid.box(0, .225, 0, s.w * 1.68, .439, .093, '#ffffff');
        liner.box(0, .230, -.053, s.w * 1.59, .386, .021, '#4c5451');
        liner.box(0, .316, .051, .207, .065, .025, '#334040');
        liner.box(0, .322, .067, .119, .023, .019, '#a4aa97');
        for (let i = -5; i <= 5; i++)
            liner.box(i * .138, .194, -.067, .016, .324, .016, '#606b63');
    }
    else if (suv) {
        lid.rounded(-x * .78, .165, .002, x * 1.64, .375, .074, .032, '#ffffff');
        liner.box(-x * .70, .177, -.05, x * 1.50, .311, .028, '#4c5450');
        liner.rod([-x * 1.47, .261, .048], [-x * 1.25, .261, .048], .026, '#88968f', true);
        const cx=-x+.145, cy=.318;
        liner.add(new T.TorusGeometry(.252,.076,10,32),[cx,cy,.101],[1,1,1.36],'#2b3237');
        const round = new T.CylinderGeometry(.5,.5,1,32);
        for (const [width, depth, z, color] of [[.592,.13,.095,'#252c30'],[.431,.054,.151,'#82908e'],[.368,.032,.171,'#525f62'],[.17,.05,.192,'#a3aeaa']]) {
            liner.add(round, [cx,cy,z], [width, depth, width], color, [Math.PI / 2, 0, 0]);
        }
        for (let j=0;j<32;j++) {
            const a=j*Math.PI/16, u=Math.cos(a), v=Math.sin(a);
            liner.box(cx+.323*u,cy+.323*v,.097,.017,.034,.124,'#353d40',[0,.10,a]);
            if (j%4===0) {
                liner.add(model_geometry_js_1.tube,[cx+.14*u,cy+.14*v,.186],[.06,.014,.06],'#263337',[Math.PI/2,0,0]);
                liner.add(model_geometry_js_1.tube,[cx+.064*u,cy+.064*v,.219],[.015,.009,.015],'#545d60',[Math.PI/2,0,0]);
            }
        }
    }
    else {
        const len = r - deck;
        lid.quad([-s.w * .88, .004, 0], [s.w * .88, .004, 0], [s.w * .85, -.021, len * .81], [-s.w * .85, -.021, len * .81], '#ffffff', [0, 1, 0]);
        lid.quad([-s.w * .85, -.021, len * .81], [s.w * .85, -.021, len * .81], [s.w * .72, -.06, len], [-s.w * .72, -.06, len], '#ffffff', [0, 1, 0]);
        if (kind === 'sedan') {
            // Folded rear edge follows the boot hinge through its whole travel.
            lid.quad([-s.w * .72, -.06, len], [s.w * .72, -.06, len], [s.w * .72, -.108, len], [-s.w * .72, -.108, len], '#ffffff', [0, 0, 1]);
            liner.box(0, -.036, len * .90, s.w * 1.30, .026, .067, '#92a0a2');
            liner.box(0, -.085, len + .006, .209, .037, .030, '#41494b');
            liner.box(0, -.075, len + .024, .149, .014, .012, '#b5bdaf');
            liner.add(model_geometry_js_1.tube, [.138, -.083, len + .012], [.024,.011,.024], '#9ba59c', [Math.PI / 2,0,0]);
            (0,model_geometry_js_1.stencil)(liner,'ВЕКТОР',[.43,-.082,len+.006],.0063,'#afafa1',1);
            for(const side of [-1,1])
                liner.rod([side*.014,-.071,len+.005],[0,-.094,len+.009],.004,'#c6c3aa',true);
        }
        if(kind==='coupe') {
            const z=len-.216;
            for(const side of [-1,1]) {
                liner.rod([side*.578,-.033,z-.066],[side*.551,.128,z],.023,'#3d464b',true);
                liner.box(side*.781,.126,z,.024,.096,.201,'#263037',[-.089,0,0]);
            }
            liner.box(0,.139,z,1.562,.041,.152,'#27323a',[-.095,0,0]);
            liner.box(0,.145,z+.077,1.422,.012,.007,'#c67349');
        }
        for(const side of [-1,1])
            liner.rod([side*s.w*.882,.001,.006],[side*s.w*.852,-.022,len*.81],.0065,'#4c5352',true);
        liner.box(0, -.046, len * .47, s.w * 1.55, .043, len * .87, '#39454b');
        liner.box(0, -.063, len * .86, .18, .034, .080, '#788382');
    }
    const tools = new model_geometry_js_1.Batch(), crate = new model_geometry_js_1.Batch(), device = new model_geometry_js_1.Batch();
    for (const side of [-1,1]) {
        const at=side*s.w*.71;
        bin.add(model_geometry_js_1.tube,[at,van?1.081:.664,r-.108],[.044,.028,.044],'#303b39');
    }
    tools.box(0, .083, 0, .54, .154, .285, '#a37444');
    if (van) {
        // Fasten stores in the service load next to the tool chest.
        tools.box(.46, .17, -.11, .19, .32, .27, '#868873');
        tools.box(.46, .344, -.14, .13, .035, .077, '#535e55');
        tools.box(.46, .172, -.11, .199, .046, .276, '#605a47');
        const spool = [-.48,.199,-.14];
        tools.add(model_geometry_js_1.tube,spool,[.251,.19,.251],'#3c484a',[0,0,Math.PI/2]);
        for (const side of [-1,1])
            tools.add(model_geometry_js_1.tube,[spool[0]+side*.10,spool[1],spool[2]],[.34,.024,.34],'#9c805e',[0,0,Math.PI/2]);
        for (let i=0;i<5;i++)
            tools.add(model_geometry_js_1.ring,[spool[0]-.078+i*.036,spool[1],spool[2]],[.129,.129,.052],'#424d4b',[0,Math.PI/2,0]);
        tools.box(0,.047,.24,.49,.075,.073,'#ae6247');
        for (const x of [-.16,.16])
            tools.box(x,.048,.24,.038,.081,.079,'#524b40');
    }
    tools.rod([-.11, .205, 0], [.11, .205, 0], .018, '#37474a', true);
    for (const xx of [-.105, .105])
        tools.rod([xx, .159, 0], [xx, .205, 0], .018, '#37474a', true);
    const H = van ? .71 : pickup ? .55 : .25, D = van || pickup ? .68 : Math.min(.42, depth * .7);
    crate.box(0, H * .50, 0, van || pickup ? .84 : .68, H, D, '#9f805d');
    for (const px of [-.24, .24]) {
        crate.box(px, H + .006, 0, .046, .02, D + .012, '#495c58');
        crate.box(px, H * .5, D * .5, .046, H, .018, '#495c58');
    }
    device.box(0, .102, 0, .50, .203, .27, '#4a7373');
    device.box(.05, .12, .14, .22, .075, .014, '#e2af63');
    const blades = new model_geometry_js_1.Batch();
    blades.rod([0, 0, 0], [.24, .053, 0], .009, '#313d40');
    blades.rod([.08, .054, 0], [.43, .054, 0], .012, '#242e35', true);
    const binM = bin.mesh(), lidM = lid.mesh(), linerM = liner.mesh(), otherM = otherDoor.mesh(), cargo = [tools.mesh(), crate.mesh(), device.mesh()], wiper = blades.mesh();
    const frost = new model_geometry_js_1.Batch();
    if (hatch || kind === 'wagon') {
        for (let i = 0; i < 6; i++)
            frost.box(.10 + i * .064, .061, .006, .053, .013 + .003 * (i % 3), .018, '#cfdbda');
    }
    const frozenBlade = hatch || kind === 'wagon' ? frost.mesh() : null;
    const linkBatch = new model_geometry_js_1.Batch();
    if (van) linkBatch.box(0,0,0,.025,.014,1,'#555c51');
    const linkTemplate=van?linkBatch.mesh():null;
    return (paint) => {
        const root = new T.Group(), left = new T.Group(), right = new T.Group(), cargoRoot = new T.Group();
        left.name = van ? 'rear-left-door' : pickup ? 'tailgate' : 'boot-lid';
        right.name = 'rear-right-door';
        const skin = lidM.clone();
        skin.material = paint;
        left.add(skin, linerM.clone());
        if (hatchGlass)
            left.add(hatchGlass.clone());
        if (van)
            right.add(otherM.clone());
        left.position.set(van ? -x : suv ? x : 0, van ? h + .27 : pickup ? .746 : suv ? h - .185 : h, van || pickup ? r : suv ? r - .08 : deck);
        if (liftgate)
            left.position.set(0, s.roof, s.c);
        right.position.set(x, h + .27, r);
        const items = cargo.map(c => c.clone());
        cargoRoot.add(...items);
        cargoRoot.position.set(0, van ? 1.075 : pickup ? .78 : .657, van ? r - .50 : (deck + r) * .5);
        const binFloor = binM.clone();
        binFloor.name='cargo-compartment-liner';
        binFloor.visible=van||pickup||liftgate||suv;
        root.add(binFloor, left, right, cargoRoot);
        const limiters=[];
        if(van) for (const side of [-1,1]) {
            const link=linkTemplate.clone();
            link.name='rear-door-check-strap';
            link.visible=false;
            root.add(link);
            limiters.push({link,side});
        }
        const wipers = [-.53, .13].map(px => { const pivot = new T.Group(); pivot.name = 'windscreen-wiper'; pivot.position.set(px, s.belt + .021, s.a - .024); pivot.rotation.x = Math.atan2(s.b - s.a, s.roof - s.belt); pivot.add(wiper.clone()); root.add(pivot); return pivot; });
        let rearWiper, bladeIce;
        if (frozenBlade) {
            const zBottom = s.d + (hatch ? .145 : 0), down = h - s.roof, run = zBottom - s.c;
            const mount = new T.Group();
            mount.position.set(-.22, down * .83 + .012, run * .83 + .024);
            mount.rotation.x = Math.atan2(-run, -down);
            rearWiper = wiper.clone();
            rearWiper.name = 'rear-window-wiper';
            rearWiper.scale.setScalar(1.22);
            bladeIce = frozenBlade.clone();
            bladeIce.name = 'rear-wiper-ice';
            bladeIce.visible = false;
            rearWiper.add(bladeIce);
            mount.add(rearWiper);
            left.add(mount);
        }
        let opening = 0, rearSweep = 0, ice = 0;
        return { root, update(dt, time, e, snow = 0) {
                opening += ((e?.boot ? 1 : 0) - opening) * (1 - Math.exp(-dt * 8));
                binFloor.visible=van||pickup||liftgate||suv||opening>.018;
                if (van) {
                    left.rotation.y = -opening * 1.66;
                    right.rotation.y = opening * 1.66;
                    for (const {link,side} of limiters) {
                        const yaw=side*opening*1.66, dx=-side*.25;
                        const anchorX=side*(x-.07), anchorZ=r-.19;
                        const tipX=side*x+dx*Math.cos(yaw)-.045*Math.sin(yaw), tipZ=r-dx*Math.sin(yaw)-.045*Math.cos(yaw);
                        link.visible=opening>.04;
                        link.position.set((anchorX+tipX)/2,h+.046,(anchorZ+tipZ)/2);
                        link.rotation.y=Math.atan2(tipX-anchorX,tipZ-anchorZ);
                        link.scale.z=Math.hypot(tipX-anchorX,tipZ-anchorZ);
                    }
                }
                else if (suv)
                    left.rotation.y = opening * 1.25;
                else
                    left.rotation.x = (pickup ? 1.57 : -1.22) * opening;
                items.forEach((m, i) => m.visible = e?.cargo === (i === 0 ? 'tools' : i === 1 ? 'crate' : 'calibrator'));
                for (const m of wipers)
                    m.rotation.z = e?.wipers ? .02 + (1 - Math.cos(time * 5.6)) * .54 : .02;
                if (rearWiper) {
                    if (e?.wipers || rearSweep > 0) {
                        rearSweep += dt * 3.6;
                        if (rearSweep >= Math.PI * 2) rearSweep = e?.wipers ? rearSweep % (Math.PI * 2) : 0;
                    }
                    rearWiper.rotation.z = .04 + (1 - Math.cos(rearSweep)) * .92;
                    ice = T.MathUtils.damp(ice, e?.wipers ? 0 : snow, e?.wipers ? 2.2 : .12, dt);
                    bladeIce.visible = ice > .16;
                    if (bladeIce.visible) bladeIce.scale.y = Math.min(1, ice * 2);
                }
            } };
    };
}
