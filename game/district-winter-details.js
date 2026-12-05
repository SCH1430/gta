'use strict';

const carStops = [-37.4, -34.8, -32.2].map(x => ({ x, z: 18.75, w: .13, d: .13, h: .81 }));
const booth = { x: -157.8, z: 102.9, w: 2.45, d: 2.32, h: 2.54 };
const fence = { x: -162.8, z: 101.73, w: 7.5, d: .09, h: 2.08 };
const wings = [
    { x:-77.5,z:10,w:3,d:10,h:7.02,side:-1,kind:'shop' },
    { x:79,z:2.50,w:3,d:3.80,h:3.37,side:1,kind:'shop' },
    { x:-74.55,z:-28,w:3.10,d:5.5,h:3.06,side:-1,kind:'shed' },
    { x:-39.78,z:-9,w:2.56,d:3.7,h:2.55,side:-1,kind:'shed' },
    { x:-1.96,z:-10,w:3.08,d:5.7,h:3.30,side:1,kind:'boiler' }
];
const binScreens = [{x:-37,z:51.17,w:2.72,d:.10,h:1.33},
    ...[-1,1].map(side=>({x:-37+side*1.31,z:52.01,w:.10,d:1.77,h:1.33}))];
const bank = require('./world-expansion-layout.js');
const boatSheds = [-92,-87.4,-82.8].flatMap(x=>[60.8,62.8,64.8].map((z,i)=>({
    x,z,w:4.44,d:2,h:2.72-i*.13,base:bank.shoreHeight(z),bay:i
})));
const streetSolids = [...carStops, booth, fence, ...wings, ...binScreens, ...boatSheds];

function courtyardWings(b, sign) {
    b.box(-37,.032,52.11,3.05,.064,2.26,'#92928a');
    for (const {x,z,w,d,h} of binScreens) {
        b.box(x,h/2,z,w,h,d,'#738078');
        b.box(x,h+.018,z,w+.036,.051,d+.036,'#bdc2b8');
    }
    for (const {x,z,w,d,h,side,kind} of wings) {
        const edge = x + side*w/2, outward = extra => edge + side*extra;
        const shop=kind==='shop', shed=kind==='shed', facade=shed?'#80796a':shop?'#91918a':'#8a766a';
        b.box(x,h/2,z,w,h,d,facade);
        b.box(x,h+.03,z,w+.16,.15,d+.20,shed?'#707570':'#85918c');
        b.box(x,h+.13,z,w+.18,.071,d+.22,'#c5cdca');
        if (shop) {
            const yaw=side*Math.PI/2, bays=Math.max(1,Math.round(d/3.1));
            for (let i=0;i<bays;i++) {
                const p=z-d*.5+(i+.5)*d/bays;
                b.box(outward(.045),1.65,p,.12,1.86,d/bays-.20,'#647474');
                b.box(outward(.115),1.65,p,.036,1.68,d/bays-.37,'#8daca8');
                b.box(outward(.147),1.65,p+.31,.028,1.72,.049,'#babdb0');
                if(h>5) {
                    b.box(outward(.065),4.76,p,.14,1.32,1.28,'#647578');
                    b.box(outward(.15),4.75,p,.037,1.12,1.12,'#91a4a4');
                }
            }
            if (h>5) b.box(x,3.28,z,w+.08,.22,d+.07,'#7d807a');
            const endZ=z+d/2;
            b.box(x,1.10,endZ+.04,1.07,2.20,.12,'#616c60');
            b.box(x,1.58,endZ+.11,.78,.74,.038,'#99a99c');
            sign(side>0?'БАКАЛЕЯ':'ТКАНИ','ВХОД С ТОРЦА','#e4dac0','#586961',outward(.16),2.90,z,2.18,.43,yaw);
        } else if (shed) {
            const bay=d*.68;
            b.box(outward(.056),1.03,z,.12,2.06,bay,'#756b58');
            for (let i=0;i<7;i++)
                b.box(outward(.129),1.06,z-bay*.45+i*bay*.15,.025,1.95,.022,'#574e42');
            b.beam(outward(.146),.20,z-bay*.43,outward(.146),1.90,z+bay*.43,.095,'#99866a',true);
            b.box(x,.19,z,w+.03,.32,d+.04,'#74746a');
        } else {
            sign('КОТЕЛЬНАЯ','КАНАЛЬНАЯ · 32','#e6d4af','#575f53',outward(.065),2.27,z,1.81,.43,side*Math.PI/2);
            for(let i=0;i<8;i++) b.box(outward(.09),1.08+i*.085,z,.16,.035,1.51,'#4f5955');
            b.cyl(x-.63,h+1.53,z-d*.31,.44,3.06,'#858377');
            b.cyl(x-.63,h+3.08,z-d*.31,.52,.11,'#aca899');
            b.box(x-.66,2.06,z-d*.49,1.87,.30,.29,'#8c9083');
        }
    }
}

