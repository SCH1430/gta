'use strict';
const {ring,tube,lit}=require('./model-geometry.js');
const wood='#927552',iron='#596462',snow='#e0e6e3',cream='#dbceb1',red='#a34f3d',ink='#374849';
const absolute=a=>a.day*1440+a.minutes;
const constellationTime=a=>a.minutes>=1215 && a.minutes<1230;
const sunrise=a=>a.day>=8 && a.minutes>=485 && a.minutes<495;
function table(v,x,z,w=1.5) {
    v.mesh(b=>{b.box(x,.84,z,w,.08,.68,wood);
        for(const dx of [-1,1])for(const dz of [-1,1])b.box(x+dx*(w/2-.09),.4,z+dz*.25,.07,.8,.07,iron);
    },'Рабочий стол');
}
function chair(v,x,z) {
    v.mesh(b=>{for(const dx of [-.19,.19])for(const dz of [-.17,.17])b.box(x+dx,.22,z+dz,.045,.44,.045,iron);
        b.box(x,.47,z,.49,.06,.45,wood);b.box(x,.83,z-.19,.48,.22,.05,wood);
        for(const dx of [-.18,.18])b.box(x+dx,.65,z-.19,.037,.34,.042,iron);
    },'Стул у окна');
}
function stripe(b,x,y,z,w,h,pattern) {
    const thread=pattern?'#496a88':'#935651';
    b.box(x,y,z,w,h,.027,'#d9ceac');
    const count=12;
    for(let j=0;j<count;j++) {
        const px=x-w/2+(j+.5)*w/count;
        b.box(px,y,z+.018,.021,h,.012,thread);
        for(let k=0;k<3;k++) b.box(px,y-h*.34+k*h*.33,z+.025,w/count*(pattern?.9:1.13),.018,.012,thread,[0,0,pattern?(j%2?-.42:.42):0]);
    }
}
function loom(v,i) {
    if(i) {
        const cloth=[0,1].map(n=>v.mesh(b=>stripe(b,0,2.1,-2.15,2.28,1.36,n),'Штора с последнего рулона'));
        const woman=v.person(7,1.45,-1.48,-.28);
        const skirts=[0,1].map(n=>v.mesh(b=>{stripe(b,1.45,.76,-1.35,.38,.42,n);},'Платье портнихи'));
        return a=>{const ready=a.s.woven!==undefined&&absolute(a)>=a.s.woven+480;
            woman.root.visible=ready;cloth.forEach((m,n)=>{m.visible=skirts[n].visible=ready&&a.s.pattern===n;});};
    }
    v.mesh(b=>{for(const x of [-.91,.91]){b.rod([x,.03,-2],[x,1.53,-2],.054,wood,true);
        b.rod([x,.03,-1],[x,1.06,-1],.056,wood,true);}
        for(const y of [.38,1.06,1.52])b.rod([-.96,y,-1.75],[.96,y,-1.75],.073,wood);
        for(let j=0;j<33;j++)b.rod([-.8+j*.05,1.52,-1.76],[-.8+j*.05,.72,-.95],.006,cream);
    },'Рама ткацкого станка с основой');
    const shuttle=v.mesh(b=>b.ball(0,1,-1.23,.23,.032,.038,red),'Челнок');
    const rolls=[0,1].map(n=>v.mesh(b=>stripe(b,0,.70,-.91,1.65,.38,n),'Последняя полоса'));
    return a=>{shuttle.position.x=.68*Math.sin(a.elapsed*2.6);rolls.forEach((r,n)=>r.visible=a.s.pattern===n);};
}
function apple(v,i) {
    const tree=v.mesh(b=>{
        b.ball(.75,.12,-1.8,.59,.30,.52,'#705b49');
        b.rod([.73,.22,-1.8],[.81,2.74,-1.74],.115,'#6c5548');
        for(let n=0;n<8;n++){const angle=n*2.4, end=[.8+.95*Math.cos(angle),2.4+(n%3)*.35,-1.8+.74*Math.sin(angle)];
            b.rod([.8,1.3+n*.14,-1.75],end,.048,'#6c5548');
            b.rod(end,[end[0]+.17,end[1]+.52,end[2]-.18],.024,wood);}
        for(const h of [.42,.65])b.add(ring,[.75,h,-1.8],[.16,.16,.09],'#c7926f',[Math.PI/2,0,0]);
    },'Яблоня с земляным комом и ленточкой');
    const hollow=v.mesh(b=>b.add(ring,[.75,.026,-1.8],[.62,.57,.15],'#8a7969',[Math.PI/2,0,0]),'Круг от корней');
    const ties=v.mesh(b=>{for(let j=0;j<3;j++){const t=j*2.094, x=.75+.94*Math.cos(t),z=-1.8+.94*Math.sin(t);
        b.rod([x,.01,z],[x,.9,z],.045,wood,true);b.rod([x,.82,z],[.79,1.43,-1.78],.013,cream);}},'Три колышка');
    const tag=v.sign('ДВОР № 31',.83,1.26,-1.62,.3,.13);
    return a=>{const moved=a.s.day!==undefined&&absolute(a)>=(a.s.day+1)*1440+510;
        tree.visible=i?moved&&a.s.site===i:!moved; hollow.visible=!i&&moved;
        ties.visible=!!i&&a.s.site===i;tag.visible=!!i&&tree.visible&&!!a.s.tag;};
}
function soundMinute(a,i) {
    const score=[[[990,.08,0],[245,.13,.42],[218,.09,.82],[913,.16,1.18]],
        [[124,.16,0],[153,.15,.27],[781,.55,.63],[1174,.27,.88]],
        [[430,.28,0],[567,.18,.38],[82,.72,.75],[99,.49,1.15]]][i];
    for(const [f,d,t] of score)a.sound(f,d,t);
}
function playFieldTape(a,n) {
    let events;
    try { events=JSON.parse(a.s['tape'+n]??'[]'); } catch { events=[]; }
    if(!Array.isArray(events)||!events.length) return soundMinute(a,n);
    for(const e of events.slice(0,10)) {
        if(!Array.isArray(e)||e.length!==5||!e.every(Number.isFinite)) continue;
        const [type,from,to,hundredths,start]=e;
        if(from<15||to<15||from>16000||to>16000||hundredths<1||hundredths>300||start<0||start>200)continue;
        if(type===1)a.c.audio?.burst?.(from,hundredths/100,.05,start/100);
        else a.c.audio?.tone?.(from,to,hundredths/100,.05,'sine',start/100);
    }
}
function recorder(v,i) {
    if(i===3) {
        table(v,0,-1.55);v.mesh(b=>{b.add(ring,[0,1.13,-1.5],[.21,.24,.08],ink);
            for(const x of [-.19,.19])b.ball(x,.96,-1.5,.055,.10,.065,ink);
            b.box(.44,.93,-1.53,.29,.09,.26,iron);
        },'Библиотечные наушники');v.sign('ГОРОДСКАЯ ФОНОТЕКА',0,1.61,-1.92,1.27,.26);
        return;
    }
    v.mesh(b=>{for(let j=0;j<3;j++){const t=j*2.094;b.rod([.74,1,-1.35],[.74+.32*Math.cos(t),0,-1.35+.32*Math.sin(t)],.022,iron);}
        b.rod([.74,.97,-1.35],[.74,1.49,-1.35],.023,iron);
        b.ball(.74,1.56,-1.35,.067,.12,.067,ink);b.box(.56,1.15,-1.35,.28,.14,.12,'#8f8574');
    },'Микрофон и полевой рекордер');
    const led=v.mesh(b=>b.ball(.64,1.18,-1.275,.018,.018,.018,'#ef5b3c'),'Лампа записи');led.material=lit;
    let beat=-1;
    return a=>{const active=a.s.rec===i&&absolute(a)===a.s.start;
        led.visible=active&&Math.sin(a.elapsed*8)>0;
        // The plaza loudspeaker falls silent during its recording minute.
        if(i!==0||active||a.minutes<540||a.minutes>1230||a.c.car||Math.hypot(a.c.player.x-v.root.position.x,a.c.player.z-v.root.position.z)>11)return;
        const next=Math.floor(a.elapsed/4);
        if(next!==beat){beat=next;a.c.audio?.tone?.([330,392,349,294][next%4],330,.28,.013,'triangle');}
    };
}
function alumni(v,i) {
    if(!i){v.sign('НОЧНАЯ ШКОЛА · ВСТРЕЧА 18:00',1.22,1.42,-1.7,1.52,.31);return;}
    table(v,0,-1.1,2);const m=[
        v.mesh(b=>{b.rod([-.75,.97,-1.1],[-.37,.97,-1.1],.11,red);for(const x of [-.75,-.37])b.add(tube,[x,.97,-1.1],[.28,.03,.28],wood,[0,0,1.57]);},'Медная шпуля'),
        v.mesh(b=>{for(let n=0;n<3;n++)b.ball(Math.sin(n*2.09)*.09,.93+Math.cos(n*2.09)*.08,-1.07,.06,.12,.035,wood,[0,0,-n*2.09]);},'Модель судового винта'),
        v.mesh(b=>{b.ball(.61,.97,-1.08,.064,.098,.065,iron);b.rod([.61,1.06,-1.08],[.8,.91,-1.03],.006,cream);},'Отвес')];
    const signatures=m.map((_,n)=>v.sign(['НИНА','БОРИС','ОЛЕГ'][n],(n-1)*.56,.89,-.80,.32,.095));
    const teacher=v.person(11,1.39,-1.96,-.40,'resident','teacher');
    return a=>{const open=a.minutes>=1080&&a.minutes<1320;teacher.root.visible=open;
        m.forEach((p,n)=>{p.visible=open&&a.minutes>=1080+n*35;signatures[n].visible=p.visible&&Boolean((a.s.matched??0)&(1<<n));});};
}
function windows(v,i) {
    if(i!==2){v.sign('В ОКНАХ · 20:15',.95,1.45,-.81,.75,.23);return;}
    // All panes lie on the south facades of houses 20 and 19. Their projected
    // arrangement lines up from the observing point on the opposite bank.
    const xy=[[-10.9,15.6],[-9.45,12.5],[-3.1,12.15],[.8,15.2],[20.9,15.95],[26.2,14.3],[31.45,12.4]];
    const litPanes=xy.map(([x,y],n)=>{
        const z=n<4?56.15:54.72, panel=v.mesh(b=>b.box(x-v.root.position.x,y-v.root.position.y,z-v.root.position.z,1.04,1.32,.045,'#ffdb8b'),'Свет в окне');
        panel.material=lit;return panel;
    });
    return a=>litPanes.forEach((m,n)=>m.visible=constellationTime(a)&&Boolean((a.s.houses??0)&(n<4?1:2)));
}
function sled(v,i) {
    function frame(x,z,col,green) {
        const m=v.mesh(b=>{for(const dx of [-.22,.22]) {
            b.rod([dx,.06,-.52],[dx,.06,.48],.022,iron);
            b.rod([dx,.06,.48],[dx,.19,.69],.022,iron);b.rod([dx,.07,.26],[dx,.30,.25],.025,iron);b.rod([dx,.07,-.37],[dx,.30,-.37],.025,iron);}
            for(let j=0;j<6;j++)b.box(0,.31,-.43+j*.145,.54,.042,.112,green&&j===2?'#477450':col);
            b.rod([0,.19,.62],[.07,.03,1.36],.012,cream);},'Санки');
        m.position.set(x,0,z);return m;
    }
    const special=frame(.71,-1.08,red,true);
    if(!i){frame(-.8,-1.76,'#617b8e',false);frame(1.55,-2.1,wood,false);}
    const child=i?v.person(12,-.46,-1.4,.32):null;
    if(child)child.root.scale.setScalar(.78);
    return a=>{special.visible=i?a.s.sent!==undefined&&a.day>=a.s.sent+7:a.s.sent===undefined;
        if(child){child.root.visible=special.visible;const t=Math.sin(a.elapsed*.48);
            special.position.z=-1.16+t*.47;child.root.position.set(.77,0,.12+t*.47);child.update(a.c.dt,.52,false);}};
}
function orders(v,i) {
    if(!i){table(v,0,-1.35);v.mesh(b=>{for(let j=0;j<5;j++)b.box(-.49+j*.18,.94,-1.38,.11,.08,.32,iron,[0,j*.22,0]);},'Обрезки');
        v.sign('СТОЛ ЗАКАЗОВ',0,1.63,-1.79,1.2,.31);return;}
    if(i===1) {
        v.person(13,1.25,-1.5,-.5);
        const stand=v.mesh(b=>{b.rod([.75,0,-1],[.75,1.25,-1],.021,iron);
            for(let j=0;j<3;j++)b.rod([.75,.24,-1],[.75+.25*Math.sin(j*2.094),.03,-1+.25*Math.cos(j*2.094)],.017,iron);
            b.box(.75,1.27,-1,.53,.36,.034,ink,[-.26,0,0]);b.box(.75,1.29,-.97,.37,.27,.015,cream,[-.26,0,0]);},'Новый пюпитр');
        return a=>stand.visible=a.s.order===1&&a.day>a.s.day;
    }
    v.mesh(b=>b.box(.88,1.11,-1.23,1.03,2.22,.12,'#647068'),'Дверь подъезда');
    const handle=v.mesh(b=>{b.rod([.98,1.16,-1.05],[1.24,1.16,-1.05],.035,iron);for(const x of [.98,1.24])b.rod([x,1.16,-1.05],[x,1.16,-1.18],.032,iron);},'Ручка под варежку');
    return a=>handle.visible=a.s.order===2&&a.day>a.s.day;
}
function snowman(v,i) {
    if(!i){v.mesh(b=>{for(const [y,r] of [[.53,.52],[1.20,.38],[1.73,.25]])b.ball(.82,y,-1.62,r,r,r,snow);
        for(const x of [.74,.91])b.ball(x,1.77,-1.40,.025,.025,.025,ink);
        b.rod([.82,1.7,-1.4],[.84,1.68,-1.16],.037,'#ce763d');
        for(const side of [-1,1])b.rod([.82+side*.29,1.12,-1.6],[.82+side*.76,1.45,-1.53],.029,wood);},'Снеговик сестёр');}
    else{table(v,.18,-1.36,2.2);v.mesh(b=>{b.add(tube,[-.5,.91,-1.29],[.37,.055,.37],red);
        for(let j=0;j<3;j++)b.add(ring,[.82,.89+j*.022,-1.29],[.14,.14,.11],iron,[Math.PI/2,0,0]);},'Реквизит дока');}
    const belt=v.mesh(b=>b.add(ring,i?[.11,.94,-1.3]:[.82,1.09,-1.62],i?[.29,.29,.55]:[.40,.4,.72],'#e08242',[Math.PI/2,0,.1]),'Рыжий круг');
    return a=>belt.visible=i?!a.s.ring:!!a.s.done;
}
function sketches(v,i) {
    if(!i){for(const x of [-.4,.4])v.mesh(b=>b.rod([x-.2,.02,-1.48],[x+.02,1.82,-1.67],.031,wood),'Ножка мольберта');}
    else table(v,0,-1.4,1.12);
    const paper=v.mesh(b=>b.box(0,1.24,-1.5,.83,.67,.043,cream),'Бумажный лист');
    const pictures=Array.from({length:4},(_,n)=>v.mesh(b=>{
        b.box(0,1.24,-1.47,.66,.46,.01,['#a29483','#afac9f','#706e78','#636568'][n]);
        for(let col=0;col<4;col++)for(let row=0;row<3;row++){
            const light=(col+row*2+n)%5===0;
            b.box(-.24+col*.16,1.10+row*.14,-1.457,.085,.083,.01,light?'#efce8b':ink);
            if(light)b.box(-.25+col*.16,1.08+row*.14,-1.448,.023,.038,.007,'#5b504c');
        }
    },['Пекарь','Школьник','Отец','Ночная бригада'][n]));
    return a=>{const page=i?(a.s.page??-1):a.minutes<160?3:a.minutes<360?0:a.minutes<800?1:2;
        paper.visible=!i||!!a.s.pages;pictures.forEach((m,n)=>m.visible=paper.visible&&page===n);};
}
function sunChair(v,i) {
    if(!i){v.sign('ПЕРВЫЙ ЛУЧ · 26 ФЕВРАЛЯ',-.87,1.51,-.78,1.15,.22);return;}
    chair(v,.88,-.85);
    const sun=v.mesh(b=>{b.box(.88,.509,-.83,.42,.006,.28,'#f8d28e');
        b.quad([.64,.012,-.65],[1.03,.012,-.64],[1.90,.012,.74],[1.39,.012,.71],'#ebc58d',[0,1,0]);},'Утренний луч');
    sun.material=lit;
    const workers=[v.person(11,-.84,-1.3,.62),v.person(8,1.77,-1.15,-.87)];
    const cups=v.mesh(b=>{for(const x of [-.55,-.33]){b.add(tube,[x,.79,-1.48],[.11,.13,.11],cream);
        b.add(ring,[x+.065,.79,-1.48],[.036,.045,.031],cream);}},'Сдвинутые чашки');
    v.mesh(b=>{b.box(-.44,.68,-1.47,.65,.09,.43,wood);b.box(-.44,.34,-1.47,.08,.68,.08,iron);},'Низкий столик');
    return a=>{const now=sunrise(a);sun.visible=now;sun.position.x=(a.minutes-490)*.017;cups.position.x=now?-.09:0;
        workers.forEach((w,n)=>{w.root.visible=now;const chosen=now&&a.s.chairDay===a.day&&a.s.who===n;
            w.root.position.set(chosen?.88:n?1.77:-.84,0,chosen?-.85:n?-1.15:-1.3);
            w.root.rotation.y=chosen?Math.PI:(n?-.87:.62);
            w.update(a.c.dt,0,false,chosen?{seated:1,seatHeight:.47}:{});});};
}
const builders=[loom,apple,recorder,alumni,windows,sled,orders,snowman,sketches,sunChair];
function buildReturn(id,v,i){return builders[id-91](v,i);}
module.exports={buildReturn,soundMinute,playFieldTape,constellationTime,sunrise};
