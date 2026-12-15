"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.addRegionalArchitecture = addRegionalArchitecture;
const THREE = require("../engine/three.module.min.js");
const region_layout_js_1 = require("./region-layout.js");
const region_architecture_atlas_js_1 = require("./region-architecture-atlas.js");
const region_architecture_mesh_js_1 = require("./region-architecture-mesh.js");
const region_landmarks_js_1 = require("./region-landmarks.js");
const outer_site_layout_js_1 = require("./outer-site-layout.js");
const outer_landmarks_js_1 = require("./outer-landmarks.js");
const outer_court_art_js_1 = require("./outer-court-art.js");
const snow = '#ccd5d7', lintel = '#657680';
const sides = [0, Math.PI / 2, Math.PI, -Math.PI / 2];
const tints = ['#edf0ea', '#dee6e3', '#ccdbe3', '#e7e8e0'];
const industries = { radio: ['БЮРО СВЯЗИ', 'ЛИНИЯ 77', 'РАДИОДЕТАЛИ'], quarry: ['ГОРНЫЙ МАСТЕР', 'ВЕСОВАЯ', 'РУДОУПРАВЛЕНИЕ'], water: ['КНИГИ', 'РЕМОНТ ПРИЁМНИКОВ', 'СТЕКОЛЬНАЯ'], dock: ['ВОДОМЕРНЫЙ ПОСТ', 'ТАКЕЛАЖ', 'РЕЧНОЙ СКЛАД'],
    northpark: ['ЖИЛКОНТОРА', 'ДЕЖУРНАЯ АПТЕКА', 'ТЕПЛОПУНКТ'], cargo: ['ТАМОЖЕННЫЙ ПОСТ', 'ЖЕЛЕЗНОДОРОЖНАЯ КАССА', 'ДИСПЕТЧЕРСКАЯ'], dam: ['ГИДРОПОСТ', 'ТУРБИННЫЙ ЦЕХ', 'БЮРО ПРОПУСКОВ'], mill: ['ПИЛОРАМА', 'СУШИЛЬНЫЙ ЦЕХ', 'ЛЕСОХРАНА'] };
