"use strict";

const T = require("../engine/three.module.min.js");
const { Batch, glass, lit, tube, ring, stencil } = require("./model-geometry.js");
const { carCabin, specs } = require("./vehicle-cabin.js");

const upholsteries = {
    hatch: ['#576771', '#394951', '#9baea8', 'cloth'],
    sedan: ['#99684c', '#503930', '#d4aa83', 'cloth'],
    van: ['#525d58', '#373f41', '#a1a392', 'vinyl'],
    patrol: ['#445464', '#343e50', '#84929a', 'cloth'],
    suv: ['#656854', '#454b41', '#9e997b', 'cloth'],
    pickup: ['#736455', '#51493e', '#b4a088', 'vinyl'],
    coupe: ['#8c3b36', '#292e36', '#d38d62', 'sport'],
    taxi: ['#64696c', '#40464a', '#b8a47b', 'vinyl'],
    wagon: ['#555b64', '#424653', '#8e9ba6', 'cloth'],
    towtruck: ['#6e5c48', '#4b4239', '#a88d6e', 'vinyl'],
    utility: ['#585b4e', '#3f453e', '#a6a482', 'vinyl']
};
const instruments = {
    hatch: ['#b9d3b1', '#e8a362', 'classic'],
    sedan: ['#aad3d0', '#e7ad83', 'twin'],
    van: ['#a9ece1', '#dec280', 'charge'],
    patrol: ['#87bfaa', '#f29769', 'twin'],
    suv: ['#c2d29e', '#eed17b', 'twin'],
    pickup: ['#dcbe83', '#e89e71', 'classic'],
    coupe: ['#87e3d4', '#ed9878', 'digital'],
    taxi: ['#e4cf9a', '#e5a677', 'digital'],
    wagon: ['#99c6a7', '#ebb273', 'classic'],
    towtruck: ['#e2bb7c', '#81c4a7', 'service'],
    utility: ['#d5d3a0', '#ffb96c', 'plough']
};
const seatCloth = new T.MeshStandardMaterial({ vertexColors: true, roughness: .96, side: T.DoubleSide });
const seatVinyl = new T.MeshStandardMaterial({ vertexColors: true, roughness: .49, side: T.DoubleSide });
const seatSport = new T.MeshStandardMaterial({ vertexColors: true, roughness: .61, side: T.DoubleSide });

function seatMaterial(kind) {
    const style = upholsteries[kind][3];
    return style === 'cloth' ? seatCloth : style === 'vinyl' ? seatVinyl : seatSport;
}

