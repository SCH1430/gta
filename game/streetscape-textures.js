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
    const cream='#ffedd5';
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
        const ellipse=(x,y,rx,ry,c,a=0)=>{
            ctx.beginPath();ctx.ellipse(x,y,rx,ry,a,0,Math.PI*2);ctx.fillStyle=c;ctx.fill();
        };
        // Each business gets a fascia, circular medallion, door and a separate
        // display behind the physical frame. No baked shadows over the mullions.
        rect(0,0,1024,480,base);
        rect(0,0,669,124,'#15192448');
        for(const y of [11,110])rect(12,y,643,3,accent);
        ctx.save();
        ctx.translate(332,0);
        ctx.scale(i===0?.91:1,1);
        ctx.font=(i===1?'bold 87px Georgia':'900 85px Arial');
        ctx.textAlign='center';
        for(const [dx,y,tint] of [[2,96,'#251e21'],[0,93,'#ffefcc']]){
            ctx.fillStyle=tint;
            ctx.fillText(name.split('').join(' '),dx,y,618);
        }
        ctx.restore();
        ellipse(745,63,55,55,accent);
        ellipse(745,63,51,51,base);
        if(i===0){
            ellipse(745,63,39,22,'#f2af59',-.39);
            for(let k=-1;k<=1;k++)ellipse(740+14*k,54-k*6,3.42,10,'#ffefc9',-.27);
        }else if(i===1){
            for(const side of [-1,1]){
                rect(745+17*side-15,42,30,43,'#fbe6b9');
                for(let y=49;y<80;y+=7)rect(745+side*17-11,y,22,2,base);
            }
        }else if(i===2){
            ellipse(770,67,13,11,'#f9e1b0');ellipse(770,67,9,7,base);
            rect(719,55,46,13,'#f9e1b0');ellipse(742,67,23,18,'#f9e1b0');
            rect(714,87,59,4,'#f9e1b0');
            for(const x of [732,742,752])ellipse(x,39,2,10,'#f9e1b0',.17);
        }else lettering(name[0],745,86,67,'#ffe5b0');

        // Painted display shelves and stock, with hanging lights in each bay.
        const glass=ctx.createLinearGradient(0,136,0,470);
        glass.addColorStop(0,'#637b84');glass.addColorStop(.33,'#384248');glass.addColorStop(1,'#684b3a');
        rect(0,128,675,350,glass);
        for(let j=0;j<3;j++){
            const mid=116+j*221;
            rect(mid-2,134,4,47,'#171e21');
            ellipse(mid,186,30,12,'#15242b');
            ellipse(mid,193,25,5,'#ffe495');
            const glow=ctx.createRadialGradient(mid,186,8,mid,201,138);
            glow.addColorStop(0,'#fff7bdcc');glow.addColorStop(1,'#ff995500');
            rect(mid-110,189,220,234,glow);
            for(let row=0;row<3;row++){
                const y=447-row*71;
                rect(mid-109,y,218,11,'#281f20');rect(mid-109,y,218,4,accent);
                for(let k=0;k<9;k++){
                    const x=mid-90+k*22,h=28+32*rnd();
                    const c=['#9f4b35','#e5c891','#cc5d4d','#729687','#d9ac52','#526f7e'][Math.floor(rnd()*6)];
                    if(i===0){
                        if(k%3)continue;
                        if(row===1&&j===2&&k===3)continue;
                        const loaf=row===0?31:row===1?22:28;
                        const angle=j===0?-.23:j===1?-.08:.22;
                        ellipse(x+26,y-19,loaf,15,'#bc6737',angle);
                        ellipse(x+26,y-25,loaf,15,'#eead54',angle);
                        for(let q=0;q<3;q++)ellipse(x+15+q*11,y-29+(q-1)*angle*11,2.95,8,'#f9d592',-.48);
                    }else if(i===3){
                        if(k%3)continue;
                        for(let q=0;q<7;q++){
                            const t=x+4+44*rnd();
                            ellipse(t,y-23,4,16,'#5f853e',rnd()-.5);
                            ellipse(t,y-27-21*rnd(),7,7,c);
                        }
                        rect(x+7,y-20,39,20,'#cd765c');
                    }else if(i===4){
                        if(k%3)continue;
                        for(const [r,color] of [[31,'#161c23'],[20,'#b7c0c6'],[15,'#66737c'],[7,'#3c4551']])
                            ellipse(x+21,y-31,r,r,color);
                    }else if(i===2&&j===1&&row<2){
                        if(k%3)continue;
                        rect(x+5,y-37,41,32,'#fff5d7');
                        ellipse(x+26,y-37,20,5,'#a67f5f');
                        rect(x-1,y-6,52,6,accent);
                    }else if(i===5){
                        if(k%3)continue;
                        rect(x-2,y-60,58,56,'#ffe4c7');
                        rect(x+2,y-56,50,42,c);
                        ellipse(x+27,y-42,10,10,'#ebcca0');
                        ellipse(x+27,y-21,13,7,'#434b58');
                    }else{
                        rect(x-9,y-h,17,h,c);rect(x-9,y-h+6,17,3,'#efdbba');
                        if(i===2)rect(x-9,y-h+12,17,16,'#f7dec5');
                    }
                }
            }
            if(j===1){
                rect(mid-95,201,190,39,'#192734df');
                ctx.font='bold 18px Arial';
                ctx.textAlign='center';
                ctx.fillStyle='#ffecb7';
                ctx.fillText(sub.replace(/ +/g,' '),mid,227,173);
            }
            ctx.beginPath();ctx.moveTo(mid-3,140);ctx.lineTo(mid+77,140);ctx.lineTo(mid-35,456);ctx.lineTo(mid-104,456);
            ctx.fillStyle='#d3eeff22';ctx.fill();
        }
        rect(680,131,129,342,'#28333c');
        rect(687,137,115,250,glass);
        rect(693,223,103,43,'#eee9cd');
        lettering(i===4?'24 ч':'8 – 21',744,253,23,'#273c42');
        rect(687,394,115,71,base);
        // Reuse three narrow strips of the atlas for weathered walls.
        rect(815,128,204,346,'#e2ded4');
        if(i===0){
            for(let y=128,j=0;y<474;y+=11,j++){
                rect(815,y,204,1,'#6550446a');
                for(let x=815+j%2*12;x<1020;x+=24){
                    rect(x,y,1,11,'#72564670');
                    if(rnd()<.18)rect(x+1,y+1,23,10,'#a058462c');
                }
            }
        }else{
            for(let k=0;k<23;k++){
                if(i===2)rect(814+k*9,128,3,346,'#455a7147');
                else rect(816,128+k*15,202,2,'#50352b6e');
            }
        }
        for(let j=0;j<460;j++)rect(817+rnd()*196,131+rnd()*337,rnd()*6,rnd()*2,'#29353422');
        // Odd tiles have a spare strip beside the shop door. Use these for
        // the matching apartment stair halls, notices and enamel plaques.
        if(i%2){
            const wall=(i-1)/2;
            ctx.translate(816,130);
            rect(0,0,204,61,['#814738','#174258','#336252'][wall]);
            rect(6,6,192,2,cream);rect(6,53,192,2,cream);
            lettering('ПОДЪЕЗД  1',102,39,26,cream);
            rect(0,67,204,151,'#353f4b');
            rect(6,72,192,140,'#94705a');
            for(let b=0;b<8;b++){
                const x=12+b%4*45+7*rnd(),y=75+(b>>2)*59+8*rnd();
                rect(x,y,38,58,['#f5efe0','#bfd8df','#ffce82'][b%3]);
                rect(x+4,y+6,30,4,'#bb5439');
                for(let k=0;k<6;k++)rect(x+4,y+15+6*k,19+rnd()*10,2,'#575c60');
            }
            const hall=ctx.createLinearGradient(0,222,0,338);
            hall.addColorStop(0,wall===0?'#feb868':'#92b1c1');
            hall.addColorStop(1,'#283340');
            rect(0,222,204,116,hall);
            for(let j=0;j<9;j++)rect(j*16,316-j*9,20,38,'#16293796');
            rect(5,228,80,6,'#ffe9b0');rect(0,252,204,3,'#243847');
            rect(148,222,6,116,'#263538');
        }
        ctx.restore();
    }
    for(let a=0;a<3;a++) {
        ctx.save();
        ctx.translate(a*656,1456);
        rect(0,0,656,560,['#e4c7b5','#edf1ec','#e9dccc'][a]);
        for(let j=0;j<56;j++){
            if(a===1)continue;
            rect(0,j*10,656,a===2?2:1,'#4334383e');
            if(a===0)for(let k=j%2*11;k<656;k+=22)rect(k,j*10,1,10,'#43343829');
        }
        if(a===1){
            for(let x=0;x<656;x+=109)rect(x,0,2,560,'#424d5470');
            for(let y=0;y<560;y+=112)rect(0,y,656,3,'#4349516f');
        }
        for(let j=0;j<3400;j++)rect(rnd()*652,rnd()*558,1+rnd()*4,1+rnd()*3,'#47332617');
        for(let j=0;j<5;j++)for(let k=0;k<6;k++){
            const flank=k===2||k===3;
            const w=flank?42:a===1?81:a===0?62:55,x=54-w/2+k*109+(flank?(k===2?-20:20):0),y=26+j*112;
            rect(x-6,y-5,w+13,80,'#533d3659');
            rect(x-3,y-3,w+6,70,a===2?'#f8eddb':'#d6d9d9');
            const glass=ctx.createLinearGradient(x,y,x+5,y+62);
            const lit=rnd()<.29;
            glass.addColorStop(0,lit?'#fff0b4':'#7793a3');
            glass.addColorStop(1,lit?'#e39758':'#233041');
            rect(x,y,w,63,glass);
            if(lit){
                // The opaque wall material uses the atlas alpha as a room-light
                // mask. Keep opaque frames, curtains and plants out of the mask.
                ctx.globalCompositeOperation='destination-out';
                rect(x,y,w,63,'rgba(0,0,0,.5)');
                ctx.globalCompositeOperation='source-over';
            }
            if(rnd()<.47){
                const drop=8+rnd()*34;
                rect(x,y,w,drop,'#ddd5b8a6');
                for(let v=3;v<drop;v+=4)rect(x,y+v,w,1,'#685c47b1');
            }else{
                const cloth=['#bf7759','#b7bbb3','#e0c3a0','#819b8e'][Math.floor(rnd()*4)];
                for(const edge of [0,1]){
                    const span=Math.floor(6+rnd()*w*.26),left=edge?x+w-span:x;
                    rect(left,y,span,62,cloth);
                    for(let u=1;u<span;u+=4)rect(left+u,y,1.5,62,'#52394555');
                }
            }
            if(a===2||a===0&&j===4){
                rect(x-6,y-10,w+12,6,a===2?'#775840':'#c49a78');
                for(const edge of [x-6,x+w+2])rect(edge,y-5,4,72,'#efe4cd');
            }
            if(rnd()<.29){
                rect(x+w-21,y+53,13,10,'#9e6855');
                ellipsePlant(ctx,x+w-15,y+49);
            }
            rect(x+w*.38,y,3,63,'#d5cdba');rect(x,y+17,w,3,'#d5cdba');
            rect(x-7,y+66,w+14,4,'#fff1d6');rect(x-4,y+70,w+14,5,'#2329376d');
            if(rnd()<.43)rect(x-3,y+75,4,rnd()*16,'#4c453e29');
        }
        ctx.restore();
    }
    rect(1984,1984,64,64,'white');
    return texture(ctx);
}
function ellipsePlant(ctx,x,y){
    ctx.fillStyle='#364b3e';
    for(const a of [-.7,.7,0]){
        ctx.beginPath();ctx.ellipse(x,y,2.7,7,a,0,Math.PI*2);ctx.fill();
    }
}
exports.shopAtlas=shopAtlas;
