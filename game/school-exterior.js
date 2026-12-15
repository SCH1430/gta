"use strict";
const THREE = require("../engine/three.module.min.js");
const { Batches, Panels } = require("./world-batch.js");
const { texture, signTexture } = require("./world-textures.js");
const { schoolShell, schoolCanopy, schoolWalk, schoolBench, schoolPlanter, schoolCrossing } = require("./school-site.js");
const snow = '#dce6e7', frame = '#304751', blue = '#245e78', copper = '#b67a56';
function paint(w, h, draw) {
    const image = document.createElement('canvas');
    image.width = w;
    image.height = h;
    draw(image.getContext('2d'));
    return texture(image);
}
function facade(columns) {
    const W = columns * 46 + 12, H = 152;
    return paint(W, H, c => {
        const fill = (x, y, w, h, color) => { c.fillStyle = color; c.fillRect(x, y, w, h); };
        fill(0, 0, W, H, '#d3c6ad');
        for (let row = 0; row < 3; row++) {
            const top = 8 + row * 47;
            fill(0, top + 34, W, 2, '#a99480');
            fill(0, top + 36, W, 4, '#c5b193');
            for (let j = 0; j < columns; j++) {
                const x = 11 + 46 * j;
                fill(x - 2, top + 1, 36, 31, '#a5a394');
                fill(x, top, 32, 29, '#354d58');
                const glass = c.createLinearGradient(0, top, 0, top + 26);
                const warm = (row * 7 + j * 3) % 9 < 3;
                glass.addColorStop(0, warm ? '#f2ce90' : '#a6c6c7');
                glass.addColorStop(1, warm ? '#b5845e' : '#526f80');
                fill(x + 2, top + 2, 28, 24, glass);
                if ((j + row) % 4 === 2) {
                    fill(x + 2, top + 2, 28, 7, '#b0b4aa');
                    fill(x + 2, top + 7, 28, 1, '#8b928c');
                }
                fill(x + 14, top + 1, 2, 26, '#e0dfce');
                fill(x + 1, top + 9, 30, 1.3, '#d9d9ca');
                fill(x - 2, top + 29, 36, 2, '#e9e6d4');
                fill(x - 2, top + 31, 36, 1, '#92978c');
            }
        }
        fill(0, H - 10, W, 10, '#687b7d');
        for (let i = 0; i < columns; i++)
            fill(47 + i * 46, 0, .9, H - 11, 'rgba(85,91,85,.20)');
    });
}
function entranceTile() {
    const palette = ['#2c6174', '#5c9094', '#92b0a4', '#cbc9a9', '#bd855d'];
    return paint(132, 336, c => {
        c.fillStyle = '#334e58';
        c.fillRect(0, 0, 132, 336);
        for (let row = 0; row < 28; row++) {
            for (let col = 0; col < 11; col++) {
                const wave = row + Math.floor(2.1 * Math.sin(col * .52));
                const tone = wave > 21 ? 0 : wave > 16 ? 1 : wave > 13 ? 2 : wave > 10 ? 3 : wave > 7 ? 4 : 0;
                const x = col * 12, y = row * 12;
                c.fillStyle = palette[tone];
                c.fillRect(x, y, 11.2, 11.2);
                c.fillStyle = (row * 11 + col) % 7 < 3 ? 'rgba(235,227,194,.14)' : 'rgba(20,44,51,.13)';
                c.fillRect(x, y, 11.2, 11.2);
                c.fillStyle = 'rgba(232,233,208,.15)';
                c.fillRect(x + 1, y + 1, 9, .75);
            }
        }
    });
}
function addSchoolExterior(parent) {
    const {schoolCentre:body, schoolLobby:lobby} = require("./school-site.js");
    const group = new THREE.Group(), pieces = new Batches(group), faces = new Panels(group);
    group.name = 'Школа № 1430 · Канальная улица';
    group.userData.regionalCell = true;
    parent.add(group);
    const { x, z, w, d, h } = body;
    // Leave the road mesh and its collision plane intact. The crossing joins
    // the entrance path to the opposite row of shops at pavement level.
    const crossing=paint(256,768,c=>{
        const rnd=require('./world-textures.js').random(1430);
        c.fillStyle='#39404a';
        c.fillRect(0,376,256,16);
        for(let i=-5;i<=5;i++){
            const y=384+i*66;
            c.fillStyle=i%2?'#ecc561':'#f4f3df';
            c.fillRect(6,y-17,244,34);
            for(let k=0;k<140;k++){
                c.fillStyle='rgba(33,43,52,'+(.1+.45*rnd())+')';
                c.fillRect(6+rnd()*242,y-17+rnd()*33,1+5*rnd(),1+rnd()*1.4);
            }
        }
    });
    const stripes=new THREE.Mesh(new THREE.PlaneGeometry(schoolCrossing.width,10.6),
        new THREE.MeshLambertMaterial({map:crossing,alphaTest:.4,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}));
    stripes.name='Переход у школы';
    stripes.receiveShadow=true;
    stripes.rotation.x=-Math.PI/2;
    stripes.position.set(schoolCrossing.x,-.005,schoolCrossing.z);
    group.add(stripes);
    for(const side of [-1,1]){
        const stop=schoolCrossing.z+5.79*side;
        pieces.box(x,.002,stop,schoolCrossing.width,.016,.49,'#caa657');
        for(let dx=-1.83;dx<=1.84;dx+=.15)
            pieces.box(x+dx,.014,stop,.038,.014,.41,'#e1bf6d');
    }
    const front = z + d / 2, doorZ = lobby.z + lobby.d / 2;
    const pathLength = schoolWalk.z2 - schoolWalk.z1, pathMid = (schoolWalk.z1 + schoolWalk.z2) / 2;
    pieces.box(x, .008, pathMid, schoolWalk.width, .032, pathLength, '#929d9c');
    for (const side of [-1, 1]) {
        pieces.box(x + side * (schoolWalk.width / 2 + .09), .018, pathMid, .16, .06, pathLength, snow);
        pieces.box(x + side * (schoolWalk.width / 2 - .19), .027, pathMid, .064, .007, pathLength, copper);
    }
    for (let i = 1; i < 8; i++)
        pieces.box(x, .025, schoolWalk.z1 + pathLength * i / 8, schoolWalk.width - .48, .006, .052, '#64777d');
    const accent = { west: '#527e72', central: blue, east: '#a36b55' };
    const bridgeFace = () => paint(240, 144, g => {
        g.fillStyle='#6a7e80'; g.fillRect(0,0,240,144);
        for (let k=0;k<3;k++) {
            const top=3+k*47;
            const glass=g.createLinearGradient(0,top,0,top+38);
            glass.addColorStop(0,'#c1d4d1'); glass.addColorStop(.56,'#8ea8ac'); glass.addColorStop(1,'#758c8e');
            g.fillStyle=glass; g.fillRect(2,top,236,38);
            g.fillStyle='#b7c6c0'; g.fillRect(0,top+26,240,2);
            for (let x=0;x<=240;x+=20) {g.fillStyle='#536c70';g.fillRect(x,top,2,40);}
            g.fillStyle='#d9d6c7';g.fillRect(0,top+39,240,6);
        }
    });
    for (const shell of schoolShell) {
        if (shell.kind === 'lobby') continue;
        const {x,z,w,d,h} = shell;
        pieces.box(x,h/2,z,w,h,d,shell.kind==='wing'?'#c6b89c':'#819c9d');
        for (const [size, yaw, nx, nz] of [[w,0,0,1],[w,Math.PI,0,-1],[d,Math.PI/2,1,0],[d,-Math.PI/2,-1,0]]) {
            // The bridge end faces touch the wings; draw only the exposed elevations.
            if (shell.kind==='bridge' && nx) continue;
            const fx=x+nx*(w/2+.024), fz=z+nz*(d/2+.024);
            const n=Math.max(1,Math.round(size/15)), span=size/n;
            const bays=Math.max(3,Math.round(span/3.65));
            for(let i=0;i<n;i++) {
                const at=(i+.5)*span-size*.5;
                if (shell.kind==='bridge')
                    faces.place('school-glass-gallery',bridgeFace,fx+at*Math.cos(yaw),h/2,fz-at*Math.sin(yaw),span,h,yaw);
                else
                    faces.place('school-windows-'+bays,()=>facade(bays),fx+at*Math.cos(yaw),h/2,fz-at*Math.sin(yaw),span,h,yaw);
            }
        }
        pieces.box(x,h-.11,z,w+.30,.25,d+.30,shell.kind==='wing'?accent[shell.wing]:frame);
        pieces.box(x,h+.08,z,w+.42,.13,d+.42,snow);
        if(shell.kind==='wing') {
            const frontZ=z+d/2;
            for(const side of [-1,1]) {
                const xx=x+side*(w/2-.46);
                pieces.box(xx,h*.51,frontZ+.085,.44,h*.95,.10,accent[shell.wing]);
                pieces.box(xx-side*.34,h*.51,frontZ+.072,.082,h*.91,.057,copper);
            }
            if(shell.wing!=='central') {
                pieces.box(x,h-1.02,frontZ+.08,7.39,.86,.10,accent[shell.wing]);
                faces.place('school-wing-'+shell.wing,()=>signTexture(shell.name.toUpperCase(),'ШКОЛА № 1430','#fff9e9',accent[shell.wing],8.65),x,h-1.02,frontZ+.14,7.27,.84,0);
            }
        }
    }
    // A low roof lantern marks the actual open atrium.
    pieces.box(x,h+.22,z-1,8.42,.27,6.42,frame);
    pieces.box(x,h+.38,z-1,8.12,.13,6.12,'#cbdad8');
    for(const off of [-2.70,0,2.70])
        pieces.box(x+off,h+.47,z-1,.07,.07,6.13,snow);
    pieces.box(x, h * .49, front + .077, 8.5, h * .98, .11, '#b7ad96');
    for (const side of [-1, 1]) {
        const tileX = x + side * 3.05;
        pieces.box(tileX, 8.26, front + .16, 2.24, 5.50, .16, blue);
        faces.place('school-entrance-ceramic', entranceTile, tileX, 8.26, front + .245, 2.10, 5.35, 0);
    }
    pieces.box(x, 8.26, front + .17, 3.74, 5.50, .20, frame);
    for (const [y, glass] of [[6.43, '#a78d70'], [8.24, '#779c9f'], [10.05, '#9bb9b8']]) {
        pieces.box(x, y, front + .302, 3.42, 1.61, .07, glass);
        for (const dx of [-.56, .56])
            pieces.box(x + dx, y, front + .35, .08, 1.61, .04, frame);
        pieces.box(x, y + .47, front + .35, 3.42, .07, .04, frame);
        pieces.box(x, y - .82, front + .32, 3.49, .07, .18, '#c1c7bd');
    }
    pieces.box(lobby.x, lobby.h / 2, lobby.z, lobby.w, lobby.h, lobby.d, blue);
    pieces.box(x, lobby.h - .05, lobby.z, lobby.w + .20, .16, lobby.d + .25, frame);
    pieces.box(x, lobby.h + .09, lobby.z, lobby.w + .26, .15, lobby.d + .27, snow);
    pieces.box(x, 1.36, doorZ + .05, 6.12, 2.72, .08, frame);
    for (const offset of [-2.26, -.76, .76, 2.26]) {
        pieces.box(x + offset, 1.55, doorZ + .11, 1.39, 2.04, .05,
            Math.abs(offset) < 1 ? '#8bacae' : '#abc3be');
        pieces.box(x + offset, 2.14, doorZ + .15, 1.40, .08, .045, frame);
        pieces.box(x + offset, 2.54, doorZ + .12, 1.38, .19, .032, '#c3b494');
    }
    for (const offset of [-.16, .16])
        pieces.box(x + offset, 1.12, doorZ + .18, .055, .30, .09, '#e6d5a5');
    // A timber seat and a small winter planter flank the approach.
    const seat = schoolBench, timber = '#9a785e';
    for (const dx of [-.96, .96]) {
        pieces.box(seat.x + dx, .22, seat.z, .12, .44, .63, frame);
        pieces.box(seat.x + dx, .64, seat.z - .30, .09, .52, .09, frame);
    }
    for (const dz of [-.23, 0, .23])
        pieces.box(seat.x, .46, seat.z + dz, seat.w, .10, .20, timber);
    pieces.box(seat.x, .78, seat.z - .30, seat.w, .25, .10, timber);
    pieces.box(seat.x, .91, seat.z - .30, seat.w, .025, .12, snow);
    const pot = schoolPlanter;
    pieces.box(pot.x, pot.h / 2, pot.z, pot.w, pot.h, pot.d, '#a09c8e');
    pieces.box(pot.x, .56, pot.z, pot.w + .02, .08, pot.d + .02, snow);
    for (const [y, radius, height, needles] of [[.91, 1.12, .72, '#627d70'], [1.23, .83, .75, '#718b78'], [1.53, .56, .68, '#859986']])
        pieces.piece('taper', pot.x, y, pot.z, radius, height, radius, needles);
    const canopy = schoolCanopy;
    pieces.box(x, canopy.bottom + .08, canopy.z, canopy.w, .16, canopy.d, frame);
    pieces.box(x, canopy.top - .06, canopy.z, canopy.w, .12, canopy.d, snow);
    pieces.box(x, canopy.top - .171, canopy.z + canopy.d / 2 - .017, canopy.w, .082, .052, copper);
    for (const offset of [-1.93, 0, 1.93])
        pieces.lamp(x + offset, canopy.bottom - .018, doorZ + .90, 1.55, .033, .12, '#ffd4a0');
    pieces.box(x, 4.14, doorZ + .03, 7.62, 1.63, .08, frame);
    pieces.box(x, 3.30, doorZ + .072, 7.62, .067, .034, copper);
    faces.place('school-name', () => signTexture('ШКОЛА', 'ГЛАВНЫЙ ВХОД', '#fff9e9', blue, 2.45),
        x - 1.95, 4.14, doorZ + .075, 3.60, 1.47, 0);
    faces.place('school-mark', () => require("./school-view.js").schoolMark(),
        x + 1.89, 4.14, doorZ + .075, 3.84, 1.28, 0);
    pieces.box(x+3.65,1.64,doorZ+.066,.91,1.15,.10,frame);
    faces.place('school-notices', () => paint(240,300,c => {
        c.fillStyle='#8e806b'; c.fillRect(0,0,240,300);
        c.fillStyle='#2c5360'; c.fillRect(0,0,240,49);
        c.fillStyle='#f4ebd8'; c.font='bold 22px K77Body, sans-serif'; c.fillText('ОБЪЯВЛЕНИЯ',14,32,214);
        for (const [i,word] of ['БИБЛИОТЕКА','ВЫСТАВКА','КРУЖКИ'].entries()) {
            const px=i%2?92:14, py=61+i*64;
            c.fillStyle=['#e9debf','#c0cfc4','#e3cfb5'][i]; c.fillRect(px,py,130,78);
            c.fillStyle='#455b59'; c.font='bold 14px K77Body, sans-serif'; c.fillText(word,px+7,py+23,114);
            for (let k=0;k<3;k++) c.fillRect(px+7,py+34+k*9,94-k*14,2);
            c.fillStyle='#97614b'; c.fillRect(px+61,py+3,6,6);
        }
    }),x+3.65,1.64,doorZ+.122,.84,1.08,0);
    pieces.flush();
    faces.flush();
    const pos = new THREE.Vector3(), bounds = new THREE.Box3().setFromObject(group);
    const projection = new THREE.Matrix4(), frustum = new THREE.Frustum();
    return camera => {
        pos.setFromMatrixPosition(camera.matrixWorld);
        projection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
        frustum.setFromProjectionMatrix(projection);
        group.visible = bounds.distanceToPoint(pos) < 315 && frustum.intersectsBox(bounds);
    };
}
exports.addSchoolExterior = addSchoolExterior;
