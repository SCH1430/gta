"use strict";
const { Batch, stencil } = require("./model-geometry.js");
const { carCabin, specs } = require("./vehicle-cabin.js");

const ivory = '#f5e9cf', steel = '#344750', rubber = '#202d36';
const liveries = {
    hatch: { code: '217', enamel: '#623c31', stripe: '#edb576', compact: true },
    patrol: { code: 'К77', enamel: '#203b51', stripe: '#83c3d0' },
    van: { code: 'Р18', enamel: '#234646', stripe: '#b7d5c1' },
    taxi: { code: 'Т77', enamel: '#343122', stripe: '#f7ca63' },
    towtruck: { code: 'М04', enamel: '#493532', stripe: '#ff9061' },
    utility: { code: 'Б17', enamel: '#34434c', stripe: '#f4bb65' }
};

function paintFleetDoor(batch, kind, side, series, surfaceWidth) {
    const model = liveries[kind];
    if (!model) return false;
    const { w, belt } = specs[kind], { hingeZ, doorLength } = carCabin(kind);
    const z = hingeZ + doorLength * (kind === 'van' ? .72 : .66);
    const y = belt - (model.compact ? .234 : .254), width = Math.min(.37, doorLength * .28);
    const height = model.compact ? .059 : .106, out = [side, 0, 0];
    const stripe = kind === 'hatch' && series ? '#b8d7d4' : model.stripe;
    const point = (u, v, depth = 0) => {
        const localY = y + v, localZ = z - side * u;
        const x = surfaceWidth ? surfaceWidth(localY, localZ) + .009 : w + .024;
        return [side * (x + depth), localY, localZ];
    };
    const band = (low, high, depth, tint) => {
        const steps = surfaceWidth ? 5 : 1;
        const at = (i, row) => point(row[0] + (row[1] - row[0]) * i / steps, row[2], depth);
        for (let i = 0; i < steps; i++)
            batch.quad(at(i, low), at(i + 1, low), at(i + 1, high), at(i, high), tint, out);
    };

    // The diagonal cut repeats the channel-side service markings.
    const lower = [-width, width - .09, -height], middle = [-width, width - .045, 0], upper = [-width, width, height];
    band(lower, middle, 0, model.enamel);
    band(middle, upper, 0, model.enamel);
    band(lower, [-width, width - .085, -height + .012], .003, stripe);
    band([width - .215, width - .109, -height + .013], [width - .128, width - .021, height - .013], .004, stripe);
    stencil(batch, model.code, [-.058, .006, .005], model.compact ? .015 : .028, ivory, 1, point, out);
    if (kind==='towtruck')
        stencil(batch,'ТЕХПОМОЩЬ',[-.01,-.079,.008],.0104,'#d9cfad',1,point,out);
    if (kind==='van')
        for (const [x,y] of [[-.118,.035],[-.058,-.005],[.006,.025]])
            batch.quad(point(x,y,.008),point(x+.027,y+.003,.008),point(x+.026,y+.007,.008),point(x,y+.005,.008),'#91a59d',out);
    return true;
}