function addSeat(body, kind, side, z, y, series) {
    const [cloth, shell, stitch, style] = upholsteries[kind];
    const x = side * carCabin(kind).seatX, sport = style === 'sport', fabric = style === 'cloth';
    const height = sport ? .405 : .473;
    const width = sport ? .236 : .249;
    const main = kind === 'hatch' && series ? '#626d63' : cloth;
    const bolster = sport ? .074 : .038;
    body.ball(x, y - .080, z, width, .082, .249, shell);
    body.ball(x, y - .042, z - .022, width * .74, .051, .219, main);
    const rake=kind==='van'?-.047:-.132;
    body.ball(x, y + .175, z + .202, width * .96, .229, .098, shell, [rake, 0, 0]);
    body.ball(x, y + .173, z + .123, width * .67, .190, .041, main, [rake, 0, 0]);
    for (const s of [-1, 1]) {
        for(const dz of [-.144,-.100]) {
            body.rod([x+s*.143,y-.001,z+dz],[x+s*.156,y-.016,z+dz+.043],.0035,stitch,true);
            body.rod([x+s*.156,y-.016,z+dz+.043],[x+s*.169,y-.023,z+dz+.064],.003,stitch,true);
        }
        body.rod([x + s * .174, y - .008, z - .185], [x + s * .176, y + (sport ? .035 : -.006), z + .156], bolster, main);
        body.rod([x + s * .153, y + .044, z + .088], [x + s * .185, y + .344, z + .157], bolster * .83, main);
        body.rod([x + s * .171, y + .022, z + .066], [x + s * .176, y + .339, z + .129], .003, stitch);
        body.rod([x + s * .069, y + .329, z + .236], [x + s * .069, y + height, z + .236], .010, '#8a9697');
    }
    if(sport) {
        // One-piece bucket shell with two open harness ports.
        for(const dir of [-1,1]) {
            body.rod([x+dir*.194,y+.288,z+.18],[x+dir*.092,y+.485,z+.206],.046,shell,true);
            body.rod([x+dir*.163,y+.31,z+.124],[x+dir*.09,y+.455,z+.158],.009,stitch,true);
        }
        body.box(x,y+.407,z+.193,.066,.152,.054,shell,[-.12,0,0]);
        body.ball(x,y+.463,z+.197,.137,.082,.063,main,[-.12,0,0]);
    } else {
        body.ball(x, y + height, z + .221, .133, .078, .068, main, [-.12, 0, 0]);
    }
    const driver = side < 0 && z === carCabin(kind).seatZ;
    if (driver && (kind === 'taxi' || kind === 'hatch')) {
        const color = kind === 'taxi' ? '#85827b' : '#80877f';
        for (let row = 0; row < 4; row++) {
            const yy = y + .102 + row * .036, zz = z + .076 + row * .005;
            const spread = kind === 'taxi' ? .115 : .043;
            body.rod([x - .075, yy, zz], [x - .075 + spread, yy + .010, zz - .006],
                .005, color, true);
        }
    }
    const seams = fabric ? 7 : 3;
    for (let i = 0; i < seams; i++) {
        const t = i / (seams - 1), tip = Math.abs(t - .5) * .020, yy = y + .069 + .213 * t, zz = z + .080 + .035 * t + tip;
        body.rod([x - .118, yy, zz], [x, yy - .007, zz - .011], fabric ? .003 : .002, stitch);
        body.rod([x, yy - .007, zz - .011], [x + .118, yy, zz], fabric ? .003 : .002, stitch);
    }
    if (!fabric)
        for (const s of [-1, 1])
            body.box(x + s * .213, y - .107, z + .023, .023, .034, .305, '#283339');
}

function meter(body, lights, x, y, z, r, tint, label) {
    body.add(tube, [x, y, z], [r * 2, .025, r * 2], '#272d30', [Math.PI / 2, 0, 0]);
    body.add(ring, [x, y, z + .015], [r * .83, r * .83, .016], '#65726c');
    for (let i = 0; i < 9; i++) {
        const angle = -2.27 + i * .5675;
        const s = Math.sin(angle), c = Math.cos(angle);
        lights.rod([x + r * .61 * s, y + r * .61 * c, z + .013],
            [x + r * .75 * s, y + r * .75 * c, z + .018], i % 2 === 0 ? .0023 : .0014, tint, true);
    }
    stencil(lights, label, [x, y - r * .31, z + .018], r * .063, tint);
}

