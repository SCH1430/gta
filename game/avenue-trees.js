'use strict';

const T = require('../engine/three.module.min.js');
const {random,texture} = require('./world-textures.js');
const {regionIdAt} = require('./region-layout.js');

// Keep the trunk centred on the original collision volume. Species are chosen
// by address, independent of the order in which the renderer visits the cells.
const species = ['Ель','Берёза','Тополь','Липа'];
const mixes = {
    northpark:'01001', mill:'00013', water:'11123', dam:'10102',
    dock:'22331', quarry:'21120', cargo:'22021', radio:'33010'
};
function treeIndex({x,z}) {
    const row = x < -200 && x > -310 && z > 16 && z < 46
        ? '13011' : mixes[regionIdAt(x,z)] || '31102';
    const cell = Math.imul(Math.round(x*53),73856093) ^ Math.imul(Math.round(z*53),19349663);
    return Number(row[(cell>>>0)%row.length]);
}

// One atlas for the entire avenue. Each quadrant holds a spray of branches and
// a separate strip of bark. The wood follows the same paths in every season.
const leaves = {
    spring:['#609947','#73923f','#9bba4f','#b4cd69','#d5d978'],
    summer:['#2d533c','#39603b','#4e793f','#678c43','#97a759'],
    autumn:['#a54d29','#c4652e','#d88a2b','#ecae3a','#f6c965']
};
function paintAtlas(ctx,season) {
    ctx.clearRect(0,0,1024,1024);
    const winter = season==='winter';
    species.forEach((_,kind)=>{
        const rnd=random(8967+kind*77),detail=random(388+kind*91);
        const birch=kind===1;
        ctx.save();
        ctx.translate(kind%2*512,kind>1?512:0);
        ctx.fillStyle=birch?'#e7ded0':['#795845','','#787167','#625546'][kind];
        ctx.fillRect(0,0,84,512);
        for(let i=0;i<390;i++){
            ctx.fillStyle=birch?(i%4?'#3738349c':'#fff9dca6'):(i%3?'#31242057':'#ead3a22e');
            ctx.fillRect(rnd()*66,rnd()*512,birch?2+rnd()*16:1+rnd()*3,birch?1+rnd()*2:2+rnd()*35);
        }
        ctx.beginPath();ctx.rect(104,6,400,500);ctx.clip();
        ctx.lineCap='round';
        function line(x,y,u,v,width,color) {
            ctx.strokeStyle=color;ctx.lineWidth=width;
            ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke();
        }
        function leafCluster(x,y) {
            const palette=leaves[season];
            const count=season==='spring'?22:season==='autumn'?32:42;
            for(let k=0;k<count;k++){
                const a=detail()*6.28,r=detail()*45,dx=Math.cos(a)*r,dy=Math.sin(a)*r;
                const tone=Math.max(0,Math.min(4,Math.floor(4*detail()+.7-dy/19)));
                ctx.fillStyle=palette[tone];
                ctx.beginPath();
                ctx.ellipse(x+dx,y+dy,4+detail()*5,7+detail()*7,detail()*3,0,6.29);
                ctx.fill();
            }
        }
        if(kind===0){
            // Spruce fans radiate out from the tree axis in uneven whorls.
            for(let j=0;j<76;j++){
                const t=j/76,side=j%2?1:-1,y=501-467*t;
                const len=(.55+rnd()*.45)*(167-140*t);
                const tone=['#203e38','#295243','#41634b','#497557'][j%4];
                line(304,y,304+side*len,y-len*.52,6,tone);
                for(let k=0;k<24;k++){
                    const f=k/24,x=304+side*len*f,v=y-len*f*.52;
                    const needle=(15+rnd()*37)*(1-.56*t);
                    line(x,v,x+side*needle*.79,v-needle,4+rnd()*7,tone);
                    if(k%6<4)line(x,v,x+side*needle*.36,v-needle*.79,3+rnd()*6,
                        winter?(j%3?'#d3dfe4':'#94acb9'):'#577952');
                }
            }
            line(304,504,304,50,6,'#344537');
        }else{
            const tips=[];
            function twig(x,y,len,angle,depth) {
                const a=angle+(rnd()-.5)*.37;
                const u=x+Math.sin(a)*len,v=y-Math.cos(a)*len;
                const width=[1.5,2.8,5,9,17][depth];
                line(x,y,u,v,width,birch&&depth>=3?'#a09788':'#51433c');
                if(winter&&depth>0)line(x,y-2,u,v-2,width*.49,'#cbd6da');
                if(!depth){
                    tips.push([u,v]);
                    if(birch)line(u,v,u+Math.sin(a)*20,v+18+rnd()*55,1.6,'#695345');
                    return;
                }
                twig(u,v,len*.77,a*.71+(rnd()-.5)*.56,depth-1);
                for(const side of [-1,1]){
                    const f=.46+rnd()*.5;
                    twig(x+(u-x)*f,y+(v-y)*f,len*(.51+rnd()*.22),a*.56+side*(.42+rnd()*.58),depth-1);
                }
            }
            twig(304,505,128,0,4);
            if(!winter)for(const [x,y] of tips)leafCluster(x,y);
        }
        ctx.restore();
    });
}

