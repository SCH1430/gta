'use strict';
const { Batch, stencil } = require('./model-geometry.js');
const { specs, carCabin, roofWidth } = require('./vehicle-cabin.js');
const carbon='#222d34', nickel='#9ea9a7', warm='#f2dfae';
const carriers=[];

// Both levels of detail share the seam position, end radii and contact
// with the crossbars. The boot lid rotates behind the back of this case.
function wagonCarrier(distant) {
    const index=Number(distant);
    if(carriers[index]) return carriers[index].clone();
    const body=new Batch(), roof=specs.wagon.roof;
    const stations=[
        [-.52,.185,.213,.231],[-.43,.345,.178,.284],[-.24,.412,.136,.345],
        [.21,.445,.136,.414],[.72,.45,.136,.443],[1.24,.45,.136,.434],
        [1.54,.427,.136,.407],[1.65,.37,.169,.368],[1.71,.29,.214,.324]];
    const rows=distant ? [stations[0],stations[2],stations[4],stations[6],stations[8]] : stations;
    for(const side of [-1,1]) {
        const section=([z,w,y,h])=>{
            const p=(u,v)=>[side*u*w,roof+y+(h-y)*v,z];
            return [p(0,0),p(.81,0),p(.995,.26),p(1,.38),p(.94,.71),p(.74,.92),p(0,1)];
        };
        const cuts=distant?[0,2,4,6]:[0,1,2,3,4,5,6];
        const colors=['',carbon,'#384146','#151e25','#546270','#637281','#71818e'];
        for(let i=1;i<rows.length;i++) {
            const a=section(rows[i-1]), b=section(rows[i]);
            for(let j=1;j<cuts.length;j++) {
                const lo=cuts[j-1],hi=cuts[j];
                body.quad(a[lo],a[hi],b[hi],b[lo],colors[hi],[side,hi<3?-1:1,0]);
            }
        }
        for(const end of [-1,1]) {
            const edge=section(end<0?rows[0]:rows[rows.length-1]);
            for(let i=1;i<cuts.length-1;i++)
                body.tri(edge[0],edge[cuts[i]],edge[cuts[i+1]],end>0?'#515f6a':carbon,[0,0,end]);
        }
        if(!distant) {
            for(const z of [.20,1.19]) {
                body.box(side*.45,roof+.244,z,.018,.056,.092,carbon);
                body.box(side*.461,roof+.241,z,.009,.022,.051,nickel);
            }
            body.box(side*.217,roof+.27,1.714,.083,.026,.012,'#b55243');
        }
    }
    const carrier=body.smooth(46).mesh();
    carrier.name=(distant?'low-':'')+'wagon-roof-box';
    carriers[index]=carrier;
    return carrier.clone();
}

function sideWindows(kind,batch,distant) {
    if(!['wagon','suv','taxi','sedan','patrol','coupe'].includes(kind)) return;
    const s=specs[kind], cab=carCabin(kind), left=cab.hingeZ+cab.doorLength;
    const rear=kind==='suv'||kind==='wagon';
    const tw=roofWidth(kind), bw=s.w*.94;
    for(const side of [-1,1]) {
        const at=(z,t,depth=.012)=>[side*(bw+(tw-bw)*t+depth),s.belt+(s.roof-s.belt)*t,z];
        const frame=(a,b,c,d,color)=>batch.quad(a,b,c,d,color,[side,.25,0]);
        const edge=(z,t=.99)=>at(z,t,.025);
        const z=rear?s.d-.47:s.d-.18, crown=rear?s.c-.13:s.c-.056;
        frame(at(z,.008),at(s.d,.008),at(s.c,.995),at(crown,.995),kind==='coupe'?'#273540':carbon);
        if(kind!=='coupe') {
            const x=rear?left+.87:left+.11, top=rear?x-.13:left+.036;
            frame(edge(x,.01),edge(x+.074,.01),edge(top+.074),edge(top),carbon);
        }
        if(!distant) {
            const trim=kind==='suv'||kind==='patrol'?carbon:nickel;
            batch.rod(at(left,.035,.027),at(s.d-.022,.035,.027),.012,trim,true);
            if (kind!=='coupe') batch.rod(at(left,.979,.025),at(s.c-.018,.979,.025),.011,trim,true);
            if(rear) {
                // Side vents in the solid quarter panel.
                for(let i=0;i<3;i++) {
                    const t=.37+i*.119, p=s.d+(s.c-s.d)*t;
                    batch.rod(at(p-.166,t,.021),at(p-.047,t,.021),.011,'#536169',true);
                }
            }
        }
    }
}