function dashboard(kind, series) {
    const s = specs[kind], c = carCabin(kind), body = new Batch(), lights = new Batch();
    const [tint, accent, layout] = kind === 'hatch' && series ? ['#a7dacc', '#dbbc80', 'digital'] : instruments[kind];
    const x = -c.seatX, y = s.belt + .075, z = s.a + .398;
    const digital = layout === 'digital';
    const charge = layout === 'charge';
    const work = layout === 'service' || layout === 'plough';
    const dashFinish = kind === 'hatch' && !series ? '#51544d' : kind === 'taxi' ? '#625a4f' : kind === 'coupe' ? '#303538' : '#344045';
    body.box(0, y - .089, z - .119, s.w * 1.72, .129, .327, dashFinish);
    body.box(0, y - .151, z + .006, s.w * 1.58, .057, .032, '#4e5a5d');
    body.box(0, y - .198, z + .102, .279, .201, .196, '#293237');
    const gloveX = c.seatX * .90;
    const footwell = c.seatY - .25, pedalsZ = c.seatZ - .53;
    body.rod([0,s.roof-.041,s.b+.04],[0,s.roof-.146,s.b+.114],.012,'#3d494d',true);
    body.box(0,s.roof-.163,s.b+.116,.239,.082,.051,'#2f3739',[.12,0,0]);
    body.box(0,s.roof-.162,s.b+.145,.213,.063,.012,'#9faeae',[.12,0,0]);
    const tunnelY = footwell+.093, leverZ = c.seatZ-.29, electric = kind === 'van';
    body.box(0,tunnelY,c.seatZ-.14,.194,.139,.68,'#434c4b');
    if (!electric) {
        for (let rib=0;rib<4;rib++) {
            const width=.098-rib*.017;
            body.box(.012,tunnelY+.073+rib*.010,leverZ,width,.014,width*1.13,'#343b3b');
        }
        body.rod([.012,tunnelY+.105,leverZ],[.019,tunnelY+.247,leverZ+.047],.010,'#8b928b',true);
        body.ball(.019,tunnelY+.253,leverZ+.047,.031,.033,.030,'#4b514e');
    } else {
        body.box(.012,tunnelY+.077,leverZ,.077,.039,.12,'#6d7871');
        stencil(lights,'Д',[.012,tunnelY+.089,leverZ+.063],.0045,tint);
    }
    body.rod([-.078,tunnelY+.077,c.seatZ+.15],[-.078,tunnelY+.144,c.seatZ-.048],.017,'#434a46',true);
    body.box(-.078,tunnelY+.144,c.seatZ-.045,.037,.033,.121,'#58615a',[-.3,0,0]);
    for (const side of [-1, 1]) {
        const footX = side * c.seatX;
        body.box(footX,footwell,pedalsZ + .064,.46,.022,.57,'#353b3a');
        for (let groove = -3; groove <= 3; groove++)
            body.box(footX+groove*.055,footwell+.015,pedalsZ+.063,.018,.011,.45,'#4b5350');
        if (kind === 'van' || kind === 'hatch') {
            for (const offset of [-.11,.056])
                body.box(footX+offset,footwell+.022,pedalsZ+.173,.013,.004,.086,'#86877a');
        }
        body.box(footX,s.roof-.068,s.b+.12,.32,.026,.123,'#aaa99a',[-.19,0,0]);
    }
    for (const [dx,width] of [[-.081,.105],[.073,.065]]) {
        const px = -c.seatX + dx;
        body.rod([px,footwell+.137,pedalsZ-.10],[px,footwell+.078,pedalsZ-.035],.010,'#636a65');
        body.box(px,footwell+.079,pedalsZ-.024,width,.105,.020,'#353e40',[-.41,0,0]);
        for (let i=-1;i<=1;i++) body.box(px,footwell+.080+i*.024,pedalsZ-.010-i*.009,width*.76,.007,.007,'#777c73');
    }
    body.box(0,s.roof-.042,(s.b+s.c)*.5,.16,.036,.088,'#787e77');
    body.box(0,s.roof-.063,(s.b+s.c)*.5,.125,.015,.062,'#cfcead');
    if (kind==='taxi') {
        body.box(.269,y+.031,z+.008,.21,.10,.092,'#353837');
        body.box(.269,y+.038,z+.058,.17,.054,.010,'#293e3e');
        stencil(lights,'077',[.269,y+.041,z+.065],.005,'#cad798');
    }
    body.box(gloveX, y - .138, z + .048, .40, .093, .026, '#272e30');
    body.box(gloveX, y - .138, z + .065, .383, .081, .018, '#505956');
    body.box(gloveX, y - .121, z + .078, .091, .018, .017, '#88918a');
    const railX = s.w * .74;
    for (const end of [-1, 1])
        body.box(railX, s.roof - .076, c.seatZ + end * .083, .046, .074, .043, '#828982');
    body.rod([railX, s.roof - .104, c.seatZ - .084], [railX, s.roof - .104, c.seatZ + .084],
        .017, '#acafa1', true);
    if (kind === 'van' || kind === 'utility' || kind === 'towtruck') {
        const bottleX = c.seatX - .26, floor = c.seatY - .21;
        body.add(tube, [bottleX, floor, c.seatZ + .10], [.11, .28, .11], '#a7483b');
        body.add(tube, [bottleX, floor, c.seatZ + .10], [.115, .036, .115], '#4d524d');
        body.box(bottleX, floor + .151, c.seatZ + .10, .076, .036, .042, '#b5ac8f');
        body.rod([bottleX, floor + .15, c.seatZ + .11], [bottleX + .064, floor + .018, c.seatZ + .11], .009, '#343b38');
    }
    for (const side of [-1, 1]) {
        const ax = side * s.w * .687;
        body.box(ax, y - .092, z + .039, .117, .059, .016, '#263138');
        for (let i = 0; i < 4; i++)
            body.box(ax, y - .113 + .014 * i, z + .051, .102, .004, .004, '#64726d');
    }
    const panelW = charge ? .481 : work ? .484 : digital ? .428 : .448;
    body.box(x, y, z - .018, panelW, .174, .077, '#202c33');
    body.box(x, y + .090, z - .005, panelW + .019, .024, .071, '#374349');
    const dialX = charge ? x - .135 : x - .107;
    if (digital) {
        body.box(x, y, z + .031, .382, .119, .024, '#16292e');
        for (let i = 0; i < 9; i++)
            lights.box(x - .154 + i * .025, y + .023 + i * .0008, z + .044, .018, .010, .004, i > 5 ? accent : tint);
        stencil(lights, 'КМ', [x + .134, y - .022, z + .044], .004, tint);
    } else {
        meter(body, lights, dialX, y, z + .029, .073, tint, 'КМ');
        if (charge) {
            const px = x + .060;
            body.box(px, y - .002, z + .037, .265, .103, .026, '#18282b');
            lights.box(px - .077, y + .029, z + .052, .054, .021, .006, '#879575');
            body.box(px - .043, y + .029, z + .052, .010, .011, .005, '#879575');
            stencil(lights, 'ЗАРЯД', [px + .053, y + .029, z + .051], .0041, tint);
            stencil(lights, '%', [px + .063, y - .020, z + .057], .0067, tint);
        } else {
            meter(body, lights, x + .084, y, z + .029, layout === 'classic' ? .073 : .061, accent, work ? 'Т' : '1000');
        }
    }
    const consoleZ = z + .066;
    if (kind==='sedan'||kind==='van'||kind==='coupe') {
        // Separate glass display above the vents, with a small street grid
        // and the route 77 junction illuminated in the instrument colour.
        const sy=y+.07, front=consoleZ+.008;
        body.box(.074,sy-.07,z+.022,.093,.065,.055,dashFinish);
        body.box(.074,sy,front-.025,.286,.136,.033,'#1f272c');
        body.box(.074,sy,front-.005,.267,.116,.009,'#253e48');
        for(let i=-2;i<=2;i++) {
            body.box(.071+i*.046,sy,front+.001,.003,.111,.002,'#658086');
            body.box(.074,sy+i*.023,front+.001,.259,.003,.002,'#526f75');
        }
        const path=[[-.054,-.022],[.024,-.022],[.024,.022],[.119,.022],[.119,.044],[.179,.044]];
        for(let i=1;i<path.length;i++) {
            const [x0,y0]=path[i-1], [x1,y1]=path[i];
            lights.rod([x0,sy+y0,front+.005],[x1,sy+y1,front+.005],.003,accent,true);
        }
        lights.box(.024,sy-.022,front+.008,.014,.014,.005,tint,[0,0,.77]);
    }
    body.box(.043,y-.056,z+.058,.267,.054,.026,'#283536');
    for (const px of [-.019,.107])
        for (let i=0;i<3;i++)
            body.box(px,y-.073+i*.015,z+.074,.105,.003,.008,'#737c74');
    for (const [px,button] of [[-.093,'hazard'],[.187,'demist']]) {
        body.box(px,y-.056,z+.075,.033,.034,.018,button==='hazard'?'#934f46':'#53615c');
        if (button==='hazard') {
            for (const sign of [-1,1])
                body.rod([px,y-.047,z+.087],[px+sign*.009,y-.062,z+.087],.0015,'#dfbca4',true);
            body.box(px,y-.062,z+.087,.018,.003,.003,'#dfbca4');
            if (kind==='taxi' || kind==='hatch' && !series)
                body.box(px+.005,y-.062,z+.090,.006,.004,.002,'#975f51');
        } else {
            for (const off of [-.007,0,.007]) body.box(px+off,y-.055,z+.087,.002,.014,.003,'#b8b8a4');
            if (kind==='van') body.box(px,y-.053,z+.090,.009,.006,.003,'#686d61');
        }
    }
    body.box(.091, y - .124, consoleZ, work ? .289 : .219, .097, .032, '#252f32');
    if (work) {
        for (let i = 0; i < 3; i++) {
            const px = -.007 + i * .088;
            body.box(px, y - .137, consoleZ + .028, .050, .043, .018, '#4d5551');
            body.rod([px, y - .133, consoleZ + .038], [px, y - .097, consoleZ + .064], .010, i ? tint : accent, true);
            if (layout === 'plough')
                stencil(lights, ['ОТВ', 'СВЕТ', 'НАС'][i], [px, y - .077, consoleZ + .019], .0033, i ? tint : accent);
        }
        if (layout !== 'plough')
            stencil(lights, 'Т4', [.086, y - .077, consoleZ + .019], .005, accent);
    } else {
        lights.box(.059, y - .112, consoleZ + .018, .105, .027, .005, '#779b81');
        for (const px of [.139, .173])
            body.add(tube, [px, y - .119, consoleZ + .026], [.026, .013, .026], '#798684', [Math.PI / 2, 0, 0]);
    }
    // A clipped parking slip, heater controls and the equipment used on shift.
    body.box(.33, s.roof - .123, s.a + .29, .18, .012, .10, '#e1d4ab', [.12, 0, .04]);
    for (const knob of [-.08, 0, .08]) {
        body.add(tube, [knob, y - .192, consoleZ + .060], [.039, .019, .039], '#545555', [Math.PI / 2, 0, 0]);
        body.box(knob, y - .181, consoleZ + .073, .004, .012, .004, '#d7cfac');
    }
    if (work || kind === 'van' || kind === 'taxi') {
        body.box(.30, y - .18, consoleZ + .055, .21, .072, .105, '#333a39');
        body.box(.29, y - .17, consoleZ + .11, .08, .019, .003, '#acb39b');
        body.box(.30, y - .225, consoleZ + .04, .229, .018, .095, '#555c58');
        for (const side of [-1,1])
            body.box(.30 + side*.111, y-.195, consoleZ+.043,.012,.065,.092,'#59635e');
        body.box(.46,y-.185,consoleZ+.044,.053,.071,.038,'#373e3b');
        body.box(.46,y-.170,consoleZ+.072,.064,.085,.040,'#4a504d');
        for (const dy of [-.018,0,.018])
            body.box(.46,y-.164+dy,consoleZ+.094,.043,.005,.004,'#242e2d');
        for (let i=0;i<10;i++) {
            const cord=t=>[.46-t*.12,y-.220-.066*Math.sin(t*Math.PI),consoleZ+.07+.009*Math.sin(t*Math.PI*5)];
            body.rod(cord(i/10),cord((i+1)/10),.0034,'#303533',true);
        }
        for (let i = 0; i < 4; i++) body.box(.35, y - .198 + i * .012, consoleZ + .11, .046, .003, .004, '#131916');
        body.add(tube, [.14, c.seatY + .05, c.seatZ - .15], [.080, .22, .080], '#677c69');
        body.add(tube, [.14, c.seatY + .173, c.seatZ - .15], [.078, .035, .078], '#c2bca4');
    }
    const arrow = new Batch();
    arrow.rod([0, -.013, 0], [0, .054, 0], .0031, '#ea9660', true);
    arrow.add(tube, [0, 0, .003], [.013, .006, .013], '#aab1a4', [Math.PI / 2, 0, 0]);
    const needle = arrow.mesh(lit);
    needle.position.set(dialX, y, z + .052);
    let fuelNeedle;
    if (kind !== 'van') {
        const gaugeX = x + .200;
        body.box(gaugeX, y-.045, z+.04, .066, .036, .015, '#303937');
        for (let i = 0; i < 5; i++)
            lights.box(gaugeX + (i-2)*.012, y-.043, z+.052, .0024, i%2 ? .007 : .012, .003, i ? tint : '#d7755e');
        fuelNeedle = needle.clone();
        fuelNeedle.name = 'fuel-gauge-needle';
        fuelNeedle.position.set(gaugeX,y-.060,z+.054);
        fuelNeedle.scale.setScalar(.46);
    }
    const marks = digital || charge ? ['0','1','2','3','4','5','6','7','8','9'].map(digit => {
        const b = new Batch();
        stencil(b, digit, [0, 0, 0], .008, tint);
        return b.mesh(lit);
    }) : [];
    let indicator;
    if (work) {
        const status = new Batch();
        status.box(.168, y - .087, consoleZ + .022, .019, .009, .007, accent);
        indicator = status.mesh(lit);
    }
    const board = body.mesh(), symbols = lights.mesh(lit);
    return function createDashboard() {
        const root = new T.Group();
        root.name = 'instrument-panel';
        root.add(board.clone(), symbols.clone());
        const fuel = fuelNeedle?.clone();
        if (fuel) root.add(fuel);
        const needleMesh = needle.clone(), digitalGroups = [];
        if (!digital)
            root.add(needleMesh);
        const revNeedle=!work && !digital && !charge ? needle.clone() : null;
        if (revNeedle) {
            revNeedle.name='engine-revolutions';
            revNeedle.position.x=x+.084;
            revNeedle.scale.setScalar(.81);
            root.add(revNeedle);
        }
        const digitsY = y - .020, digitsZ = z + .056;
        if (digital || charge) {
            for (let i = 0; i < 3; i++) {
                const place = new T.Group();
                place.position.set((digital ? x - .087 : x + .010) + i * .035, digitsY, digitsZ);
                digitalGroups.push(place);
                root.add(place);
            }
        }
        const status = indicator?.clone();
        if (status)
            root.add(status);
        let previous;
        return { root, update(speed, systems) {
            if (fuel)
                fuel.rotation.z = 1.06 - 2.12 * T.MathUtils.clamp((systems?.fuel ?? 76) / 100, 0, 1);
            if (!digital)
                needleMesh.rotation.z = 2.27 - T.MathUtils.clamp(Math.abs(speed) * .0375, 0, 1) * 4.54;
            if (revNeedle) {
                const velocity=Math.abs(speed), gear=Math.min(4,Math.floor(velocity/6));
                const revs=.8+velocity/(1+gear*.64)*.30;
                revNeedle.rotation.z=2.27-T.MathUtils.clamp(revs/7,0,1)*4.54;
            }
            if (status)
                status.visible = layout === 'plough' ? !!systems?.plough : !!systems?.bedMoving || !!systems?.bedDrop;
            if (digitalGroups.length) {
                const value = Math.round(T.MathUtils.clamp(digital ? Math.abs(speed) * 3.6 : systems?.charge ?? 82, 0, digital ? 199 : 100));
                if (value !== previous) {
                    previous = value;
                    const text = String(value).padStart(3, ' ');
                    digitalGroups.forEach((place, i) => {
                        place.clear();
                        if (text[i] !== ' ')
                            place.add(marks[Number(text[i])].clone());
                    });
                }
            }
        } };
    };
}

