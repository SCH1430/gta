"use strict";
const T=require('../engine/three.module.min.js');
const {random}=require('./world-textures.js');
const stores=[
    ['ПЕКАРНЯ','ХЛЕБ    •    БУЛОЧКИ','#a4432b','#f3b963'],
    ['КНИГИ','БУКИНИСТ    •    ПРЕССА','#276259','#8fc1b2'],
    ['КОФЕ','ЗЁРНА    •    ДЕСЕРТЫ','#843548','#f5b191'],
    ['ЦВЕТЫ','ЗЕЛЁНАЯ    ЛАВКА','#506739','#d4df8a'],
    ['ШИНЫ','СЕРВИС    24    ЧАСА','#344451','#ed9c41'],
    ['ФОТО','ПЕЧАТЬ    •    ПЛЁНКА','#315e83','#94cfe1']
];
exports.stores=stores;
function canvas(w,h){
    const sheet=document.createElement('canvas');
    sheet.width=w;sheet.height=h;
    return sheet.getContext('2d');
}
function texture(ctx) {
    const map=new T.CanvasTexture(ctx.canvas);
    map.colorSpace=T.SRGBColorSpace;
    map.anisotropy=4;
    return map;
}
function shopAtlas() {
    const ctx=canvas(2048,2048),rnd=random(10308);
    function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h);}
    function lettering(text,x,y,px,color,weight=700){
        ctx.textAlign='center';
        ctx.font=weight+' '+px+'px Arial';
        ctx.fillStyle=color;ctx.fillText(text,x,y);
    }
    rect(0,0,2048,2048,'#efefef');
    for(const [i,[name,sub,base,accent]] of stores.entries()){
        ctx.save();
        ctx.translate((i%2)*1024,Math.floor(i/2)*480);
        rect(0,0,1024,480,base);
        for(let x=0;x<1024;x+=9)rect(x,0,2,480,'#140f1238');
        rect(0,0,1024,104,'#15242b4a');
        rect(20,10,984,3,accent);
        lettering(name.split('').join(' '),351,81,73,'#201827');
        lettering(name.split('').join(' '),350,77,73,'#fff0cc');
        lettering(sub,798,62,25,accent);
        for(const [index,x] of [36,252,468,818].entries()){
            const w=index===3?172:211,door=index===3;
            rect(x-6,135,w+10,door?345:286,'#f7deae');
            rect(x,141,w,door?339:274,'#233338');
            const glass=ctx.createLinearGradient(x,150,x+70,390);
            glass.addColorStop(0,'#84959c');glass.addColorStop(.36,'#284250');glass.addColorStop(1,'#815749');
            rect(x+7,149,w-14,244,glass);
            rect(x+16,156,w-32,4,'#ffdf97');
            if(door){
                rect(x+12,400,w-24,68,base);rect(x+14,266,6,85,'#e2bb87');
                rect(x+31,208,110,43,'#eee9cd');
                lettering('8 – 21',x+86,239,26,'#2c353c');
                continue;
            }
            for(let row=0;row<3;row++){
                const y=386-row*59;
                rect(x+7,y,w-14,9,'#362b27');rect(x+7,y,w-14,3,'#efd09d');
                for(let a=0;a<8;a++){
                    const xx=x+18+a*23,h=18+24*rnd();
                    const c=['#c7834f','#e5c891','#cc5d4d','#759486','#d9ac52'][Math.floor(rnd()*5)];
                    if(i===0||i===3){
                        ctx.fillStyle=i===0?'#e69e50':c;
                        ctx.beginPath();ctx.ellipse(xx+3,y-h*.52,i===0?11:13,h*.47,-.25,0,Math.PI*2);ctx.fill();
                        rect(xx-5,y-h*.6,5,3,'#f6c882');
                        if(i===3)rect(xx-7,y-11,17,10,'#99503e');
                    }else if(i===4){
                        ctx.strokeStyle='#181f26';ctx.lineWidth=8;
                        ctx.beginPath();ctx.arc(xx+5,y-16,10,0,Math.PI*2);ctx.stroke();
                    }else{
                        rect(xx-6,y-h,14,h,c);rect(xx-6,y-h+6,14,3,'#efdbba');
                    }
                }
            }
            const glow=ctx.createRadialGradient(x+106,163,3,x+106,201,138);
            glow.addColorStop(0,'#fff7bdcc');glow.addColorStop(1,'#ff995500');
            rect(x+7,152,w-14,237,glow);
            ctx.beginPath();ctx.moveTo(x+102,149);ctx.lineTo(x+188,149);ctx.lineTo(x+77,386);ctx.lineTo(x+10,386);
            ctx.fillStyle='#d3eeff24';ctx.fill();
            rect(x+8,195,w-16,6,'#192734');
        }
        rect(701,156,94,158,'#ede6ce');
        rect(709,166,78,138,base);
        lettering('№',748,227,34,'#fcedcf');
        lettering(String(i*8+17),748,266,37,accent);
        rect(701,339,94,9,accent);
        ctx.restore();
    }
    for(let a=0;a<3;a++) {
        ctx.save();
        ctx.translate(a*656,1456);
        rect(0,0,656,560,['#ce9675','#adc1bd','#dec496'][a]);
        for(let j=0;j<56;j++){
            rect(0,j*10,656,1,'#43343830');
            for(let k=j%2*11;k<656;k+=22)rect(k,j*10,1,10,'#43343821');
        }
        for(let j=0;j<5;j++)for(let k=0;k<6;k++){
            const x=26+k*109,y=26+j*112,w=62;
            rect(x-6,y-5,w+13,80,'#533d3659');
            rect(x-3,y-3,w+6,70,'#ebe5d8');
            const glass=ctx.createLinearGradient(x,y,x+5,y+62);
            const lit=rnd()<.29;
            glass.addColorStop(0,lit?'#fff0b4':'#7793a3');
            glass.addColorStop(1,lit?'#e39758':'#233041');
            rect(x,y,w,63,glass);
            rect(x+20,y,3,63,'#d5cdba');rect(x,y+17,w,3,'#d5cdba');
            if(rnd()<.68)rect(x+3,y+5,w-6,4+rnd()*39,'#efe2d946');
            rect(x-7,y+66,w+14,4,'#fff1d6');rect(x-4,y+70,w+14,5,'#2329376d');
        }
        ctx.restore();
    }
    rect(1984,1984,64,64,'white');
    return texture(ctx);
}
exports.shopAtlas=shopAtlas;