function canalHouses(b, sign, layout) {
    for (const a of layout.apartments) {
        const e = layout.apartmentEntry(a), front = e.front, base = e.steps * e.rise;
        const panelX = e.x + .68;
        b.box(panelX, 1.41 + base, front + .40, .16, .30, .037, '#77796e');
        for (let row = 0; row < 4; row++) {
            for (let col = 0; col < 3; col++)
                b.box(panelX + (col-1)*.036, 1.46 + base - row*.038, front + .424, .019, .019, .009, '#444940');
        }
        const drainX = a.x + a.w / 2 - .22;
        b.beam(drainX, .32, front+.12, drainX, .13, front+.47, .15, '#737973');
        const iceZ = front + .84, ground = layout.groundHeight(drainX, iceZ);
        b.piece('stone', drainX, ground+.021, iceZ, .97, .052, 1.48, '#a7b4b7');
        for (let j = 0; j < 4; j++)
            b.beam(drainX + j*.067-.10, .25, front+.46, drainX + j*.067-.10, .05 + (j%3)*.04, front+.48, .035, '#cdd6d5');
        if ([23,31,19].includes(a.id)) {
            const x = a.x + a.w*.31, z = front+.29;
            sign('ФАБРИЧНАЯ УЛ.',String(a.id-4), '#c6c3ad','#6f7769', x,2.38,z,1.12,.39);
            sign('КАНАЛЬНАЯ',String(a.id), '#ece7d1','#39546a', x,2.92,z,1.29,.43);
            b.box(e.x-1.47,1.52,front+.27,.81,.84,.083,'#806e57');
            for (const [i,title] of ['СОБРАНИЕ','ИЩУ КЛЮЧИ','САНТЕХНИК','КОТ'].entries()) {
                const cx=e.x-1.67+(i%2)*.40, y=1.70-Math.floor(i/2)*.34;
                sign(title,i===1?'КВ. 18':'ТЕЛ. 13-47', '#4e504a',i%2?'#d2c69f':'#e7e2cf', cx,y,front+.322,.35,.29);
            }
        }
    }
    for (const p of carStops) {
        const y = layout.groundHeight(p.x,p.z);
        b.cyl(p.x,y+.405,p.z,p.w,p.h,'#7c827b');
        b.cyl(p.x,y+.61,p.z,.14,.10,'#b9ad8f');
    }
    // A resident's folding barrier sits flat in the adjoining parking space.
    b.box(-29.3,.075,18.72,.90,.09,.42,'#787971');
    b.box(-29.3,.14,18.68,.80,.05,.06,'#ac8b52');
}

function entrances(b, sign) {
    const { door } = require('./venue-layout.js').metal;
    const dx = door.x, wall = door.z + .04;
    b.box(dx, 1.12, wall, 1.31, 2.24, .09, '#5e6d66');
    b.box(dx, 1.62, wall - .055, .82, .47, .032, '#81928c');
    b.box(dx - .44, 1.05, wall - .089, .18, .039, .047, '#bdba9f');
    sign('СЛУЖЕБНЫЙ ВХОД', 'МАЛЫЙ ЗАЛ · СО ДВОРА', '#e2d6b6','#57645b',dx,2.51,wall-.075,1.75,.38,Math.PI);
    sign('ДК МЕТАЛЛУРГ', 'РЕПЕТИЦИОННЫЙ ЗАЛ', '#f3dbac','#685d50',dx,3.11,wall-.084,3.24,.60,Math.PI);
    sign('СЛАВА ТРУДУ','ДВОРЕЦ КУЛЬТУРЫ','#b49a85','#97897d',dx+3.95,2.46,wall-.055,3.75,.87,Math.PI);
    b.box(dx+4.23,2.46,wall-.074,2.82,.92,.026,'#9d9284');
    b.box(dx+2.80,2.48,wall-.078,.10,.79,.024,'#a19485');
    for (const side of [-1,1]) {
        b.box(dx+side*.99,3.49,wall-.18,.46,.09,.26,'#5d635b');
        b.lamp(dx+side*.99,3.437,wall-.20,.36,.026,.15,'#f1d0a0');
    }
    const loading = require('./world-layout.js').buildings.booth3;
    const rear = loading.z - loading.d / 2;
    for (const side of [-1,1])
        b.box(loading.x+side*1.65,.009,rear-2.02,.074,.017,3.63,'#b6aa85');
    b.box(loading.x,.009,rear-3.83,3.37,.017,.075,'#b6aa85');
    sign('РАЗГРУЗКА', 'РЫНОК СПЕКТР', '#e6dbc0','#57675e',loading.x,1.74,rear-.08,1.64,.52,Math.PI);
    b.box(35.8,1.14,54.69,1.12,2.24,.17,'#797763');
    b.box(35.8,1.55,54.789,.86,.94,.025,'#98a7a0');
    b.box(36.19,1.08,54.82,.033,.21,.045,'#dad1b7');
    sign('ПРОДУКТЫ','ХЛЕБ · МОЛОКО', '#f0e6c7','#5d715f',35.8,2.60,54.76,2.37,.56);
    sign('ПРОДУКТЫ →','ВХОД СО ДВОРА', '#e6ddbe','#666e58',39.7,1.97,43.43,1.56,.54,Math.PI);
    sign('ПРИЧАЛ','СТОЛОВАЯ · ВХОД', '#5f604d','#e4ddbd',-6,1.64,45.85,1.04,.43,Math.PI);
    b.box(-4.94,1.21,-26.90,.16,2.38,1.22,'#667369');
    b.box(-4.84,1.13,-26.49,.06,.24,.045,'#b0b6a9');
    sign('РАЗДЕВАЛКА','ДЕПО · II СМЕНА', '#ece7d2','#636e61',-4.84,2.61,-26.9,1.45,.43,Math.PI/2);
}

