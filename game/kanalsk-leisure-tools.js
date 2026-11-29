'use strict';

const wood = '#996e4a', steel = '#59656a', cream = '#e8dfc4', snow = '#d9e5e8';
const red = '#bc594d', green = '#568776', blue = '#526f94', yellow = '#d3ad58';
const clamp = (x, min=0, max=1) => Math.max(min,Math.min(max,x));
const since = (a,key='at') => Number.isFinite(a.s[key]) ? Math.max(0,a.elapsed-a.s[key]) : Infinity;
const entry = (id,title,note,points,interact,build) => ({id,title,note,points,interact,build});
const option = (label,run) => [label,run];

function part(v,name,draw,x=0,y=0,z=0) {
    const m=v.mesh(draw,name);
    m.position.set(x,y,z);
    return m;
}
function plaque(v,text,x=0,z=-1.45,width=1.5) {
    part(v,'Столб с табличкой',b=>b.box(x,.72,z,.075,1.44,.07,wood));
    return v.sign(text,x,1.33,z+.045,width,.31);
}
function bench(v,w=1.7,x=0,z=-1.15,height=.88) {
    return part(v,'Рабочий стол',b=>{
        b.box(x,height,z,w,.08,.76,wood);
        for(const dx of [-1,1]) for(const dz of [-1,1])
            b.box(x+dx*(w/2-.09),height/2,z+dz*.27,.06,height,.06,steel);
    });
}
function flag(v,x,z,color,letter) {
    part(v,'Вешка',b=>{
        b.rod([x,0,z],[x,1.3,z],.025,wood);
        b.tri([x,1.3,z],[x+.36,1.2,z],[x,1.04,z],color);
    });
    if(letter)v.sign(letter,x,.8,z+.035,.25,.21);
}
function seat(b,x,y,z,color=wood) {
    b.box(x,y,z,.45,.08,.45,color);
    b.box(x,y+.22,z-.19,.45,.43,.06,color);
}
function boat(b,x,y,z,k=1) {
    b.ball(x,y+.11*k,z, .58*k,.29*k,1.30*k,blue);
    b.box(x,y+.28*k,z+.1*k,.46*k,.15*k,.83*k,cream);
    b.box(x,y+.47*k,z,.34*k,.28*k,.38*k,red);
    b.box(x,y+.5*k,z+.2*k,.26*k,.09*k,.025*k,'#384b50');
    b.rod([x,y+.4*k,z-.33*k],[x,y+.67*k,z-.33*k],.052*k,steel);
}
function figure(b,x,y,z,k,color,arm=0) {
    b.rod([x,y+.17*k,z],[x,y+.38*k,z],.071*k,color);
    b.ball(x,y+.48*k,z,.15*k,.17*k,.15*k,cream);
    for(const sign of [-1,1]){
        b.rod([x+sign*.04*k,y+.17*k,z],[x+sign*.07*k,y,z+.02*k],.035*k,steel);
        b.rod([x+sign*.05*k,y+.34*k,z],[x+sign*.14*k,y+(.19+(sign>0?arm:0))*k,z],.028*k,color);
    }
}
function result(a,patch,text,notes=[]) {
    notes.forEach((hz,i)=>a.sound(hz,.17,i*.16));
    a.change(patch,text);
}
function go(a,next,patch,text) {
    a.change(patch,text);
    a.pin(next);
}
function choices(a,body,labels,select) {
    return a.menu(body,labels.map((label,i)=>[label,()=>select(i)]));
}
module.exports={wood,steel,cream,snow,red,green,blue,yellow,clamp,since,entry,option,part,plaque,bench,flag,seat,boat,figure,result,go,choices};
