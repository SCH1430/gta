'use strict';

const { ring, tube } = require('./model-geometry.js');

const pine = '#9d7955', iron = '#54635e', white = '#d7ded8', paper = '#dfcea6';

function room(v, title, wall = '#81918a', width = 3.7) {
    v.mesh(b => {
        b.box(0,.025,-1.45,width,.05,3.25,'#777970');
        b.box(0,1.35,-3.04,width,2.7,.12,wall);
        b.box(-width/2,1.35,-1.46,.12,2.7,3.25,wall);
        b.box(width/2,1.35,-2.12,.12,2.7,1.85,wall);
        b.box(0,2.71,-1.44,width+.22,.16,3.48,iron);
        b.box(0,2.83,-1.44,width+.25,.1,3.55,white);
        b.box(.78,2.32,-2.96,.70,.12,.06,'#e1c88e');
    }, title);
    v.sign(title,0,2.6,.31,Math.min(width-.25,3.25),.30);
}

function table(v,x=0,z=-1.35,w=1.5,h=.76) {
    v.mesh(b => {
        b.box(x,h,z,w,.085,.72,pine);
        for (const u of [-1,1]) for (const j of [-1,1])
            b.box(x+u*(w/2-.10),h/2,z+j*.26,.065,h,.065,iron);
    },'Стол');
}

function shelf(v,x,z,w=1.4) {
    v.mesh(b => {
        for(const y of [.42,.96,1.50]) b.box(x,y,z,w,.06,.48,pine);
        for(const side of [-1,1]) b.box(x+side*w/2,.83,z,.06,1.67,.49,iron);
    },'Полки');
}

function windowFrame(v,x,y,z,w=1.45,h=1.25) {
    v.mesh(b=>{
        b.box(x,y,z,w,h,.1,'#b8aa8c');
        b.box(x,y,z+.06,w-.11,h-.12,.04,'#675f4b');
        b.box(x,y,z+.10,.045,h,.035,white);
        b.box(x,y-h*.52,z+.13,w+.18,.09,.38,white);
    },'Окно');
}

function disc(b,x,y,z,r,h,c) { b.add(tube,[x,y,z],[r*2,h,r*2],c); }
function hoop(b,x,y,z,r,c,rot=[Math.PI/2,0,0]) { b.add(ring,[x,y,z],[r,r,r],c,rot); }
function book(b,x,y,z,tint,open=false) {
    b.box(x,y,z,open ? .43 : .22,.043,.29,tint);
    b.box(x,y+.026,z,open ? .40 : .205,.018,.272,paper);
    if (open) {
        b.box(x,y+.037,z,.011,.004,.274,'#917f63');
        for(let i=0;i<6;i++) for(const side of [-1,1]) b.box(x+side*.107,y+.038,z-.09+i*.034,.123,.004,.005,'#938771');
    }
}

function effect(a, notes, seconds=.18, step=.19) {
    notes.forEach((hz,i)=>a.sound(hz,seconds,i*step));
}

function tell(a,text) { a.menu(text,[]); }
function choose(a,body,labels,correct,patch,success,retry='Попробуйте ещё раз, подсказка рядом.') {
    a.menu(body,labels.map((label,i)=>[label,()=>i===correct?a.change(patch,success):tell(a,retry)]));
}

function bob(actor,t,dt,speed=0) {actor?.update?.(dt??0,speed,false,{conversation:true,glance:Math.sin(t*.4)*.15});}
function now(a) {return a.c.calendarMinutes??a.day*1440+a.minutes;}
function tomorrow(a,minute) {return a.wait(minute,minute>=a.minutes?1:0);}

module.exports={pine,iron,white,paper,room,table,shelf,windowFrame,disc,hoop,book,effect,tell,choose,bob,now,tomorrow};