function quay(b,sign,layout) {
    for (const shed of boatSheds) {
        const {x,z,w,d,h,base,bay}=shed, top=base+h;
        b.box(x,base+h/2,z,w,h,d,'#817d68');
        b.box(x,top+.044,z,w+.15,.092,d+.09,'#73837e');
        b.box(x,top+.104,z,w+.17,.047,d+.11,'#c4cdc7');
        if (bay===0) {
            b.box(x,base+1.08,z-d/2-.026,w-.42,2.16,.08,'#687a6f');
            b.box(x,base+1.08,z-d/2-.073,.044,2.14,.027,'#4d5b51');
            b.box(x,top-.20,z-d/2-.063,w-.16,.15,.13,'#8a978b');
        }
        if (bay===2) b.box(x,top-.56,z+d/2+.04,1.6,.52,.08,'#96ada9');
    }
    const {x,z,w,d} = booth, base = layout.groundHeight(x,z);
    b.box(x,base+1.21,z,w,2.42,d,'#a09d88');
    b.box(x,base+2.48,z,w+.26,.12,d+.30,'#7d8174');
    b.box(x,base+2.56,z,w+.29,.08,d+.32,'#ccd0c9');
    b.box(x,base+1.53,z+d*.5+.02,1.62,.80,.04,'#6c8183');
    b.box(x,base+1.53,z+d*.5+.048,.041,.81,.022,'#b9b5a3');
    sign('ПРОХОДНАЯ','ПОРТ · ВЪЕЗД ПО ПРОПУСКАМ','#ede1bc','#676955',x,base+2.11,z+d*.5+.036,2.08,.31);
    for (let i=0; i<=4; i++) {
        const px=fence.x-fence.w*.5+i*fence.w/4;
        b.box(px,base+1.04,fence.z,.084,2.08,.09,'#676e68');
        if(i===4) continue;
        const next=px+fence.w/4;
        for(let k=0;k<6;k++) {
            const rise=k*.31, run=Math.min(1.85,1.90-rise);
            b.beam(px,.10+rise+base,fence.z,px+run,base+.10+rise+run,fence.z,.022,'#82887e');
            b.beam(next,.10+rise+base,fence.z,next-run,base+.10+rise+run,fence.z,.022,'#82887e');
        }
    }
    const sx=-137, sz=106, floor=layout.groundHeight(sx,sz);
    b.box(sx,floor+.035,sz,3.5,.06,9.2,'#767d77');
    for (const side of [-1,1]) {
        b.box(sx+side*1.64,floor+.073,sz,.09,.02,9.18,'#ddd1ac');
        b.box(sx+5.5+side*1.81,floor+.017,sz,.09,.02,9.65,'#d6cfb5');
    }
    for (let k=0;k<10;k++) b.box(sx,floor+.076,sz-4.05+k*.90,3.40,.016,.029,'#5f6663');
    sign('ВЕСОВАЯ','ОЖИДАНИЕ СПРАВА', '#e1dfc8','#505e58',x+w*.5+.015,base+1.72,z,1.42,.39,Math.PI/2);
    for (const px of [-41,-36.5,-32]) {
        const pz=61.03,y=layout.groundHeight(px,pz);
        b.box(px,y+.03,pz,.38,.055,.27,'#74766b');
        for(let k=0;k<8;k++) {
            const a=k*Math.PI/8, n=(k+1)*Math.PI/8;
            b.beam(px+.14*Math.cos(a),y+.065+.15*Math.sin(a),pz,px+.14*Math.cos(n),y+.065+.15*Math.sin(n),pz,.048,'#695f53');
        }
    }
}

function addDistrictDetails(b, sign, layout) {
    canalHouses(b, sign, layout);
    courtyardWings(b, sign);
    entrances(b, sign);
    quay(b, sign, layout);
}
module.exports = { addDistrictDetails, streetSolids };