function addFleetHardware(kind, batch, distant) {
    const s = specs[kind];
    const work=kind==='utility' || kind==='towtruck';
    const grilleWidth=s.w*(work?.66:kind==='coupe'?.49:.56), f=s.front-.075;
    const low=.397, high=work?.563:.523;
    batch.quad([-grilleWidth,high,f],[grilleWidth,high,f],[grilleWidth*.86,low,f],[-grilleWidth*.86,low,f],'#273334',[0,0,-1]);
    batch.rod([-grilleWidth,high,f-.003],[grilleWidth,high,f-.003],.010,'#84918a',true);
    for(const side of [-1,1]) {
        batch.rod([side*grilleWidth,high,f-.003],[side*grilleWidth*.86,low,f-.003],.010,steel,true);
        if (!distant) {
            const x=side*s.w*.70, back=f-.011;
            if(work || kind==='suv') {
                batch.ball(x,.46,back,.077,.076,.027,rubber);
                batch.ball(x,.46,back-.019,.059,.059,.018,'#cebfa4');
            } else {
                const blank=kind==='hatch'||kind==='pickup';
                batch.box(x,.46,back,.196,.076,.041,rubber);
                batch.box(x,.46,back-.023,.163,.052,.013,blank?'#505955':'#c6c1a8');
            }
        }
    }
    if (!distant && ['van','utility','towtruck'].includes(kind)) {
        for(let i=0;i<6;i++)
            batch.box((i-2.5)*.088,.59,f-.011,.068,.022,.016,rubber);
        const eye=[s.w*.47,.34,s.front-.09];
        batch.rod(eye,[eye[0]+.055,.29,eye[2]-.029],.016,steel);
        batch.rod([eye[0]+.055,.29,eye[2]-.029],[eye[0]+.116,.32,eye[2]],.016,steel);
        batch.rod([eye[0]+.116,.32,eye[2]],[eye[0]+.102,.36,eye[2]+.013],.016,steel);
    }
    if (kind === 'utility' || kind === 'towtruck') {
        const front = s.b + .09, roof = s.roof;
        const W = s.w * .80;
        batch.box(0, roof + .032, front, W * 2, .091, .295, rubber);
        batch.quad([-W, roof + .069, front - .148], [W, roof + .069, front - .148],
            [W * .91, roof + .117, front + .076], [-W * .91, roof + .117, front + .076], steel, [0, 1, 0]);
        for (const x of [-.64, -.48, 0, .48, .64]) {
            batch.box(x, roof + .036, front - .153, .101, .052, .034, '#1a252c');
            batch.box(x, roof + .038, front - .174, .075, .026, .012, '#edb45b');
        }
        for (const side of [-1, 1]) {
            const x = side * s.w * .82, z = s.c - .07;
            batch.box(x, roof + .03, z, .14, .087, .22, steel);
            batch.box(x, roof + .034, z + .117, .093, .047, .022, '#ede2bd');
        }
        if (!distant) {
            const x = s.w * .68, z = s.c - .15;
            batch.rod([x, roof + .073, z], [x + .034, roof + .44, z + .09], .009, rubber, true);
            if(kind==='utility') {
                for(const z of [.64,1.37]) {
                    batch.box(-s.w-.019,.93,z,.081,.132,.094,steel);
                    batch.box(-s.w-.064,.976,z,.033,.041,.114,'#9da398');
                }
                batch.rod([-s.w-.049,.963,.29],[-s.w-.049,.963,1.75],.023,'#9c835f',true);
                batch.box(-s.w-.047,.953,1.85,.042,.163,.265,'#747d7c');
            }
        }
    }
    if (kind === 'van') {
        batch.box(0,.424,s.rear+.122,1.34,.081,.36,rubber);
        if (!distant) for(let x=-.56;x<=.57;x+=.14)
            batch.box(x,.47,s.rear+.166,.033,.018,.22,'#97a19b');
        // The recessed cargo stamp stays clear of the sliding seam and its handle.
        for (const side of [-1, 1]) {
            const x = side * (s.w + .050), out = [side, 0, 0];
            const point = (u, y, depth = 0) => [x + side * depth, y, 1.72 - side * u];
            batch.quad(point(-.34, 1.70), point(.26, 1.70), point(.35, 1.875), point(-.34, 1.875), '#234646', out);
            stencil(batch, 'Р18', [-.076, 1.788, .003], .028, ivory, 1, point, out);
            batch.quad(point(.125, 1.717, .005), point(.235, 1.717, .005),
                point(.305, 1.857, .005), point(.195, 1.857, .005), '#b7d5c1', out);
        }
    }
}

const depotModels = [];
function depotSign(batch,side) {
    const at=(u,y,depth) => [side*(specs.van.w+.058+depth),y,.56-side*u], normal=[side,0,0];
    batch.quad(at(-.33,1.65,0),at(.33,1.65,0),at(.33,1.89,0),at(-.33,1.89,0),'#c2bda6',normal);
    stencil(batch,'ДЕПО',[0,1.814,.002],.018,'#344b47',1,at,normal);
    stencil(batch,'07-18',[0,1.710,.002],.014,'#495b50',1,at,normal);
    for (const x of [-.292,.292])
        batch.quad(at(x-.014,1.851,.003),at(x+.014,1.851,.003),at(x+.014,1.877,.003),at(x-.014,1.877,.003),steel,normal);
}
let movingSign;
function depotDoorSign() {
    if (!movingSign) {
        const b=new Batch();
        depotSign(b,1);
        movingSign=b.mesh();
        movingSign.name='depot-door-sign';
    }
    return movingSign.clone();
}
function depotVanEquipment(distant) {
    const index = Number(distant);
    if (depotModels[index]) return depotModels[index].clone();
    const b = new Batch(), s = specs.van, roof = s.roof + .095;
    // Keep the ladder to the left of the cargo ventilator. Both feet land on the box roof.
    for (const z of [.10, 1.95]) {
        for (const x of [-.83, -.44])
            b.box(x, roof + .052, z, .084, .103, .116, rubber);
        b.box(-.635, roof + .115, z, .52, .04, .074, steel);
    }
    for (const x of [-.823, -.476])
        b.box(x, roof + .166, 1.02, .039, .064, 2.69, '#a7b0a4');
    for (let i = 0; i < 9; i++)
        b.box(-.65, roof + .165, -.18 + i * .295, .326, .032, .043, '#919d97');
    if (!distant) {
        for (const z of [.10, 1.95]) {
            b.box(-.65, roof + .207, z, .416, .017, .051, '#94764a');
            for (const x of [-.851,-.448])
                b.box(x, roof+.166, z, .014, .086, .051, '#94764a');
        }
        depotSign(b,-1);
        b.box(.65,roof+.033,2.27,.13,.062,.062,rubber);
        b.box(.65,roof+.084,2.31,.157,.10,.074,steel);
        b.box(.65,roof+.084,2.350,.127,.065,.007,'#ede4c4');
    }
    const model = b.mesh();
    model.name = distant ? 'low-depot-van-rack' : 'depot-van-rack';
    depotModels[index] = model;
    return model.clone();
}

module.exports = { addFleetHardware, paintFleetDoor, depotVanEquipment, depotDoorSign };