// Overlapping boughs, secondary twigs and clumps of snow. Keep the alpha
// edge crisp on both near branches and distant trees with mipmaps.
function spruceMap(snow) {
    const ctx=canvas(512,1024),rnd=random(7331);
    const stroke=(x,y,u,v,c,r)=>{
        ctx.strokeStyle=c;ctx.lineWidth=r;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke();
    };
    ctx.lineCap='round';
    for(let i=0;i<118;i++){
        const t=i/118,y=861-836*t,side=i%2?1:-1;
        const length=(.56+.51*rnd())*(222-206*t),sag=length*(.18+.4*rnd());
        const shade=['#153232','#213e39','#2c5146','#355e4d'][i%4];
        stroke(256,y,256+side*length,y+sag,shade,7);
        for(let j=0;j<39;j++){
            const s=j/39,x=256+side*s*length,v=y+sag*Math.pow(s,.84);
            const b=(1.06-s*.72)*(19+38*rnd())*(1-.61*t);
            const dx=side*b*(.14+rnd()),dy=b*(.12+rnd());
            stroke(x,v,x+dx,v+dy,shade,5+rnd()*5);
            for(let k=0;k<5;k++){
                const u=rnd();
                stroke(x+dx*u,v+dy*u,x+dx*u+side*(2+11*rnd()),v+dy*u+13*rnd(),shade,2);
            }
            if(j%8<5)stroke(x,v-2,x+side*b*.4,v-4-rnd()*5,snow?(i%3?'#c8d6d8':'#a5b9c4'):'#557557',3+rnd()*6);
        }
    }
    return texture(ctx);
}
exports.spruceMap=spruceMap;