function belt(batch, path, color) {
    const edges = path.map((p, i) => {
        const a = path[Math.max(0, i - 1)], b = path[Math.min(path.length - 1, i + 1)];
        const dx = b[0] - a[0], dy = b[1] - a[1], span = Math.hypot(dx, dy) || 1;
        const tx = .022 * dy / span, ty = -.022 * dx / span;
        return [[p[0] - tx, p[1] - ty, p[2]], [p[0] + tx, p[1] + ty, p[2]]];
    });
    for (let i = 1; i < edges.length; i++) {
        const a = edges[i - 1], b = edges[i];
        batch.quad(a[0], b[0], b[1], a[1], color, [0, 0, -1]);
    }
}

function beltTemplates(kind) {
    const { c, w, roof, belt: waist } = specs[kind], cabin = carCabin(kind);
    const [h, z, sx] = [cabin.drivingPose.hipY, cabin.seatZ, cabin.seatX];
    const frame = new Batch(), empty = new Batch(), driver = new Batch();
    for (const side of [-1, 1]) {
        const upper = [side * w * .866, Math.min(roof - .144, waist + .319), Math.min(c, z + .285)];
        const lower = [side * w * .894, cabin.sillY + .075, z + .274];
        const latch = [side * (sx - .232), h + .029, z + .043];
        frame.box(...upper, .066, .074, .040, '#485258');
        frame.box(upper[0], upper[1] - .004, upper[2] - .024, .042, .032, .012, '#a2a59a');
        frame.box(...lower, .054, .063, .065, '#53605d');
        frame.box(...latch, .050, .067, .046, '#253032');
        frame.box(latch[0], latch[1] + .033, latch[2], .035, .009, .034, '#b56351');
        const rest = [upper[0] - side * .020, upper[1] - .265, upper[2] - .027];
        const hanging = side < 0 ? empty : frame;
        belt(hanging, [upper, rest, lower], '#31383a');
        hanging.box(...rest, .034, .049, .012, '#90978f');
        if (side < 0) {
            const shoulder = [-sx - .159, h + .421, z - .073];
            const chest = [-sx + .040, h + .298, z - .164];
            const pelvis = [latch[0] - .063, h + .113, z - .129];
            const hip = [-sx - .193, h + .061, z - .141];
            belt(driver, [upper, shoulder, chest, pelvis, latch, hip, lower], '#383d3c');
            driver.box(...pelvis, .039, .042, .013, '#9b9c8b', [0, .08, .49]);
        }
    }
    const full = driver.mesh(), anchored = frame.mesh(), rest = empty.mesh();
    full.name = 'fastened-driver-belt';
    rest.name = 'resting-seat-belts';
    return () => {
        const root = new T.Group(), emptyBelts = rest.clone(), driverBelt = full.clone();
        driverBelt.visible = false;
        root.add(anchored.clone(), emptyBelts, driverBelt);
        return { root, update(occupied) { emptyBelts.visible = !occupied; driverBelt.visible = !!occupied; } };
    };
}