function coachwork(kind,trim,distant) {
    const s=specs[kind], {w,roof,belt,front:f,rear:r}=s;
    sideWindows(kind,trim,distant);
    for(const side of [-1,1]) {
        if(kind==='pickup'||kind==='suv') {
            // Alloy step pad and folded wheel-arch extensions.
            const base=kind==='suv'?.551:.51;
            trim.box(side*(w+.008),base,0,.141,.051,1.70,carbon);
            if(!distant) for(let i=-6;i<=6;i++)
                trim.box(side*(w+.03),base+.029,i*.119,.085,.009,.025,nickel);
            for(const axle of [s.fw,s.rw]) {
                const count=distant?6:16;
                const arch=(i,dx,dr)=>{
                    const a=i*Math.PI/count;
                    return [side*(w+dx),s.r+(s.r+dr)*Math.sin(a),axle+(s.r+dr)*Math.cos(a)];
                };
                for(let j=0;j<count;j++) {
                    trim.quad(arch(j,.081,.028),arch(j+1,.081,.028),arch(j+1,.067,.117),arch(j,.067,.117),'#323c44',[side,0,0]);
                    trim.quad(arch(j,.067,.117),arch(j+1,.067,.117),arch(j+1,-.036,.138),arch(j,-.036,.138),'#4c595e',[side,.8,0]);
                    if(!distant && j%3===0) trim.box(...arch(j,.08,.081),.012,.018,.018,nickel);
                }
            }
        }
        if(kind==='suv') {
            const x=side*.741;
            trim.box(x,roof+.167,.423,.041,.042,1.992,carbon);
            for(const z of [-.52,.32,1.388]) trim.box(x,roof+.12,z,.038,.109,.041,carbon);
            for(const z of [-.52,1.354]) trim.box(side*.37,roof+.167,z,.741,.042,.037,carbon);
            for(const x of [side*.215,side*.48]) {
                trim.box(x,roof+.124,-.554,.184,.138,.127,carbon);
                trim.box(x,roof+.124,-.62,.147,.1,.015,warm);
            }
        }
        if(kind==='pickup') {
            for(const z of [.81,2.37]) {
                const x=side*w*.864;
                trim.box(x,belt+.031,z,.053,.071,.055,carbon);
                trim.box(x,belt+.031,z+.142,.053,.071,.055,carbon);
                trim.box(x,belt+.057,z+.071,.055,.033,.196,nickel);
            }
            if(!distant) for(const x of [.38,.60]) {
                trim.box(side*x,belt+.624,.69,.182,.135,.128,carbon);
                trim.box(side*x,belt+.624,.62,.143,.095,.012,'#e8c783');
            }
        }
        if(kind==='taxi') {
            const x=side*(w+.025);
            const square=(u,v,a,b,depth,color)=>{
                const X=x+side*depth;
                trim.quad([X,a,u],[X,a,v],[X,b,v],[X,b,u],color,[side,0,0]);
            };
            square(.374,1.24,belt-.251,belt-.129,0,carbon);
            for(let i=0;i<14;i++) {
                const y=belt-.19+(i%2?.029:-.029), z=.414+i*.06;
                square(z-.029,z+.029,y-.028,y+.028,.004,'#ffcf60');
            }
        }
        if(kind==='van') {
            // Lateral cooling intakes below the charge fairing.
            trim.box(side*.608,.665,f-.031,.447,.117,.062,carbon);
            if(!distant) for(let i=0;i<4;i++)
                trim.box(side*(.477+i*.083),.664,f-.071,.026,.082,.015,'#75a6a4',[0,0,-side*.32]);
        }
        if(kind==='coupe') {
            const x=side*(w+.028);
            trim.rod([x,.373,-.974],[x,.373,.84],.038,carbon,true);
            trim.rod([x,.382,.704],[x,.67,.799],.035,carbon,true);
            trim.quad([x,.382,.645],[x,.66,.783],[x,.682,.516],[x,.461,.461],'#2c3b44',[side,0,0]);
            if(!distant) for(let i=0;i<3;i++) trim.box(x+side*.008,.488+i*.058,.613+i*.025,.021,.012,.149,nickel);
        }
        if(kind==='towtruck'||kind==='utility') {
            // Chevron corners sandwich the central winch/grille without
            // crossing the vertically moving snow blade.
            const X=side*w*.811;
            trim.box(X,.702,f-.051,.387,.187,.092,carbon);
            for(let i=0;i<3;i++)
                trim.box(X+side*(i-1)*.108,.702,f-.103,.049,.172,.011,i===1?'#e96232':'#fff0b6',[0,0,side*.39]);
        }
    }
    if(kind==='pickup'&&!distant) {
        const y=belt-.1;
        for (const side of [-1,1])
            stencil(trim,'4-4',[0,y,0],.018,'#cfbb96',1,(u,v)=>[side*(w+.013),v,r-.57-side*u],[side,0,0]);
    }
}
module.exports={wagonCarrier,coachwork};