function treeGeometry(kind) {
    const rnd=random(500+kind),pos=[],uv=[],indices=[],colors=[];
    const u=kind%2*512,v=kind>1?512:0;
    function vertex(x,y,z,s,t,light) {
        pos.push(x,y,z);uv.push((u+s)/1024,1-(v+t)/1024);
        colors.push(light,light,light);
    }
    const h=[7.96,7.52,8.66,6.97][kind],radius=[.149,.128,.157,.174][kind];
    const axis=t=>[.122*t*Math.sin(5*t+kind),t*h,.16*t*Math.cos(4*t+kind)];
    const rings=[[0,1.28],[.063,1],[.38,.76],[.64,.46],[.94,.047]];
    for(const [k,[t,r]] of rings.entries()){
        const [x,y,z]=axis(t);
        for(let i=0;i<=8;i++){
            const a=i*Math.PI/4,n=pos.length/3;
            vertex(x+Math.cos(a)*r*radius,y,z+Math.sin(a)*r*radius,6+71*i/8,503-496*t,.59+.41*Math.min(1,t*5));
            if(i&&k)indices.push(n-10,n-1,n,n-10,n,n-9);
        }
    }
    function fan(t,a,length,rise,width,tilt) {
        const c=Math.cos(a),s=Math.sin(a),[x,y,z]=axis(t),n=pos.length/3;
        const depth=length*.23,light=.63+.32*t+.16*rnd();
        for(const k of [0,1])for(const sign of [-1,1]){
            const w=sign*width*.5;
            const d=k*length+Math.sin(tilt)*w;
            vertex(x+c*d-s*w,y+rise*k+Math.cos(tilt)*w*depth,z+s*d+c*w,
                sign<0?122:486,k?28:499,light*(k?1:.67));
        }
        indices.push(n,n+1,n+3,n,n+3,n+2);
    }
    if(kind===0){
        for(let i=0;i<54;i++){
            const t=.22+.76*i/54,l=(1-t)*2.36*(.81+rnd()*.37)+.20;
            fan(t,i*2.4,l,-l*(.17+rnd()*.22),l*1.31+.32,rnd()-.5);
        }
        for(let i=0;i<4;i++)fan(.19,i*1.59,.07,6.51,1.04,.05);
    }else{
        for(let i=0;i<14;i++){
            const t=.28+i*.39/14;
            const size=(1-.74*(t-.28))*(.84+.26*rnd());
            const length=[0,2.23,1.07,2.81][kind]*size;
            const rise=h*(1-t)*(.35+.66*rnd());
            fan(t,i*2.4+.27*rnd(),length,rise,[0,3.06,1.85,3.48][kind]*size,rnd()-.5);
        }
        for(let i=0;i<3;i++)fan(.61,i*2.09,.48,h*.47,kind===2?1.7:2.75,.2);
    }
    const g=new T.BufferGeometry();
    g.name=species[kind];
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    g.setIndex(indices);g.computeVertexNormals();
    return g;
}
function streetTrees() {
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=1024;
    const map=texture(canvas);
    const material=new T.MeshLambertMaterial({map,vertexColors:true,alphaTest:.39,side:T.DoubleSide,alphaToCoverage:true});
    let current;
    return {
        types:species.map((_,i)=>({geometry:treeGeometry(i),material})),
        index:treeIndex,
        season(id) {
            const next=Object.hasOwn(leaves,id)?id:'winter';
            if(next===current)return;
            paintAtlas(canvas.getContext('2d'),next);
            map.needsUpdate=true;
            current=next;
        }
    };
}
module.exports={streetTrees,treeGeometry,treeIndex};
