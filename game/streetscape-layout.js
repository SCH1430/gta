"use strict";
const region = require('./region-layout.js');
const {shopHeight}=require('./streetscape-design.js');
const {regionalWalks} = require('./region-traffic.js');
const {expansionRoads} = require('./world-expansion-layout.js');

// Outdoor story stages use the world height solver themselves. Keep their
// construction setbacks here to avoid loading the story actors during layout.
const stages=[
    [498,-37],[201,675],[-85,-665],[-361,-41],[-388,-54],[91,310],[-724,-212],
    [-705,-194],[341,540],[-41,-662],[399,-64],[487,-53],[321,-65],[-738,-216],
    [156,676],[165,688],[181,688],[194,688],[-67,-640],[-29,-665],[-5,-666],
    [-112,-650],[422,-51],[157,694],[-209,174],[342,-181],[14,-665],[-274,237],
    [179,296],[197,296],[260,-242],[302,-242],[389,-63],[407,-49],[220,-197],
    [150,-310],[340,237],[321,-109],[-91,-633],[33,-294],[275,49],[175,543],
    [186,546],[-349,-38],[-337,-38],[5,-631],[22,-665],[-433,-53],[-44,-632],
    [-61,-632],[-56,-604],[-23,-622],[-96,-632],[-110,-632],[-110,-645],[-94,-645],
    [-31,-611],[268,73],[4,-624],[17,-628],[12,-641],[-78,-625],[-75,-630],
    [-80,-637],[-85,-631],[-34,-641],[96,310],[156,679],[24,-671],[26,-634],
    [-184,412],[168,678],[396,-54],[-237,18],[-16,-668],[-196,381],
];
function strip(r) {
    return {x:(r.x1+r.x2)/2,z:(r.z1+r.z2)/2,
        w:Math.abs(r.x1-r.x2)+r.width,d:Math.abs(r.z1-r.z2)+r.width};
}
const inside = (a,b,gap) => Math.abs(a.x-b.x)<(a.w+b.w)*.5+gap && Math.abs(a.z-b.z)<(a.d+b.d)*.5+gap;

// A street frontage faces local +Z. Reserve the same footprint for drawing,
// pedestrian motion, camera sweeps, parked cars and the traffic solver.
function planStreets(obstacles) {
    const {minX,maxX,minZ,maxZ}=region.regionLimits;
    const blocked=[...region.regionRoads.map(strip),...expansionRoads.map(strip),
        ...region.regionPaths.map(strip),...region.regionAprons,
        ...stages.map(([x,z])=>({x,z,w:5,d:5})),
        ...regionalWalks.flat().map(p=>({...p,w:6,d:6})),
        ...region.regionSites.map(p=>({...p.stop,w:51,d:30})),
        {x:0,z:3,w:383,d:312},{x:0,z:73.5,w:2160,d:40},
        {x:-234,z:19.5,w:11,d:10},{x:451.7,z:43.8,w:9,d:9}];
    const lots=[],occupied=new Map();
    function cells(box,margin,fn) {
        for(let i=Math.floor((box.x-box.w/2-margin)/32);i<=Math.floor((box.x+box.w/2+margin)/32);i++)
            for(let j=Math.floor((box.z-box.d/2-margin)/32);j<=Math.floor((box.z+box.d/2+margin)/32);j++)
                if(fn(i*256+j))return true;
        return false;
    }
    function reserve(box){
        cells(box,0,k=>{
            if(!occupied.has(k))occupied.set(k,[]);
            occupied.get(k).push(box);
        });
    }
    for(const o of [...blocked,...obstacles])reserve(o);
    function place(kind,x,z,yaw,style,scale=1) {
        const [w,d,h]=kind==='block'?[19,11,style%2?16.1:12.9]:
            kind==='shop'?[7.8,4.6,shopHeight({kind,x,z,style})]:kind==='bench'?[2.4,.75,1.02]:
            kind==='planter'?[2.2,1.28,.86]:[.36*scale,.36*scale,7.8*scale];
        const horizontal=Math.abs(Math.sin(yaw))<.5;
        const o={streetscape:true,kind,x,z,yaw,style,scale,w:horizontal?w:d,d:horizontal?d:w,h};
        const gap=kind==='pine'?2.38*scale:kind==='block'?4:1.9;
        if(x-o.w/2<minX+4||x+o.w/2>maxX-4||z-o.d/2<minZ+4||z+o.d/2>maxZ-4)return false;
        if(cells(o,gap,k=>occupied.get(k)?.some(p=>inside(o,p,gap))))return false;
        reserve(o);
        lots.push(o);
        return true;
    }
    // Promenade opposite the school. The entrance and the path to the ice stay open.
    for(const [x,style] of [[-249,1],[-238,0],[-218,2],[-285,4],[-295,5],[-203,3]])
        place('shop',x,43,Math.PI,style);
    for(const [x,z] of [[-244,39.1],[-232,40],[-224.5,39.4],[-257,42],[-262,41],[-279,41],[-302,41],
        [-246,20],[-225,21],[-255,19],[-267,19],[-282,21],[-298,20]])
        place('pine',x,z,0,1,.94+(Math.abs(x)%5)*.074);
    for(const [x,z] of [[-229,40],[-260,19],[-241,20.3],[-213,39]])
        place('bench',x,z,z>30?Math.PI:0,1);
    for(const x of [-240.5,-227.5])place('planter',x,21.85,0,0);
    let state=771104;
    const random=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296);
    for(const r of region.regionRoads) {
        const flat=r.z1===r.z2, length=Math.abs(r.x2-r.x1)+Math.abs(r.z2-r.z1);
        for(const side of [-1,1]) {
            const yaw=flat?(side>0?Math.PI:0):-side*Math.PI/2;
            const lot=(kind,t,offset,style,scale)=>{
                const cross=side*(r.width/2+offset);
                return place(kind,r.x1+(flat?t:cross),r.z1+(flat?cross:t),yaw,style,scale);
            };
            const main=r.width>=9.5;
            for(let t=18+random()*25;t<length-14;t+=42+random()*54){
                const style=Math.floor(random()*6);
                if(random()<(main?.73:.28))lot('block',t,16+random()*13,style);
                if(random()<(main?.66:.37)){
                    if(lot('shop',t-6,6.6+random()*2,style)){
                        lot('bench',t+1,4.5,style);
                        lot('planter',t-13,4.6,style);
                    }
                }
            }
            // Tree groups and clearings alternate, so junctions remain readable.
            for(let t=11+random()*16;t<length-8;t+=25+random()*31){
                const count=2+Math.floor(random()*3);
                for(let i=0;i<count;i++)lot('pine',t+i*5.4,3.9+random()*7.1,i%3,.66+random()*.80);
                if(random()<.64)lot('pine',t,18+random()*10,0,1.52);
                if(random()<.28)lot('bench',t-5,3.7,1);
            }
        }
    }
    return lots;
}
exports.planStreets=planStreets;
