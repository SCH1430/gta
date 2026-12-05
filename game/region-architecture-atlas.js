"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.paint = void 0;
exports.regionalAtlas = regionalAtlas;
const THREE = require("../engine/three.module.min.js");
const world_textures_js_1 = require("./world-textures.js");
const boroughs = ['radio', 'quarry', 'water', 'dock', 'northpark', 'cargo', 'dam', 'mill'];
exports.paint = {
    radio: { base: '#728595', shade: '#384d60', bright: '#98ded8', trim: '#b2bfc5', roof: '#74838c', name: 'РАДИОГОРСК', code: 'РГ' },
    quarry: { base: '#987d69', shade: '#554c49', bright: '#ffd38d', trim: '#c1a482', roof: '#786d68', name: 'СТАРЫЙ КАРЬЕР', code: 'СК' },
    water: { base: '#8c9b9b', shade: '#475d66', bright: '#dbecd8', trim: '#b4c4ba', roof: '#778991', name: 'ОЗЁРНАЯ СЛОБОДА', code: 'ОС' },
    dock: { base: '#8a807c', shade: '#475a62', bright: '#f6c09c', trim: '#af9990', roof: '#6c7c86', name: 'СУХОЙ ДОК', code: 'СД' },
    northpark: { base: '#8a9da7', shade: '#425a6a', bright: '#b3ebd6', trim: '#acbcb8', roof: '#697d90', name: 'СЕВЕРНЫЙ ПОСЁЛОК', code: 'С-8' },
    cargo: { base: '#a2775d', shade: '#5b4f4b', bright: '#ffd19c', trim: '#b3a089', roof: '#7b7571', name: 'ЗАПАДНЫЙ ТЕРМИНАЛ', code: 'ЗТ' },
    dam: { base: '#879fa6', shade: '#4d6c77', bright: '#a1fff0', trim: '#bbcacc', roof: '#718c96', name: 'БЕЛАЯ ПЛОТИНА', code: 'БП' },
    mill: { base: '#8c795f', shade: '#554f4a', bright: '#ffd18e', trim: '#bdac90', roof: '#7b7d7b', name: 'ЛЕСНАЯ ПРОМЗОНА', code: 'ЛП' }
};
function atlasCanvas(w, h) { const img = document.createElement('canvas'); img.width = w; img.height = h; return img; }
function mapOf(img) { const tex = new THREE.CanvasTexture(img); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4; return tex; }
function uv(x, y, w, h, img) { return [(x + 1) / img.width, 1 - (y + h - 1) / img.height, (x + w - 1) / img.width, 1 - (y + 1) / img.height]; }
function regionalAtlas(names, streets = new Set()) {
    const walls = atlasCanvas(2048, 640), c = walls.getContext('2d'), facades = new Map();
    const windows = atlasCanvas(walls.width, walls.height), emission = windows.getContext('2d');
    emission.fillStyle = '#000';
    emission.fillRect(0, 0, windows.width, windows.height);
    for (const [n, district] of boroughs.entries())
        for (const home of [false, true]) {
            const p = exports.paint[district], dx = n * 256, dy = home ? 256 : 0, w = 256, h = 256, rnd = (0, world_textures_js_1.random)(5791 + n * 19 + dy);
            c.save();
            c.translate(dx, dy);
            c.beginPath();
            c.rect(0, 0, w, h);
            c.clip();
            c.fillStyle = p.base;
            c.fillRect(0, 0, w, h);
            const rect = (x, y, ww, hh, color) => { c.fillStyle = color; c.fillRect(x, y, ww, hh); };
            if (home && (district === 'quarry' || district === 'dock' || district === 'cargo' || district === 'mill')) {
                const course = 3, brick = district === 'mill' ? 5 : 6;
                for (let y = 0; y < h; y += course) {
                    rect(0, y, w, .65, '#716561');
                    for (let x = (y % (2*course) ? 0 : -brick/2); x < w; x += brick) {
                        const tone = rnd();
                        if (tone < .19 || tone > .84)
                            rect(x + .6, y + .65, brick-.6, course-.65, tone < .19 ? 'rgba(63,46,42,.12)' : 'rgba(202,165,144,.21)');
                        rect(x, y, .65, course, '#766a65');
                    }
                }
            }
            else if (home) {
                rect(65, 129, 62, 62, 'rgba(216,211,185,.21)');
                rect(65, 192, 62, 2, 'rgba(194,191,172,.68)');
                for (let y = 0; y < h; y += 64) {
                    rect(0, y, w, 1.5, p.shade);
                    rect(0, y + 2, w, 1, p.trim);
                }
                for (let x = 0; x < w; x += 64) {
                    rect(x, 0, 1, h, p.shade);
                    rect(x + 2, 0, 1, h, p.trim);
                }
            }
            else {
                for (let x = 0; x < w; x += 9) {
                    rect(x, 0, 2, h, 'rgba(32,49,63,.30)');
                    rect(x + 2, 0, 1, h, 'rgba(219,227,220,.36)');
                }
                rect(0, 4, w, 6, p.trim);
                rect(0, 239, w, 10, p.shade);
            }
            for (let i = 0; i < 330; i++)
                rect(rnd() * w, rnd() * h, 1 + rnd() * 6, 1 + rnd() * 3, rnd() > .5 ? 'rgba(25,44,53,.12)' : 'rgba(235,216,181,.13)');
            const columns = home ? 4 : 3, rows = home ? 3 : 2;
            for (let row = 0; row < rows; row++)
                for (let j = 0; j < columns; j++) {
                    const cw = w / columns, rh = h / rows, left = (j + .12) * cw, top = (row + (home ? .21 : .31)) * rh, ww = cw * (home ? .72 : .78), hh = rh * (home ? .53 : .46);
                    rect(left - 2, top - 2, ww + 4, hh + 5, p.shade);
                    rect(left, top, ww, hh, '#344854');
                    const panes = home ? 2 : 4;
                    for (let k = 0; k < panes; k++) {
                        const x = left + 1 + k * ww / panes, pw = ww / panes - 3, lit = rnd() > (home ? .44 : .60), g = c.createLinearGradient(0, top, 0, top + hh);
                        g.addColorStop(0, lit ? (district === 'radio' && !home ? '#c1d5be' : rnd() > .5 ? '#f3cb87' : '#e3b58a') : '#69818d');
                        g.addColorStop(1, lit ? '#ad8973' : '#3b4e5f');
                        c.fillStyle = g;
                        c.fillRect(x, top + 2, pw, hh - 4);
                        if (!lit && (j+k+row+n)%3===0) {
                            for (let i=0;i<pw;i+=2) {
                                const frost=1.3+2.7*(.5+.5*Math.sin(i*2.4+j));
                                rect(x+i,top+hh-2-frost,2,frost,'rgba(188,209,210,.52)');
                            }
                            rect(x,top+2,1.3,hh-4,'rgba(178,199,201,.49)');
                        }
                        // Red stores room illumination, green identifies glass even in empty rooms.
                        emission.fillStyle = lit ? (home ? '#e6ff00' : '#b6ff00') : '#00ff00';
                        emission.fillRect(dx+x, dy+top+2, pw, hh-4);
                        if (home && rnd() > .48) {
                            const width=pw*(.19+rnd()*.40), length=(hh-4)*(.55+.45*rnd());
                            rect(x,top+2,width,length,lit?'rgba(93,75,58,.46)':'rgba(175,179,172,.38)');
                            for (let fold=2;fold<width;fold+=3)
                                rect(x+fold,top+3,1,length-1,'rgba(73,74,77,.20)');
                        }
                        if (!home || rnd() > .4) {
                            const transom = home ? ((j+row+k+n)%3 === 0 ? .25 : .42) : .39;
                            rect(x, top + hh * transom, pw, 1.3, p.shade);
                        }
                    }
                    rect(left - 3, top + hh + 2, ww + 6, 2.6, '#c3c8c5');
                    rect(left - 1, top + hh + 5, ww + 3, 1.5, 'rgba(39,51,59,.5)');
                    if ((j + row + n) % 3 === 0) {
                        const streak = c.createLinearGradient(0,top+hh+6,0,top+hh+15);
                        streak.addColorStop(0,'rgba(45,51,49,.28)');
                        streak.addColorStop(1,'rgba(45,51,49,0)');
                        c.fillStyle = streak;
                        c.fillRect(left+ww-4,top+hh+6,2,10);
                    }
                    if (home && district === 'water' && (row + j) % 3 === 1) {
                        rect(left - 4, top + hh - 9, ww + 7, 11, '#778b8d');
                        rect(left - 5, top + hh - 10, ww + 9, 2, '#d1d8d5');
                    }
                }
            c.restore();
            facades.set(district + (home ? 'flat' : 'works'), uv(dx + 2, dy + 2, 252, 252, walls));
        }
    const finishes = {};
    for (const [i, type] of ['tile','concrete','whitewash','siding','plaster'].entries()) {
        const x = i*256, y = 512;
        const rnd = (0, world_textures_js_1.random)(609+i*7);
        const fill = (u,v,w,h,tint) => { c.fillStyle=tint; c.fillRect(x+u,y+v,Math.min(w,256-u),Math.min(h,128-v)); };
        fill(0,0,256,128,['#aeafa4','#868d8b','#c3bca9','#a4b2ad','#a89382'][i]);
        if (type === 'tile' || type === 'whitewash') {
            const height = type === 'tile' ? 26 : 8, width = type === 'tile' ? 30 : 25;
            for (let row=0; row*height<128; row++)
                for (let u=type==='tile'||row%2===0?0:-width/2;u<256;u+=width) {
                    const start=Math.max(0,u), end=Math.min(256,u+width);
                    fill(start,row*height,end-start,1,'rgba(78,73,64,.35)');
                    fill(start,row*height,1,height,'rgba(92,83,74,.43)');
                    if (rnd()>.62) fill(start+1,row*height+1,end-start-1,height-1,'rgba(253,243,208,.16)');
                }
        } else if (type === 'siding') {
            for (let row=0;row<128;row+=12) {
                fill(0,row,256,2,'#82948e'); fill(0,row+2,256,2,'#bec9bf');
                fill(row%24===0?168:54,row,1,12,'#859690');
            }
        } else if (type === 'plaster') {
            for (let row=0;row<6;row++) {
                const length=(6-row)*18+14*rnd();
                for (let u=row%2?-9:0;u<length;u+=18)
                    fill(Math.max(0,u),row*7,Math.min(16,length-u),5.8,rnd()>.45?'#977667':'#856e61');
            }
        }
        if (type==='concrete') {
            for (let j=0;j<12;j++) {
                const u=rnd()*230,v=rnd()*110;
                fill(u,v,8+rnd()*14,1.6,'rgba(70,73,66,.29)');
                fill(u+1,v+1.6,6+rnd()*11,1.2,'rgba(189,177,152,.40)');
            }
        }
        for (let j=0;j<1200;j++)
            fill(Math.floor(rnd()*255),Math.floor(rnd()*127),1,1,rnd()>.5?'rgba(75,65,58,.18)':'rgba(238,226,201,.23)');
        finishes[type]=uv(x+1,y+1,254,126,walls);
    }
    const columns = 3, tw = 338, th = 68, digitY = Math.ceil(names.size / columns) * th;
    const signHeight = 2 ** Math.ceil(Math.log2(Math.max(128, digitY + 44)));
    const signs = atlasCanvas(1024, signHeight), s = signs.getContext('2d'), captions = new Map();
    let n = 0;
    for (const [title, id] of names) {
        const p = exports.paint[id], x = n % columns * tw, y = Math.floor(n / columns) * th;
        n++;
        const warning = title === 'ОСТОРОЖНО, СХОД СНЕГА', hydrant = title === 'ПГ';
        if (streets.has(title) || warning || hydrant || title === 'ПОДВАЛ') {
            s.fillStyle = warning ? '#aa834b' : hydrant ? '#a24c48' : '#395665';
            s.fillRect(x,y,tw,th);
            s.strokeStyle = '#d8ded1';
            s.lineWidth = 2;
            s.strokeRect(x+4,y+4,tw-8,th-8);
            s.fillStyle = warning ? '#262f32' : '#f1ead5';
            s.font = 'bold 39px K77Body, sans-serif';
            s.textBaseline = 'middle';
            s.textAlign = 'center';
            s.fillText(title.toUpperCase(),x+tw/2,y+th/2,tw-20);
            s.textAlign = 'start';
            s.textBaseline = 'alphabetic';
            captions.set(title,uv(x+1,y+1,tw-2,th-2,signs));
            continue;
        }
        s.fillStyle = '#263d4b';
        s.fillRect(x, y, tw, th);
        s.fillStyle = p.bright;
        s.fillRect(x + 3, y + 4, 4, th - 8);
        s.fillStyle = '#607581';
        s.fillRect(x + 12, y + th - 8, tw - 25, 1);
        s.font = 'bold 31px K77Display, sans-serif';
        s.textBaseline = 'alphabetic';
        s.fillStyle = p.bright;
        s.fillText(title.toUpperCase(), x + 14, y + 37, tw - 28);
        s.font = 'bold 11px K77Body, sans-serif';
        s.fillStyle = '#d1dbd8';
        s.fillText(p.name + '   /   КАНАЛЬСК  2022', x + 16, y + 54, tw - 28);
        captions.set(title, uv(x + 1, y + 1, tw - 2, th - 2, signs));
    }
    const digits = [];
    for (let digit = 0; digit < 10; digit++) {
        const x = digit * 29;
        s.fillStyle = '#324b59';
        s.fillRect(x, digitY, 29, 42);
        s.fillStyle = '#f2e6d2';
        s.font = 'bold 31px K77Body, sans-serif';
        s.fillText(String(digit), x + 5, digitY + 32, 21);
        digits.push(uv(x, digitY, 29, 42, signs));
    }
    const windowMap = new THREE.CanvasTexture(windows);
    windowMap.anisotropy = 4;
    return { wallMap: mapOf(walls), windowMap, signMap: mapOf(signs), facades, finishes, captions, digits };
}