function partition(kind) {
    if (kind==='van') {
        const s=specs.van, cage=new Batch(), z=s.d+.019, w=s.w*.86;
        const root=new T.Group();
        root.name='cargo-cab-divider';
        cage.box(0,1.02,z,w*2,.72,.045,'#64716b');
        // A small mesh opening lets the driver see the load in the rear-view mirror.
        for(let x=-w;x<=w+.002;x+=w/6) cage.rod([x,1.38,z],[x,2.04,z],.009,'#475752',true);
        for(let y=1.38;y<2.06;y+=.11) cage.rod([-w,y,z],[w,y,z],.008,'#57645d',true);
        for(const side of [-1,1]) cage.box(side*w,1.41,z,.055,1.31,.061,'#839086');
        root.add(cage.mesh());
        return root;
    }
    if (kind !== 'patrol')
        return null;
    const s = specs[kind], c = carCabin(kind), cage = new Batch(), transparent = new Batch();
    const y0 = c.seatY + .044, y1 = s.roof - .085, z = c.seatZ + .365, w = s.w * .775;
    cage.box(0, (y0 + y1) * .5 - .096, z, w * 2, .178, .067, '#3a4b53');
    for (const x of [-w, w])
        cage.box(x, (y0 + y1) * .5, z, .052, y1 - y0, .080, '#56625f');
    cage.rod([-w, y1, z], [w, y1, z], .023, '#556260', true);
    const y2 = (y0 + y1) * .5;
    transparent.quad([-w + .044, y2, z], [w - .044, y2, z], [w - .044, y1 - .027, z],
        [-w + .044, y1 - .027, z], '#ffffff', [0, 0, -1]);
    for (const x of [-w * .48, w * .48])
        cage.rod([x, y2, z - .020], [x, y1, z - .020], .013, '#485654', true);
    const radioZ = c.seatZ - .35, radioY = c.seatY + .106;
    cage.box(.09, radioY, radioZ, .224, .103, .185, '#242e33', [.14, 0, 0]);
    cage.box(.05, radioY + .018, radioZ + .092, .100, .018, .007, '#90b298');
    for (const x of [.116, .153])
        cage.add(tube, [x, radioY, radioZ + .102], [.023, .015, .023], '#7b8782', [Math.PI / 2, 0, 0]);
    cage.box(.233, radioY + .042, radioZ + .031, .049, .035, .132, '#2e3f47', [0, .15, .27]);
    for (let i = 0; i < 6; i++)
        cage.rod([.228, radioY - .012 - i * .014, radioZ + .041], [.254, radioY - .020 - i * .014, radioZ + .062], .005, '#59635d');
    const root = new T.Group();
    root.name = 'patrol-radio-and-partition';
    root.add(cage.mesh(), transparent.mesh(glass));
    return root;
}

module.exports = { addSeat, seatMaterial, beltTemplates, dashboard, partition };