function labelFor(b, index) {
    if (b.name)
        return b.name;
    if (['container','cottage','garages'].includes(b.kind) || index % 9)
        return '';
    const signs = industries[b.district];
    return signs[(Math.floor(index / 9) + index % 5) % signs.length];
}
const streetFronts = new WeakMap();
// Keep the district landmarks readable from a moving vehicle, beyond the
// distance at which the fine railings, masonry and lettering fade away.
function districtSilhouette({district,kind,h,w,d},body,p,which) {
    if(!body.enabled || kind==='container')return;
    const home=kind==='brick'||kind==='hotel';
    const cap=(x,y,z,sx,sz,color)=>body.box(x,y,z,sx,.23,sz,color);
    if(district==='radio'){
        const x=.34*w,z=.26*d,reach=kind==='station'?6.6:3.6;
        body.box(x,h+.72,z,2.08,1.32,1.48,p.shade);
        body.box(x,h+reach*.5,z,.144,reach,.144,p.trim);
        for(let i=0;i<3;i++)
            body.box(x,h+reach-.76*i,z,2.92-.53*i,.11,.11,i===0?'#ce6542':p.shade);
        if(kind==='station')cap(0,h-.54,0,w+.42,d+.42,'#c27247');
    }else if(district==='quarry'){
        // Stepped brick firewalls and the ochre belt of the old ore works.
        for(const s of [-1,1]){
            const z=s*(d*.5-.16);
            for(let i=0;i<3;i++){
                const width=w*(.64-i*.18);
                body.box(0,h+.39+i*.48,z,width,.52,.39,'#9a6149');
                cap(0,h+.65+i*.48,z,width+.24,.53,p.trim);
            }
        }
        cap(0,h-.63,0,w+.28,d+.28,'#d9b37b');
    }else if(district==='water'){
        for(const s of [-1,1]){
            const x=s*w*.42;
            body.box(x,h*.52,0,.45,h*.95,d+.21,'#4e7f79');
        }
        cap(0,h-.37,0,w+.73,d+.73,'#4e7f79');
        cap(0,h-.66,0,w+.44,d+.44,'#d7d8b7');
    }else if(district==='dock'||district==='cargo'){
        const band=district==='cargo'?'#e39a4c':'#b65039';
        cap(0,h-.54,0,w+.35,d+.35,band);
        for(const s of [-1,1]){
            const x=s*(w*.5-.28);
            body.box(x,h*.52,0,.45,h*.97,d+.32,p.shade);
            if(!home){
                // Raised gantry supports carry the open truss over each end bay.
                const z=s*d*.34;
                body.box(0,h+.84,z,w*.99,.26,.28,p.shade);
                for(const post of [-1,1])body.box(post*(w*.5-.28),h+.36,z,.36,.86,.39,band);
            }
        }
    }else if(district==='northpark'){
        const paint=['#6da29a','#ba745c','#6186a0'][which%3];
        cap(0,h-.61,0,w+.43,d+.43,paint);
        for(const s of [-1,1]){
            body.box(s*(w/2+.08),h*.5,0,.30,h,d*.24,paint);
            body.box(s*(w/2+.24),h*.5,0,.08,h,.23,'#ced4ce');
        }
    }else if(district==='dam'){
        // Pale fins follow the spillway rhythm on the machine halls.
        cap(0,h-.54,0,w+.5,d+.5,'#318793');
        for(let k=-2;k<=2;k++){
            const x=w*k*.222;
            body.box(x,h*.52,0,.26,h*.98,d+.47,'#b2cbc9');
        }
    }else if(district==='mill'){
        cap(0,h-.46,0,w+.44,d+.44,'#664933');
        if(!home){
            const x=-w*.34,z=-d*.32;
            body.vessel(x,z,[[h+.16,.49,.49,p.shade],[h+2.38,1.13,1.13,p.trim],
                [h+4.1,1.13,1.13,p.roof],[h+4.77,.32,.32,p.shade]],9);
        }
    }
}
function streetFront(b) {
    if (streetFronts.has(b)) return streetFronts.get(b);
    let side = 0, street = '', best = Infinity;
    for (const r of region_layout_js_1.regionRoads) {
        const dx = Math.max(r.x1, Math.min(b.x, r.x2)) - b.x, dz = Math.max(r.z1, Math.min(b.z, r.z2)) - b.z;
        const distance = Math.max(0, Math.abs(dx) - b.w / 2) ** 2 + Math.max(0, Math.abs(dz) - b.d / 2) ** 2;
        if (distance < best) {
            best = distance;
            side = Math.abs(dx) > Math.abs(dz) ? (dx > 0 ? 1 : 3) : (dz > 0 ? 0 : 2);
            street = r.name;
        }
    }
    const front = { side, street, number: 0 };
    streetFronts.set(b, front);
    return front;
}
const shelteredEnds = new WeakMap();
function shelteredEnd(lot, side) {
    if (shelteredEnds.has(lot)) return shelteredEnds.get(lot);
    const blocked = new Set();
    for (const face of [(side+1)%4,(side+3)%4]) {
        const alongX=face%2===1, direction=face===1||face===0?1:-1;
        for (const next of region_layout_js_1.regionBuildings) {
            if (next===lot || next.h<lot.h*.87) continue;
            const gap=direction*(alongX?next.x-lot.x:next.z-lot.z)-(alongX?lot.w+next.w:lot.d+next.d)/2;
            if (gap<0 || gap>12) continue;
            const wide=alongX?lot.d:lot.w, other=alongX?next.d:next.w;
            const offset=Math.abs(alongX?next.z-lot.z:next.x-lot.x);
            if (Math.min(wide,other,(wide+other)/2-offset)>wide*.72) {blocked.add(face);break;}
        }
    }
    shelteredEnds.set(lot,blocked);
    return blocked;
}
function regular(s, which, name, g, atlas) {
    const { w, d, h, kind, district } = s, home = kind === 'brick' || kind === 'hotel', p = region_architecture_atlas_js_1.paint[district], { body, trim, walls, text } = g;
    const address = streetFront(s), side = address.side, frontAngle = sides[side], frontSpan = side % 2 ? d : w;
    const sheltered=shelteredEnd(s,side);
    const attach = (whichSide, u, y, offset, ww, hh, depth, ink) => {
        if (sheltered.has(whichSide) && Math.max(ww,hh,depth)<.63) return;
        const a = sides[whichSide], sn = Math.sin(a), cs = Math.cos(a), at = (whichSide % 2 ? w : d) / 2 + offset;
        trim.box(u * cs + at * sn, y, -u * sn + at * cs, whichSide % 2 ? depth : ww, hh, whichSide % 2 ? ww : depth, ink);
    };
    const localFace = (face,u,y,out) => {
        const angle=sides[face], at=(face%2?w:d)/2+out, sn=Math.sin(angle), cs=Math.cos(angle);
        return [u*cs+at*sn,y,-u*sn+at*cs];
    };
    const alongFront = (u,y,out) => localFace(side,u,y,out);
    if (trim.enabled && address.number) {
        const sn = Math.sin(frontAngle), cs = Math.cos(frontAngle);
        const at = (side % 2 ? w : d) / 2 + .15, u = frontSpan / 2 - 1.21;
        const plaque = (offset, ww, hh, uv) => text.frontage(offset * cs + at * sn, Math.min(h - .44, 2.60), -offset * sn + at * cs, ww, hh, frontAngle, '#ffffff', uv);
        plaque(u - .63, 1.57, .34, atlas.captions.get(address.street));
        const digits = String(address.number);
        for (let j = 0; j < digits.length; j++)
            plaque(u + .28 + j * .155, .156, .29, atlas.digits[Number(digits[j])]);
    }
    if (kind==='cottage' || kind==='garages') {
        const cottage=kind==='cottage', paint=cottage ? ['#93836a','#938776','#808670'][which%3] : '#908a7a';
        body.box(0,h/2,0,w,h,d,paint);
        if (cottage) {
            const rx=w/2+.25, rz=d/2+.26, ridge=h+1.48;
            const sag=which%3===1?.082:0, tilt=which%3===1?.087:0;
            const crest=x=>[x,ridge-sag*Math.max(0,1-Math.abs(x)/rx)+tilt*x/rx,.055*x/rx];
            for (const z of [rz,-rz]) {
                for (const [l,r] of [[-rx,0],[0,rx]]) {
                    if (z>0) body.quad([l,h,z],[r,h,z],crest(r),crest(l),snow);
                    else body.quad(crest(l),crest(r),[r,h,z],[l,h,z],'#b5bdba');
                }
            }
            for(const x of [-rx,rx])
                body.quad([x,h,-Math.sign(x)*rz],crest(x),[x,h,Math.sign(x)*rz],[x,h,Math.sign(x)*rz],paint);
            body.box(-w*.23,h+1.14,-d*.16,.58,2.42,.58,'#896e5c');
            const chimneyY = ridge - Math.abs(d * .16) / rz * 1.48;
            trim.box(-w*.23,chimneyY,-d*.16,.79,.20,.82,'#706e66');
            trim.box(-w*.23,h+2.34,-d*.16,.69,.14,.68,'#a99f8b');
            for (let x = -rx + .4; x < rx; x += 1.05) {
                const top=crest(x); top[1]+=.031;
                trim.beam([x,h+.031,rz],top,.027,'#b0bbb9');
                trim.beam(top,[x,h+.031,-rz],.027,'#9aa9ab');
            }
            if (which % 3 !== 0) {
                const x = w * .18, z = rz * .58, base = ridge - .90;
                body.box(x,base+.20,z-.32,1.13,.51,.69,paint);
                body.quad([x-.74,base+.40,z+.13],[x+.74,base+.40,z+.13],[x+.74,base+.69,z-.76],[x-.74,base+.69,z-.76],snow);
                trim.box(x,base+.24,z+.036,.74,.33,.04,'#e2d2af');
                trim.box(x,base+.24,z+.066,.61,.23,.027,'#637782');
            }
            // The lower boards are darker where the wall meets wet ground.
            for (let y = .15; y < h; y += .42)
                attach(side,0,y,.024,frontSpan-.11,.029,.056,y < .9 ? '#6b6659' : '#827a6b');
            for(const face of [0,1,2,3]) {
                const span=face%2?d:w;
                for(const fraction of [-.29,.29]) {
                    const u=span*fraction;
                    if (g.windowFrames) {
                        const [x,,z]=localFace(face,u,0,0);
                        g.windowFrames.push([s.x+x,s.z+z,sides[face]]);
                    }
                    const sill=(dx,y,out)=>localFace(face,u+dx,y,out);
                    trim.quad(sill(-.71,1.115,.12),sill(.71,1.115,.12),sill(.71,1.078,.30),sill(-.71,1.078,.30),'#c7cabe');
                    if ((which+face)%5===1 && fraction>0) {
                        attach(face,u+.277,1.95,.18,.51,.04,.07,'#d5c8a3');
                        for (const edge of [.032,.52])
                            trim.beam(sill(edge,1.96,.19),sill(edge,2.12,.26),.032,'#c6b797');
                        trim.beam(sill(.032,2.12,.26),sill(.52,2.12,.26),.032,'#d6caa8');
                    }
                }
            }
            attach(side,0,1.06,.08,1.09,2.12,.18,'#635b4c');
        } else {
            body.box(0,h+.04,0,w+.16,.12,d+.18,snow);
            const bays=Math.max(2,Math.floor(frontSpan/3.4));
            for (let i=0;i<bays;i++) {
                const size=frontSpan/bays,u=(i+.5)*size-frontSpan/2;
                attach(side,u,1.20,.06,size-.24,2.40,.15,['#6b776c','#736b5e','#8b795e'][i%3]);
                attach(side,u,1.18,.15,.026,2.30,.025,'#554f44');
                attach(side,u+.12,1.06,.17,.11,.11,.025,'#aaa38b');
                for (const edge of [-1,1])
                    for (const height of [.38,1.98])
                        attach(side,u+edge*(size*.5-.25),height,.145,.18,.065,.062,'#565954');
                attach(side,u,2.49,.14,size-.12,.071,.33,'#acb6ad');
                attach(side,u+.16,.96,.16,.15,.18,.044,'#6c6659');
            }
        }
        return;
    }
    const isContainer = kind === 'container', floor = isContainer ? .16 : .55 + (which % 4) * .13;
    body.box(0, floor / 2, 0, w + .04, floor, d + .04, p.shade);
    if (isContainer) {
        body.box(0, (h + floor) / 2, 0, w, h - floor, d, p.base);
        for (let i = -Math.floor(w * .30); i <= w * .30; i++)
            for (const z of [-1, 1])
                trim.box(i * 1.5, h * .53, z * d * .5, .08, h * .88, .09, p.shade);
    }
    else {
        const tile = atlas.facades.get(district + (home ? 'flat' : 'works')), height = h - floor;
        for (let j = 0; j < 4; j++) {
            const a = sides[j], width = j % 2 ? d : w, away = (j % 2 ? w : d) * .5, cs = Math.cos(a), sn = Math.sin(a);
            const columns = sheltered.has(j)?1:Math.max(1, Math.round(width / (home ? 13.4 : 18.0))), rows = Math.max(1, Math.round(height / (home ? 8.8 : 12.6)));
            for (let k = 0; k < columns; k++)
                for (let row = 0; row < rows; row++) {
                    const u = ((k + .5) / columns - .5) * width;
                    walls.frontage(cs * u + sn * away, floor + (row + .5) * height / rows, -sn * u + cs * away, width / columns, height / rows, a, tints[j], tile);
                }
        }
    }
    body.box(0, h - .095, 0, w + .17, .22, d + .17, p.roof);
    body.box(0, h + .08, 0, w + .27, .13, d + .27, snow);
    districtSilhouette(s,body,p,which);
    if (kind==='plant' || kind==='warehouse') {
        const ventX=-w*.26,ventZ=d*.18;
        if (kind==='plant') {
            body.box(ventX,h+.63,ventZ,2.16,.94,1.33,'#6f7e7d');
            body.box(ventX,h+1.13,ventZ,2.29,.075,1.47,snow);
            for(let k=-3;k<=3;k++) trim.box(ventX+k*.21,h+.66,ventZ+.678,.098,.64,.035,'#495d61');
            for(const dx of [-.66,.46]) {
                const chimney=[[h+.14,.24,.24,'#776e63'],[h+1.54,.21,.21,'#a28e77'],[h+1.60,.26,.26,'#7f8277'],[h+1.66,.17,.17,'#67675f']];
                body.vessel(w*.26+dx,-d*.28,chimney,10);
            }
        }
        const y=h+.18,rz=-d*.5+.56;
        for(let x=-w*.5+.64;x<w*.5-.1;x+=2.35)
            trim.beam([x,y,rz],[x,y+.83,rz],.044,'#6e7b7a');
        for(const dy of [.44,.83]) trim.beam([-w*.5+.64,y+dy,rz],[w*.5-.55,y+dy,rz],.045,'#84928e');
        trim.box(0,y+.009,rz+.29,w*.68,.021,.57,which%2?'#7f8c8e':'#92958e');
    }
    const entry = -frontSpan * .24;
    if (home && h > 7) {
        const stairTop=localFace(side,entry,h,-1.72), x=stairTop[0],z=stairTop[2];
        const across=kind==='hotel'?3.55:2.44, depth=2.84, height=kind==='hotel'?2.12:1.39;
        body.box(x,h+height/2,z,side%2?depth:across,height,side%2?across:depth,p.shade);
        body.box(x,h+height+.04,z,(side%2?depth:across)+.20,.10,(side%2?across:depth)+.20,snow);
        for (const edge of [-1,1])
            attach(side,entry+edge*.70,h+height*.54,-.271,.81,.42,.055,'#72858a');
        const floors=Math.max(2,Math.round((h-floor)/3.0)), rise=(h-floor)/floors;
        for(let i=1;i<floors;i++) {
            const landing=floor+(i-.42)*rise;
            if(landing<3.18) continue;
            attach(side,entry,landing,.061,1.46,1.13,.15,p.trim);
            attach(side,entry,landing,.150,1.24,.92,.048,'#718b94');
            attach(side,entry,landing,.180,.062,.94,.036,'#c0c6bb');
            attach(side,entry,landing-.58,.157,1.54,.085,.30,'#c2c8bf');
        }
    }
    if (!isContainer && walls.enabled) {
        const clad = (face,u,y,out,width,height,finish) => {
            const angle = sides[face], cs=Math.cos(angle), sn=Math.sin(angle), at=(face%2?w:d)/2+out;
            walls.frontage(cs*u+sn*at,y,-sn*u+cs*at,width,height,angle,tints[face],atlas.finishes[finish]);
        };
        for (let face=0;face<4;face++) {
            const span = face%2?d:w, runs=Math.max(1,Math.ceil(span/8));
            for (let k=0;k<runs;k++)
                clad(face,span*((k+.5)/runs-.5),floor/2,.025,span/runs,floor,'concrete');
        }
        if (home) {
            for (const edge of [-1,1])
                clad(side,entry+edge*1.10,1.43,.043,.64,2.85,which%3===0?'tile':'concrete');
            const end = (side+1)%4, span=end%2?d:w, band=Math.min(2.8,span*.23);
            if (which%4!==1) {
                const finish=['whitewash','concrete','siding','plaster'][which%4];
                const rows=Math.max(1,Math.round((h-floor)/2.6));
                for (let j=0;j<rows;j++)
                    clad(end,span*.5-band/2,floor+(h-floor)*(j+.5)/rows,.035,band,(h-floor)/rows,finish);
            }
        }
    }
    const doorPaint = which % 7 === 0 ? '#52716e' : which % 6 === 0 ? '#776959' : p.shade;
    attach(side, entry, 1.43, .028, home ? 1.65 : 3.32, 2.85, .13, doorPaint);
    attach(side, entry + .18, 1.83, .106, .61, .66, .075, home ? '#a4bbb9' : '#819b9c');
    attach(side, entry, 2.98, .31, home ? 2.55 : 4.03, .17, .68, lintel);
    if (!isContainer && trim.enabled) {
        if (home && which%5===1) {
            const end=(side+1)%4, span=end%2?d:w;
            for (const edge of [-1,1]) {
                attach(end,0,h-.28+edge*.11,.055,span,.115,.21,'#97806f');
                attach(end,0,h-.21+edge*.11,.13,span,.038,.23,'#b19b86');
            }
        }
        const front = (u, y, offset, width, height, depth, color) =>
            attach(side, u, y, offset, width, height, depth, color);
        const notice = (title, u, y, width, height) => {
            const a = alongFront(u,y,.115);
            text.frontage(a[0],a[1],a[2],width,height,frontAngle,'#ffffff',atlas.captions.get(title));
        };
        const doorWidth = home ? 1.65 : 3.32;
        front(entry,.039,.26,doorWidth+.17,.061,.53,'#857f73');
        for (const dx of [-.24,-.08,.14,.22])
            front(entry+dx,.073,.36,.085+(which%3)*.018,.009,.12,'#aea99c');
        front(entry+doorWidth*.28,1.055,.131,.16,.30,.023,'#97988a');
        front(entry+doorWidth*.28,1.055,.155,.08,.147,.033,'#bbb7a1');
        if (kind==='station') {
            front(entry,1.53,.112,doorWidth-.28,2.42,.042,'#697e7f');
            for (const edge of [-1,1]) {
                front(entry+edge*.65,1.68,.140,1.13,1.80,.042,'#8ba4a5');
                front(entry+edge*.19,1.10,.185,.065,.48,.07,'#c5c7b9');
            }
            front(entry,1.49,.155,.065,2.46,.05,'#4a5d60');
            front(entry,.067,.66,4.21,.131,1.29,'#929a94');
            front(entry,.139,.49,3.97,.08,.99,'#a9afa7');
            front(entry,.183,.96,3.92,.015,.065,'#ddd2a4');
            for (const edge of [-1,1]) {
                const u=entry+edge*1.91;
                trim.beam(alongFront(u,.17,.93),alongFront(u,.99,.93),.051,'#687776');
                trim.beam(alongFront(u,.99,.93),alongFront(u,1.09,.21),.055,'#8b9490');
                trim.beam(alongFront(u,1.022,.93),alongFront(u,1.122,.21),.032,snow);
                front(entry+edge*1.61,.190,.64,.39,.024,.38,'#b9c5c6');
                front(entry+edge*1.81,.141,1.10,.31,.023,.19,'#aab8b9');
            }
        }
        if (kind==='warehouse') {
            const loading=frontSpan*.17, width=Math.min(3.6,frontSpan*.28);
            front(loading,1.73,.043,width,3.40,.14,'#75817d');
            for (const edge of [-1,1])
                front(loading+edge*width*.5,1.75,.14,.088,3.49,.13,'#505f62');
            for(let y=.26;y<3.39;y+=.31)
                front(loading,y,.136,width-.13,.032,.028,'#566766');
            front(loading,3.49,.17,width+.25,.143,.27,'#88948f');
        }
        if (home) {
            const rear=(side+2)%4, u=frontSpan*.22;
            front(entry,.010,.89,1.19,.015,1.34,'#a2aca9');
            front(entry+.10,.019,1.52,.88,.009,.43,'#b3bcb7');
            for (const edge of [-1,1])
                front(entry+edge*.91,.048,.91,.22,.081,1.42,edge>0?'#c5cecc':'#bcc6c7');
            if (which%3===0) {
                for(let i=0;i<5;i++) attach(rear,u-.38+i*.20,.010,.75+i%2*.047,.026,.012,.62,'#aab6b8');
                for(let i=0;i<4;i++) attach(rear,u-.34+i*.19,.065,.26+i%2*.13,.10,.014,.048,'#b5a993');
                attach(rear,u,2.508,.42,1.64,.065,.70,snow);
            }
        }
        if (which%4===1) {
            const u=frontSpan*.36;
            for(let i=0;i<7;i++)
                front(u+i*.12,.17+.039*Math.sin(i*1.35),.052,.16,.033,.014,i%2?'#c2bfae':'#b3b3a6');
        }
        if (home) {
            const number=1+which%4, pos=alongFront(entry-.57,2.47,.134);
            text.frontage(...pos,.19,.31,frontAngle,'#ffffff',atlas.digits[number]);
            if (which%3===0) {
                const rear=(side+2)%4, span=frontSpan, u=span*.22, height=2.20;
                attach(rear,u,height/2,.031,1.12,height,.095,'#64756e');
                attach(rear,u-.36,.99,.11,.051,.21,.052,'#bbb69e');
                for (const edge of [-1,1])
                    attach(rear,u+edge*.72,1.17,.22,.16,2.34,.51,'#909a90');
                attach(rear,u,2.41,.32,1.69,.16,.79,'#a4ada3');
                attach(rear,u,.034,.32,1.61,.057,.71,'#8a9186');
            }
        } else if (kind==='station') {
            for (const edge of [-1,1]) {
                front(entry+edge*1.83,1.73,.16,.25,3.46,.35,p.trim);
                front(entry+edge*1.83,.21,.18,.39,.42,.41,p.shade);
            }
            front(entry,3.49,.15,3.92,.24,.38,p.trim);
            const mount=alongFront(entry+2.15,2.22,.11), tip=alongFront(entry+2.15,2.61,.51);
            trim.beam(mount,tip,.059,'#778481');
            front(entry+2.15,2.23,.069,.17,.24,.060,'#74807b');
        }
        if (frontSpan > 17) {
            const panelU = frontSpan * .37;
            front(panelU,1.13,.082,.54,.80,.19,'#677572');
            front(panelU,1.14,.188,.47,.71,.036,'#86908a');
            front(panelU+.15,1.12,.213,.040,.10,.026,'#525957');
            for (const ly of [.91,1.39])
                front(panelU-.19,ly,.211,.046,.075,.024,'#70766c');
            if (home) {
                front(-frontSpan*.39,.45,.01,1.15,.38,.09,'#566366');
                for (const offset of [-.4,-.2,0,.2,.4])
                    front(-frontSpan*.39+offset,.45,.08,.025,.36,.03,'#939c92');
                notice('ПОДВАЛ',-frontSpan*.39,.84,.52,.17);
            }
            front(panelU-.72,.43,.061,.54,.69,.088,'#717d79');
            front(panelU-.51,.48,.118,.045,.089,.042,'#a5aaa0');
            if (which % 3 === 0) notice('ПГ',panelU-.35,1.94,.35,.25);
            if (which % 4 === 2) {
                front(panelU-.92,1.72,.045,.68,.39,.034,'#95988a');
                for (const dx of [-.27,.27])
                    for (const dy of [-.13,.13])
                        front(panelU-.92+dx,1.72+dy,.070,.031,.032,.018,'#646d65');
            }
        }
        if (frontSpan > 24)
            for (let u = -frontSpan / 2 + 10; u < frontSpan / 2 - 2; u += 14) {
                front(u,h*.54,.025,.095,h*.89,.062,p.shade);
                front(u+.065,h*.54,.031,.030,h*.89,.065,p.trim);
            }
        // The jamb, closer and keypad sit above the walking surface.
        for (const edge of [-1, 1])
            front(entry + edge * doorWidth / 2, 1.41, .12, .085, 2.82, .13, p.trim);
        front(entry - .43, 1.08, .16, .052, .29, .085, '#b4ae99');
        front(entry - .43, .88, .139, .076, .096, .025, '#6c726d');
        front(entry, 2.68, .15, .31, .083, .095, '#707975');
        front(entry + .15, 2.73, .19, .27, .026, .035, '#a3aba5');
        front(entry, 2.84, .41, .39, .078, .23, '#e4d9af');
        front(entry+doorWidth*.53,2.45,.077,.042,.74,.048,'#7e8883');
        front(entry+doorWidth*.29,2.80,.078,doorWidth*.51,.041,.05,'#7e8883');
        if (which % 3 === 2)
            front(entry-.40,3.081,.31,.57,.026,.44,'#8c9490');
        if (which % 5 === 0) {
            const serviceCorner = alongFront(frontSpan*.40,h*.73,.16), lampEnd = alongFront(entry+.60,2.81,.15);
            const sag = alongFront((frontSpan*.40+entry+.60)*.5,(h*.73+2.81)*.5-.39,.21);
            trim.beam(serviceCorner,sag,.032,'#606a66');
            trim.beam(sag,lampEnd,.032,'#606a66');
        }
        for (const edge of [-1, 1]) {
            const bracket = entry + edge * (home ? .95 : 1.62);
            front(bracket, 2.74, .10, .07, .31, .16, '#657370');
            front(bracket, 2.80, .24, .07, .14, .29, '#657370');
        }
        if (!home && frontSpan > 19 && which % 2 === 0) {
            const unit = frontSpan * .19;
            front(unit, 3.73, .24, 1.04, .66, .45, '#a7b4b0');
            for (let k = 0; k < 5; k++)
                front(unit + .17, 3.51 + k * .10, .48, .52, .032, .020, '#75837f');
            for (const dx of [-.36, .36])
                front(unit + dx, 3.36, .22, .07, .10, .44, '#66756f');
            front(unit - .62, 2.63, .09, .058, 2.02, .068, '#8a948d');
        }
        if (home) {
            front(entry - 1.02, 1.32, .071, .155, .31, .095, '#435358');
            for (const y of [1.27, 1.32, 1.37])
                front(entry - 1.02, y, .125, .093, .018, .015, '#b3bcb4');
        }
        // Downpipe brackets, splash stain and flashing on the service side.
        const pipeU = frontSpan * .44;
        front(pipeU, h * .51, .12, .14, h * .96, .15, '#7d8b8b');
        for (let y = 1.2; y < h; y += 3.2)
            front(pipeU, y, .14, .22, .074, .19, '#58676c');
        front(pipeU, .36, .075, .36, .66, .04, p.shade);
        front(pipeU, .40, .20, .18, .18, .29, '#84918c');
        front(pipeU, .065, .34, .41, .12, .61, '#9dafaf');
        for(let k=0;k<4;k++)
            front(pipeU-.082+(k%2)*.17,.18+k*.09,.104,.072+(k%2)*.055,.041,.009,'#9f9580');
        if (which%3===2) {
            const coldSide=2, span=w;
            for (let k=0;k<4;k++)
                attach(coldSide,-span*.3+k*.48,.14+k%2*.021,.043,.49,.038+.026*(k%2),.077,k%2?'#9daeb0':'#afbcba');
        }
        if (which % 4 === 0) {
            for (const edge of [-.55, -.29, .44]) {
                const [ix, iy, iz] = alongFront(entry + edge, 2.92, .58);
                const length = .16 + Math.abs(edge) * .27;
                trim.vessel(ix, iz, [[iy-length,.007,.006,'#a7bfc2'], [iy,.045,.035,'#d7e5e2']], 5);
            }
            front(entry + .44, .013, .61, .21, .021, .37, '#87989a');
            notice('ОСТОРОЖНО, СХОД СНЕГА',entry+doorWidth*.55+.74,1.64,1.20,.28);
        }
        if (which % 3 === 1) {
            const edge = home ? 1.12 : 1.81;
            front(entry+edge,.088,.34,.44,.17,.67,'#c4cfcd');
            for (let k=0;k<4;k++)
                front(entry-edge*.75+k*.20,.016,.40+k*.045,.11,.014,.088,k%2?'#a59474':'#b09d81');
            front(entry-edge*.52,.017,.52,.59,.014,.23,'#9ba9a8');
        }
        const roofY = h + .15, vx = -w * .23, vz = d * .26;
        trim.box(vx, roofY + .025, vz, 1.37, .06, 1.54, '#738181');
        trim.box(vx, roofY + .39, vz, .69, .76, .84, p.trim);
        trim.box(vx, roofY + .82, vz, .89, .12, 1.04, snow);
        trim.box(vx + .53, roofY + .072, vz, .46, .14, .92, '#d6dedc');
        trim.box(w * .27, roofY + .035, d * .26, .94, .075, 1.15, '#525f62');
        trim.box(w * .27, roofY + .10, d * .26, .84, .067, 1.05, '#8c9996');
        if (which % 3 === 0) {
            trim.box(-w*.14,roofY+.007,d*.14,2.73,.030,1.12,'#98a6a4');
            trim.box(-w*.14,roofY+.024,d*.14,2.55,.010,.96,'#aab6b4');
            trim.vessel(w*.31,-d*.32,[[roofY,.25,.25,'#6f8186'],[roofY+.035,.17,.17,'#58696d']],8);
            for (const k of [-.09,0,.09])
                trim.box(w*.31+k,roofY+.045,-d*.32,.014,.018,.29,'#8a9794');
        }
        for (const edge of [-1,1]) {
            trim.box(0,roofY+.16,edge*(d/2-.09),w-.15,.28,.18,p.trim);
            trim.box(edge*(w/2-.09),roofY+.16,0,.18,.28,d-.15,p.trim);
            trim.box(0,roofY+.32,edge*(d/2-.09),w,.041,.24,snow);
            trim.box(edge*(w/2-.09),roofY+.32,0,.24,.041,d,snow);
        }
        if (home && h > 11) {
            trim.box(w*.16,h+1.19,-d*.09,.73,.38,.65,p.shade);
            trim.box(w*.16,h+1.41,-d*.09,.85,.08,.77,snow);
            trim.beam([w*.23,h+.99,-d*.11],[w*.23,h+2.13,-d*.11],.045,'#879394');
        }
        if (!home && which % 3 === 0) {
            const rear = (side + 2) % 4;
            for (const x of [-.21, .21])
                attach(rear, x, h / 2 + .65, .24, .054, h - .2, .055, lintel);
            for (let y = 1; y < h + .50; y += .42)
                attach(rear, 0, y, .24, .45, .040, .05, '#84948e');
        }
    }
    if (home && h > 11) {
        const floors = Math.max(2, Math.round(h / 3.0));
        for (let y = 1; y < floors; y++) {
            const u = frontSpan * .23, base = y * h / floors, width = Math.min(3, frontSpan * .2);
            attach(side, u, base, .40, width + .12, .16, .88, '#8f9997');
            attach(side, u, base + .085, .41, width + .14, .045, .90, snow);
            const enclosed = (which + y * 3) % 5 < 2;
            const railing = [p.trim, '#879895', '#948777'][(which + y) % 3];
            const bars = !enclosed && (which + y) % 3 === 2;
            if (trim.enabled && !enclosed) {
                attach(side,u-width*.24,base+.052,.838,.60,.062,.049,'#bcced1');
                if ((y+which)%3===0)
                    attach(side,u+width*.27,base-.020,.853,.57,.095,.032,'#a59e8d');
                for (const edge of [-1,1])
                    attach(side,u+edge*width*.45,base+.16,.82,.105,.19,.047,'#697572');
            }
            if (bars) {
                attach(side,u,base+.18,.79,width,.065,.057,railing);
                for (let k = -4; k <= 4; k++)
                    attach(side,u+width*k*.108,base+.55,.79,.034,.72,.043,railing);
            } else {
                attach(side, u, base + .50, .79, width, .77, .07, railing);
            }
            attach(side, u, base + .93, .79, width + .08, .065, .12, snow);
            for (const edge of [-1, 1])
                attach(side, u + edge * width * .49, base + .49, .39, .063, .83, .82, railing);
            if (enclosed) {
                const occupied = (which + y) % 7 === 0;
                attach(side, u, base + 1.59, .78, width, 1.27, .05, occupied ? '#bfa77f' : (which + y) % 2 ? '#718891' : '#84949a');
                if ((which + y) % 3 === 0) {
                    for (let k = 0; k < 4; k++)
                        attach(side,u-width*.43+k*.076,base+1.66,.812,.078,.96-k*.033,.012,k%2?'#bcb2a3':'#998f84');
                } else if ((which + y) % 3 === 1) {
                    attach(side,u+width*.28,base+1.13,.812,.44,.25,.012,'#7c7567');
                }
                for (const column of [-.485, -.16, .16, .485])
                    attach(side, u + width * column, base + 1.59, .82, .048, 1.30, .044, '#c8c8b9');
                attach(side, u, base + 2.26, .41, width + .08, .085, .89, snow);
                attach(side, u, base + .96, .86, width + .11, .043, .19, '#a7b6b2');
            } else if (y % 3 === 0) {
                attach(side, u + width * .24, base + .40, .45, .59, .59, .43, '#877c67');
                attach(side, u + width * .24, base + .72, .45, .64, .066, .47, '#aa9d85');
            } else if (trim.enabled && (which + y) % 5 === 1) {
                for (const edge of [-1, 1]) {
                    attach(side,u+edge*width*.44,base+1.47,.45,.034,1.05,.036,railing);
                    attach(side,u+edge*width*.44,base+.29,.78,.108,.14,.034,p.shade);
                }
                for (const out of [.40,.50]) {
                    const a = alongFront(u-width*.44,base+1.91,out), m = alongFront(u,base+1.86,out), b = alongFront(u+width*.44,base+1.91,out);
                    trim.beam(a,m,.013,'#84928c');
                    trim.beam(m,b,.013,'#84928c');
                }
            }
            if (!enclosed) {
                attach(side,u-width*.26,base+1.13,.064,.72,2.04,.077,'#667573');
                attach(side,u-width*.26,base+1.50,.11,.61,1.10,.031,'#899fa2');
                attach(side,u-width*.26+.23,base+1.09,.14,.064,.037,.047,'#bdb99f');
            }
            if (trim.enabled && (which + y) % 13 === 3) {
                const ctr = alongFront(u+width*.42,base+1.34,.99), radius = .30;
                const rim = Array.from({length:10}, (_,i) => {
                    const a = i * Math.PI / 5;
                    return alongFront(u+width*.42+radius*Math.cos(a),base+1.34+radius*Math.sin(a),1.04-.10*Math.sin(a));
                });
                for (let k=0; k<rim.length; k++)
                    trim.quad(ctr,rim[k],rim[(k+1)%rim.length],ctr,'#b7bfba');
                trim.beam(alongFront(u+width*.42,base+.91,.79),ctr,.047,railing);
                trim.beam(ctr,alongFront(u+width*.42,base+1.31,1.27),.019,'#75847d');
            }
        }
        body.box(w * .16, h + .52, -d * .11, w * .30, .88, d * .22, p.roof);
        body.box(w * .16, h + .99, -d * .11, w * .31, .11, d * .23, snow);
    }
    else if (kind === 'plant') {
        const len = w * .72, spacing = d * .70 / 3;
        for (let i = 0; i < 3; i++) {
            const z = -d * .28 + i * spacing;
            body.quad([-len * .5, h + .2, z], [len * .5, h + .2, z], [len * .5, h + 1.75, z], [-len * .5, h + 1.75, z], '#738d93');
            body.quad([-len * .5, h + 1.75, z], [len * .5, h + 1.75, z], [len * .5, h + .15, z - spacing * .94], [-len * .5, h + .15, z - spacing * .94], snow);
        }
        body.vessel(w * .33, -d * .27, [[h + .15, .96, .96, p.roof], [h + 4, .78, .78, p.trim], [h + 4.64, .86, .86, p.roof]], 8);
    }
    else if (kind === 'station') {
        attach(side, 0, 3.36, .58, frontSpan * .79, .21, 1.30, p.trim);
        body.box(0, h + .77, 0, w * .47, 1.33, d * .41, p.roof);
        body.box(0, h + 1.50, 0, w * .48, .14, d * .42, snow);
    }
    else if (!isContainer) {
        body.box(w * .13, h + .4, 0, w * .51, .55, d * .20, p.roof);
        if (which % 2)
            trim.vessel(-w * .25, 0, [[h + .05, .78, .78, p.roof], [h + 1.14, .68, .68, lintel], [h + 1.36, .88, .88, snow]], 8);
    }
    if (name) {
        const y = Math.min(h - 1.05, home ? 3.92 : h * .72), width = Math.min(frontSpan * .78, Math.max(4.1, name.length * .57));
        const sn = Math.sin(frontAngle), cs = Math.cos(frontAngle), offset = (side % 2 ? w : d) * .5 + .18;
        text.frontage(offset * sn, y, offset * cs, width, Math.min(1.63, width * .22), frontAngle, side===0 && which%3===1 ? '#e3d9c5' : '#ffffff', atlas.captions.get(name));
    }
}
const writers = (detail) => ({
    windowFrames:detail ? [] : undefined,
    body: new region_architecture_mesh_js_1.Masonry(!detail), trim: new region_architecture_mesh_js_1.Masonry(detail), walls: new region_architecture_mesh_js_1.Masonry(!detail),
    text: new region_architecture_mesh_js_1.Masonry(detail), glow: new region_architecture_mesh_js_1.Masonry(!detail)
});
function cottageWindowGeometry(material) {
    const b=new region_architecture_mesh_js_1.Masonry(true);
    b.box(0,1.65,.05,1.30,1.16,.13,'#ddd2b0');
    b.box(0,1.65,.13,1.10,.96,.045,'#74888a');
    b.box(0,1.65,.17,.052,.98,.039,'#d9cfad');
    b.box(0,1.04,.13,1.45,.082,.31,'#c5c7b5');
    b.box(0,2.28,.09,1.45,.087,.19,'#aca485');
    for (const edge of [-1,1]) b.box(edge*.59,1.65,.165,.064,1.03,.15,'#c5b99b');
    return b.mesh(material).geometry;
}
function addRegionalArchitecture(parent) {
    const names = new Map(), streets = new Map();
    region_layout_js_1.regionBuildings.forEach((s, i) => {
        const label = labelFor(s, i);
        if (label)
            names.set(label, s.district);
        const address = streetFront(s);
        if (!address.street) return;
        names.set(address.street, s.district);
        const key = address.street;
        if (!streets.has(key)) streets.set(key, []);
        streets.get(key).push(s);
    });
    for (const lots of streets.values()) {
        const onVerticalStreet = streetFront(lots[0]).side % 2 === 1;
        lots.sort((a, b) => onVerticalStreet ? a.z - b.z : a.x - b.x);
        const count = [0, 0];
        for (const lot of lots) {
            const address = streetFront(lot), bank = address.side < 2 ? 0 : 1;
            address.number = 2 * count[bank]++ + bank + 1;
        }
    }
    for (const s of region_layout_js_1.regionSites)
        names.set(s.label, s.id);
    for (const label of ['ПОДВАЛ','ПГ','ОСТОРОЖНО, СХОД СНЕГА']) names.set(label,'northpark');
    const atlas = (0, region_architecture_atlas_js_1.regionalAtlas)(names,new Set(streets.keys()));
    const masonry = new THREE.MeshLambertMaterial({ vertexColors: true });
    const trimMaterial=masonry.clone(), reach={value:140};
    trimMaterial.onBeforeCompile = shader=>{
        shader.uniforms.trimReach=reach;
        shader.vertexShader='varying float detailDepth;\n'+shader.vertexShader.replace('#include <project_vertex>',
            '#include <project_vertex>\n detailDepth=length(mvPosition.xyz);');
        shader.fragmentShader='varying float detailDepth;uniform float trimReach;\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>',
            '#include <clipping_planes_fragment>\n float screenNoise=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584)))); if (smoothstep(trimReach-26.,trimReach,detailDepth)>screenNoise) discard;');
    };
    const frameGeometry = cottageWindowGeometry(masonry), windowMatrix=new THREE.Matrix4();
    const glow = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false });
    const court = (0, outer_court_art_js_1.courtAtlas)();
    const walls = new THREE.MeshBasicMaterial({ vertexColors: true, map: atlas.wallMap, polygonOffset:true, polygonOffsetFactor:-1, polygonOffsetUnits:-1 });
    const skyLight = { value: 1 };
    walls.onBeforeCompile = shader => {
        shader.uniforms.regionalDaylight = skyLight;
        shader.uniforms.litApartments = { value: atlas.windowMap };
        shader.vertexShader = 'varying float facadeDepth; varying vec3 facadeView; varying vec3 facadeNormal;\n' + shader.vertexShader.replace('#include <project_vertex>',
            '#include <project_vertex>\nfacadeDepth = -mvPosition.z; facadeView=-mvPosition.xyz; facadeNormal=normalMatrix*normal;');
        shader.fragmentShader = 'varying float facadeDepth; varying vec3 facadeView; varying vec3 facadeNormal; uniform float regionalDaylight; uniform sampler2D litApartments;\n' +
            shader.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
                vec2 pane = texture2D(litApartments,vMapUv).rg;
                float grazing=1.0-abs(dot(normalize(facadeView),normalize(facadeNormal)));
                diffuseColor.rgb = mix(diffuseColor.rgb,vec3(.42,.53,.61),grazing*grazing*pane.g*.27*regionalDaylight);
                float distantGlow = mix(1.0,.58,smoothstep(35.,240.,facadeDepth));
                float night = 1.-smoothstep(.12,.84,regionalDaylight);
                diffuseColor.rgb *= mix(1.,mix(.28,distantGlow,pane.r),night);
            `);
    };
    const letters = new THREE.MeshBasicMaterial({ vertexColors: true, map: atlas.signMap });
    const plans = new Map();
    function plan(x, z, draw) {
        const key = Math.floor(x / 72) + '/' + Math.floor(z / 72);
        let batch = plans.get(key);
        if (!batch) {
            batch = [];
            plans.set(key, batch);
        }
        batch.push(g => {
            for (const writer of [g.body, g.trim, g.walls, g.text, g.glow]) {
                writer.ox = x;
                writer.oz = z;
            }
            draw(g);
        });
    }
    region_layout_js_1.regionBuildings.forEach((s, i) => {
        const label = labelFor(s, i);
        plan(s.x, s.z, g => regular(s, i, label, g, atlas));
    });
    for (const s of region_layout_js_1.regionSites) {
        const tile = atlas.captions.get(s.label);
        const face = atlas.facades.get(s.id + 'works');
        plan(s.x, s.z, g => region_landmarks_js_1.landmarkArt[s.id](g.body, g.trim, (x, y, z, w, h, a = 0) => g.text.frontage(x, y, z, w, h, a, '#ffffff', tile), (x, y, z, w, h, a = 0) => g.walls.frontage(x, y, z, w, h, a, '#e3e7e0', face), g.glow));
    }
    for (const p of outer_site_layout_js_1.outerSiteProps)
        plan(p.x, p.z, g => (0, outer_landmarks_js_1.outerProp)(p, g.body, g.trim, g.glow));
    const courts = new Map();
    for (const s of region_layout_js_1.regionSites) {
        if (!Object.hasOwn(outer_site_layout_js_1.outerSiteCourts, s.id))
            continue;
        const key = Math.floor(s.x / 72) + '/' + Math.floor(s.z / 72);
        const list = courts.get(key) ?? [];
        list.push(court(s.id));
        courts.set(key, list);
    }
    const compiled = [];
    for (const [key, batch] of plans) {
        const g = writers(false);
        for (const draw of batch)
            draw(g);
        const group = new THREE.Group(), detail = new THREE.Group();
        group.name = 'Застройка · ' + key;
        group.userData.regionalCell = true;
        detail.name = 'Детали квартала · ' + key;
        detail.userData.dynamicScenery = true;
        detail.visible = false;
        group.add(detail);
        const bounds = new THREE.Box3();
        for (const m of [g.body.mesh(masonry), g.walls.mesh(walls), g.glow.mesh(glow), ...(courts.get(key) ?? [])])
            if (m) {
                group.add(m);
                bounds.union(m.geometry.boundingBox);
            }
        bounds.expandByScalar(3);
        parent.add(group);
        compiled.push({ group, detail, bounds, plans: batch, trim: null, signs: null, baked: false });
    }
    function bake(cell) {
        const g = writers(true);
        for (const draw of cell.plans)
            draw(g);
        cell.trim = g.trim.mesh(trimMaterial);
        cell.signs = g.text.mesh(letters);
        cell.baked = true;
        if (cell.trim)
            cell.detail.add(cell.trim);
        if (cell.signs)
            cell.detail.add(cell.signs);
        if (g.windowFrames.length) {
            const frames=new THREE.InstancedMesh(frameGeometry,trimMaterial,g.windowFrames.length);
            frames.name='cottage-window-frames';
            g.windowFrames.forEach(([x,z,angle],i) => {
                windowMatrix.makeRotationY(angle).setPosition(x,0,z);
                frames.setMatrixAt(i,windowMatrix);
            });
            frames.instanceMatrix.needsUpdate=true;
            frames.computeBoundingSphere();
            cell.frames=frames;
            cell.detail.add(frames);
        }
    }
    function discard(cell) {
        for (const mesh of [cell.trim, cell.signs])
            if (mesh)
                mesh.geometry.dispose();
        cell.trim = cell.signs = null;
        cell.frames?.dispose();
        cell.frames=undefined;
        cell.baked = false;
        cell.detail.clear();
    }
    const pos = new THREE.Vector3(), forward = new THREE.Vector3(), ahead = new THREE.Vector3();
    const projection = new THREE.Matrix4(), frustum = new THREE.Frustum();
    const queue = [];
    return (camera, quality = 2, daylight = 1) => {
        skyLight.value = daylight;
        const trimDistance = quality < 1 ? 70 : quality < 2 ? 104 : 148;
        reach.value=trimDistance;
        pos.setFromMatrixPosition(camera.matrixWorld);
        camera.getWorldDirection(forward);
        forward.y = 0;
        forward.normalize();
        ahead.copy(pos).addScaledVector(forward, 86);
        projection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
        frustum.setFromProjectionMatrix(projection);
        queue.length = 0;
        for (const cell of compiled) {
            const { bounds, group, detail } = cell, distance = bounds.distanceToPoint(pos);
            group.visible = distance < 315 && frustum.intersectsBox(bounds);
            detail.visible = group.visible && distance < 176;
            if (cell.baked && distance > 224) {
                discard(cell);
                continue;
            }
            if (!cell.baked) {
                const approaching = bounds.distanceToPoint(ahead) < 84 && distance < 208;
                if (distance < 126 || detail.visible || approaching)
                    queue.push({ cell, priority: Math.min(distance, bounds.distanceToPoint(ahead) + 47) });
            }
            if (cell.trim)
                cell.trim.visible = detail.visible && distance < trimDistance;
            if (cell.frames) cell.frames.visible=detail.visible && distance<trimDistance;
            if (cell.signs)
                cell.signs.visible = detail.visible;
        }
        queue.sort((a, b) => a.priority - b.priority);
        for (const { cell } of queue.slice(0, 3)) {
            bake(cell);
            if (cell.trim)
                cell.trim.visible = cell.detail.visible && cell.bounds.distanceToPoint(pos) < trimDistance;
            if (cell.frames) cell.frames.visible=cell.detail.visible && cell.bounds.distanceToPoint(pos)<trimDistance;
            if (cell.signs)
                cell.signs.visible = cell.detail.visible;
        }
    };
}
