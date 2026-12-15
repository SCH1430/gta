'use strict';

// Front profiles run from the grille centre to the return at the wheel arch.
// Widths are fractions of the half-track, all other dimensions are metres.
const graphite = '#202b32', bright = '#bac6bf', out = [0, 0, -1];
const profiles = {
    hatch:    {width:.42, depth:.17, taper:.96, blades:3, trim:'#b9bab1', lamp:[.652,.114,.142,.067,.00]},
    sedan:    {width:.43, depth:.21, taper:.75, blades:5, trim:'#9faeb0', lamp:[.651,.109,.177,.052,.020]},
    patrol:   {width:.42, depth:.21, taper:.78, blades:3, trim:'#6b7981', lamp:[.648,.111,.171,.063,.011]},
    van:      {width:.53, depth:.24, taper:.86, blades:0, trim:'#91ddd6', lamp:[.696,.133,.133,.092,.012]},
    suv:      {width:.51, depth:.22, taper:1, blades:7, trim:'#bfb496', vertical:true},
    pickup:   {width:.50, depth:.19, taper:.89, blades:2, trim:'#b5bdb9'},
    coupe:    {width:.38, depth:.123, taper:1.18, blades:2, trim:'#50616b'},
    taxi:     {width:.49, depth:.23, taper:.83, blades:11, trim:'#e5d8ba', vertical:true, lamp:[.682,.131,.119,.111,0]},
    wagon:    {width:.46, depth:.18, taper:.98, blades:4, trim:'#8c978c', lamp:[.666,.117,.157,.069,.012]},
    towtruck: {width:.49, depth:.21, taper:.95, blades:3, trim:'#afb9b6', lamp:[.68,.145,.158,.074,0]},
    utility:  {width:.49, depth:.225, taper:.93, blades:9, trim:'#838b7c', vertical:true, lamp:[.68,.167,.150,.084,0]}
};

// Roll each wing into the front valance. The top lip extends over the
// housing, the indicator follows the bend, and the return dies into paint.
function foldedWing(kind,s,side,top,{paint,farPaint,trim,low,signal}) {
    const corner=kind==='coupe'?.25:.18;
    const rail=[[.32,-.023,0],[.75,-.022,0],[.831,-.020,.002],[.883,-.004,.004],
        [.916,.022,.009],[.94,.073,.016],[.949,corner,.029]];
    const y=kind==='utility'||kind==='towtruck'?.94:kind==='coupe'?.609:top-.221;
    for(let i=1;i<rail.length;i++) {
        const section=([x,z,dh])=>{
            const gap=signal ? .004 : 0;
            const p=(dy,d,dx=0)=>[side*s.w*(x+dx+gap),dy,s.front+z+d-gap];
            const height=top+dh;
            return [p(.51,.025,-.015),p(y-.011,-.004),p(y+.014,-.002),
                p(height-.075,-.002),p(height-.033,-.001),p(height-.005,.012,-.018),
                p(height+.003,.081,-.073)];
        };
        const a=section(rail[i-1]),b=section(rail[i]);
        const n=[side*(i/6),0,-(1-i/7)];
        const amber=i>2&&i<6;
        if(signal) {
            if(amber) signal.quad(a[2],b[2],b[3],a[3],'#ffc266',n);
            continue;
        }
        if(amber) {
            farPaint.quad(a[0],b[0],b[2],a[2],'#ecf0f1',n);
            farPaint.quad(a[3],b[3],b[6],a[6],'#fbfbf8',n);
        } else farPaint.quad(a[0],b[0],b[5],a[5],'#ecf0f1',n);
        for(let j=1;j<a.length;j++) {
            const stripe=j===3&&amber;
            const ink=stripe?'#d88b3a':j>4?'#fbfbf8':j===2?'#d1d9d8':'#ecf0f1';
            (stripe?trim:paint).quad(a[j-1],b[j-1],b[j],a[j],ink,j>4?[n[0],1,n[2]]:n);
            if(stripe) low.quad(a[j-1],b[j-1],b[j],a[j],ink,n);
        }
    }
}

function frontIndicator(kind,s,side,top,lens) {
    if(profiles[kind].lamp||kind==='coupe')
        foldedWing(kind,s,side,top,{signal:lens});
    else lens.box(side*s.w*.837,.768,s.front-.083,.125,.075,.014,'#ffc266');
}
function fascia(kind, s, series, top, {paint,farPaint,trim,low,lamps}) {
    const late = kind === 'hatch' && series;
    const p = profiles[kind], half = s.w * (late ? .47 : p.width);
    const edge = top - .015, z = s.front - (kind === 'pickup' || kind === 'suv' ? .066 : .032);
    const at = (u,v,d) => [u * half * (1 + (p.taper-1)*v), edge - v*p.depth, z - d];
    const field = (b,l,r,a,c,d,tint) => b.quad(at(l,a,d),at(r,a,d),at(r,c,d),at(l,c,d),tint,out);
    for (const b of [trim,low]) {
        field(b,-1,1,0,1,0,graphite);
        field(b,-1,1,0,.09,.004,p.trim);
    }
    field(trim,-1,1,.944,1,.004,p.trim);
    for (const sign of [-1,1]) {
        field(trim,sign*.97,sign,.087,.95,.004,p.trim);
        const a=at(sign,0,0), b=at(sign,1,0);
        trim.quad(a,b,[b[0],b[1],s.front+.04],[a[0],a[1],s.front+.04],graphite,[sign,0,0]);
    }
    // Large slots on the all-terrain grille, fine vertical chromework on the taxi.
    const count = late ? 5 : p.blades;
    for(let i=0;i<count;i++) {
        const t=(i+.5)/count;
        if(p.vertical) {
            const u=(t-.5)*1.93, dx=kind==='taxi'?.018:.068;
            field(trim,u-dx,u+dx,.125,.88,.006,p.trim);
            field(trim,u,u+dx,.125,.88,.007,'#697776');
        } else {
            const v=.12+t*.78;
            field(trim,-.95,.95,v-.036,v+.03,.005,late?'#5b6568':p.trim);
            field(trim,-.95,.95,v+.03,v+.062,.004,'#424f54');
        }
    }
    if(kind==='van') {
        // Closed battery fairing, with two separated light pipes.
        field(trim,-.96,.96,.12,.92,.007,'#364d55');
        for(const side of [-1,1]) {
            field(trim,.18*side,.963*side,.39,.47,.011,p.trim);
            field(trim,.36*side,.945*side,.60,.635,.011,'#658991');
        }
    }
    const cy=edge-p.depth*.5;
    for(const b of [trim,low]) {
        b.box(0,cy,z-.013,.125,.082,.013,graphite);
        for(const sign of [-1,1])
            b.rod([0,cy-.029,z-.023],[sign*.046,cy+.028,z-.023],.0095,bright,true);
    }
    if(p.lamp||kind==='coupe') for(const sign of [-1,1])
        foldedWing(kind,s,sign,top,{paint,farPaint,trim,low});
    if (!p.lamp) return;
    const round=kind==='taxi'||(kind==='hatch'&&!series);
    const [x,drop,radius,height,rise]=p.lamp;
    const rx=round?(kind==='taxi'?.102:.084):radius;
    const ry=round?rx:height;
    const nz=s.front-.028;
    for(const sign of [-1,1]) {
        const lens=lamps[sign<0?0:1], X=sign*s.w*x, Y=top-drop;
        const point=(u,v,d)=>[X+sign*rx*u,Y+ry*v+rise*u,nz-d];
        const contour=round?Array.from({length:20},(_,i)=>[Math.cos(i*Math.PI/10),Math.sin(i*Math.PI/10)])
            :[[-1,-.59],[-.84,-1],[.74,-1],[.98,-.62],[1,.74],[.91,1],[-.77,1],[-1,.48]];
        const p2=(i,scale,d)=>point(contour[i][0]*scale,contour[i][1]*scale,d);
        for(let i=0;i<contour.length;i++) {
            const j=(i+1)%contour.length;
            trim.quad(p2(i,1.22,-.018),p2(j,1.22,-.018),p2(j,1.16,.002),p2(i,1.16,.002),
                i<contour.length/2?'#364248':'#626f72',[sign*contour[i][0],contour[i][1],-.12]);
            trim.quad(p2(i,1.16,.002),p2(j,1.16,.002),p2(j,1,.012),p2(i,1,.012),round?bright:graphite,out);
            trim.tri(point(0,0,.014),p2(i,1,.012),p2(j,1,.012),round?'#b6b49f':'#7c9198',out);
            if(round) lens.tri(point(0,0,.023),p2(i,.88,.021),p2(j,.88,.021),'#ffeabd',out);
        }
        if(!round) {
            const bar=(u,v,a,b,tint)=>lens.quad(point(u,a,.022),point(v,a,.022),point(v,b,.022),point(u,b,.022),tint,out);
            if(kind==='van') {
                for(const offset of [-.59,0,.59]) bar(offset-.22,offset+.22,-.71,.71,'#e0faff');
            } else if(kind==='sedan'||kind==='patrol') {
                bar(-.89,.87,.36,.79,'#efffff');
                bar(-.68,.68,-.77,-.22,'#ebf7ff');
            } else {
                for(const offset of [-.48,.48]) bar(offset-.386,offset+.386,-.70,.71,kind==='wagon'?'#ffedc2':'#f3f5ea');
            }
        }
    }
}
module.exports={fascia,frontIndicator};
