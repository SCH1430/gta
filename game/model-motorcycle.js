"use strict";
const T = require('../engine/three.module.min.js');
const {Batch, tube, stencil,lit} = require('./model-geometry.js');
const {specs,carCabin} = require('./vehicle-cabin.js');
const {groundShade} = require('./model-surfaces.js');
const {motorcycleSteer} = require('./vehicle-handling.js');
const {createPerson} = require('./model-people.js');
const spec=specs.motorcycle, cabin=carCabin('motorcycle');
const iron='#26323a',rubber='#202328',silver='#c2c4ba',steel='#76818a',brass='#c99d63';
const metal=new T.MeshStandardMaterial({vertexColors:true,roughness:.34,metalness:.54,side:T.DoubleSide});
const tyre=new T.MeshStandardMaterial({vertexColors:true,roughness:.88,metalness:.025});
const leather=new T.MeshStandardMaterial({vertexColors:true,roughness:.71,side:T.DoubleSide});
const hub=new T.CylinderGeometry(1,1,1,32);
const group=(parent,name,z=0,y=0)=>{
    const g=new T.Group();g.name=name;g.position.set(0,y,z);parent.add(g);return g;
};
function put(parent,part,name,material) {
    const mesh=part.mesh(material);mesh.name=name;
    if(!mesh.material.transparent&&!mesh.material.isMeshBasicMaterial)mesh.castShadow=mesh.receiveShadow=true;
    parent.add(mesh);return mesh;
}
function axle(b,x,y,z,r,len,c) {b.add(hub,[x,y,z],[r,len,r],c,[0,0,Math.PI/2]);}
function lamp(b,x,y,z,r,len,c) {b.add(hub,[x,y,z],[r,len,r],c,[Math.PI/2,0,0]);}
function wheel(parent,front,low) {
    const ring=group(parent,front?'front-wheel':'rear-wheel',front?0:spec.rw,spec.r);
    const b=new Batch(),t=new Batch(),rad=front?.058:.069;
    const torus=new T.TorusGeometry(spec.r-rad,rad,low?6:12,low?16:40);
    t.add(torus,[0,0,0],[front?1.09:1.14,1,1],rubber,[0,Math.PI/2,0]);
    if (low) axle(b,0,0,0,.223,.081,'#586064');
    else {
        for (let i=0;i<48;i++) {
            const a=i*Math.PI/24, y=Math.cos(a),z=Math.sin(a);
            t.box(0,y*.325,z*.325,front?.081:.102,.009,.018,'#303233',[a,i%2?.31:-.31,0]);
        }
        for(const side of [-1,1]) {
            b.add(new T.TorusGeometry(.212,.015,6,36),[side*.023,0,0],[1,1,1],silver,[0,Math.PI/2,0]);
            t.add(new T.TorusGeometry(.239,.004,5,32),[side*(rad-.003),0,0],[1,1,1],'#45474a',[0,Math.PI/2,0]);
            for(let i=0;i<16;i++){
                const a=i*Math.PI/8, v=a+side*.27;
                b.rod([side*.035,.052*Math.cos(a),.052*Math.sin(a)],[side*.023,.21*Math.cos(v),.21*Math.sin(v)],.004,silver,true);
            }
        }
        axle(b,-.061,0,0,front?.134:.106,.011,steel);
        for(let i=0;i<12;i++){
            const a=i*Math.PI/6, r=front?.112:.087;
            b.add(tube,[-.068,r*Math.cos(a),r*Math.sin(a)],[.016,.004,.016],iron,[0,0,Math.PI/2]);
        }
    }
    axle(b,0,0,0,.065,.145,iron);axle(b,0,0,0,.042,.235,silver);
    put(ring,t,'motorcycle-tread',tyre);put(ring,b,'spokes-and-disc',metal);
}
function mudguard(b,z,front,low) {
    const n=low?7:19;
    function at(i,k) {
        const a=(front?-1.13:-.87)+(front?2.18:2.04)*i/n;
        const r=.372-.017*k*k;
        return [k*.084,spec.r+r*Math.cos(a),z+r*Math.sin(a)];
    }
    for(let j=0;j<n;j++)for(let k=-1;k<1;k++)
        b.quad(at(j,k),at(j+1,k),at(j+1,k+1),at(j,k+1),'#f9faf8',[0,1,0]);
}
let helmet;
function ridingHelmet() {
    if(helmet) return helmet.clone();
    helmet=new T.Group();helmet.name='rider-helmet';
    const shell=new Batch(),edge=new Batch(),visor=new Batch();
    function point(a,t,gap=0){
        const back=T.MathUtils.smoothstep(Math.abs(a),.69,1.48);
        const pitch=1.25+back*.965, angle=pitch*(1-t), r=Math.sin(angle);
        return [(.121+gap)*r*Math.sin(a),.159+(.155+gap)*Math.cos(angle),
            .008-(.144+gap)*r*Math.cos(a)];
    }
    for(let i=0;i<44;i++){
        const a=(i/22-1)*Math.PI, b=a+Math.PI/22;
        for(let j=0;j<15;j++){
            const u=j/15,v=(j+1)/15;
            const color=j===0?'#1b2226':j===1?'#c7a977':'#24333c';
            shell.quad(point(a,u),point(b,u),point(b,v),point(a,v),color,[Math.sin(a),u,-Math.cos(a)]);
        }
        edge.quad(point(a,0),point(b,0),point(b,0,-.017),point(a,0,-.017),rubber,[0,-1,0]);
    }
    for(const s of [-1,1]){
        axle(edge,s*.119,.163,0,.021,.013,steel);
        axle(edge,s*.126,.163,0,.012,.005,iron);
        edge.rod([s*.096,.108,.011],[s*.064,.046,-.014],.012,rubber,true);
        edge.rod([s*.064,.046,-.014],[s*.036,.038,-.056],.009,rubber,true);
    }
    const at=(a,t)=>[.125*Math.sin(a),.214-.079*t-.009*a*a,-(.145+.012*Math.sin(t*Math.PI))*Math.cos(a)];
    for(let j=0;j<28;j++){
        const a=(j-14)*.091,b=a+.091;
        for(let k=0;k<5;k++)visor.quad(at(a,k/5),at(b,k/5),at(b,(k+1)/5),at(a,(k+1)/5),'#aac0bd',[Math.sin(a),0,-Math.cos(a)]);
        edge.rod(at(a,1),at(b,1),.0019,iron,true);
        edge.rod(at(a,0),at(b,0),.003,iron,true);
    }
    put(helmet,shell.smooth(40),'helmet-shell',metal);
    put(helmet,edge,'visor-trim',leather);
    put(helmet,visor.smooth(35),'smoked-visor',new T.MeshStandardMaterial({vertexColors:true,transparent:true,
        opacity:.34,metalness:.17,roughness:.13,depthWrite:false,side:T.DoubleSide}));
    return helmet.clone();
}
function buildBike(low) {
    const base=new T.Group(),fork=group(base,'steering-fork',spec.fw);
    const paint=new Batch(),b=new Batch(),soft=new Batch(),leg=new Batch(),fender=new Batch();
    wheel(fork,true,low);wheel(base,false,low);
    mudguard(fender,0,true,low);mudguard(paint,spec.rw,false,low);
    const tank=new T.SphereGeometry(1,low?12:36,low?8:22);
    const positions=tank.attributes.position;
    for(let i=0;i<positions.count;i++) {
        const z=positions.getZ(i), y=positions.getY(i);
        positions.setXYZ(i,positions.getX(i)*(1-.16*z),y-.17*z+.087*(1-y*y),z);
    }
    tank.computeVertexNormals();
    paint.add(tank,[0,.828,-.191],[.193,.157,.317],'#ffffff');
    paint.ball(0,.694,.058,.179,.119,.196,'#e0e4e5');
    soft.rounded(0,.758,.389,.318,.115,.739,.056,'#49372e',[-.07,0,0]);
    soft.rounded(0,.714,.398,.308,.055,.722,.024,rubber,[-.07,0,0]);
    b.add(hub,[0,.985,-.201],[.053,.018,.053],silver);
    b.rounded(0,.39,-.048,.285,.246,.32,.074,iron);
    b.rounded(0,.403,-.041,.298,.213,.26,.081,'#64717a');
    for(const side of [-1,1]) {
        const x=side*.112;
        b.rod([x,.833,-.472],[x,.249,-.30],.029,iron);
        b.rod([x,.249,-.30],[x,.253,.156],.031,iron);
        b.rod([x,.253,.156],[x,.805,-.43],.028,iron);
        b.rod([x,.265,.154],[x,.74,.334],.031,iron);
        b.rod([x,.65,.31],[x,.321,.324],.018,iron);
        b.rod([x,.321,.324],[x,.355,.711],.019,iron);
        b.rod([x,.821,-.423],[x,.685,.76],.032,iron);
        b.rod([x,.314,.134],[x,.329,.742],.032,steel);
        leg.rod([x,.31,0],[x,.755,.166],.033,steel);
        leg.rod([x,.734,.158],[x,1.03,.279],.024,silver);
        leg.rod([x,.981,.253],[side*.251,1.08,.297],.015,silver);
        leg.rod([side*.224,1.08,.287],[side*.408,1.08,.349],.021,rubber);
        leg.rod([x,.836,.184],[x,.926,.034],.014,steel);
        b.rod([x,.344,.735],[x,.692,.541],.034,iron);
        axle(b,side*.163,.415,-.042,.096,.04,steel);
        axle(b,side*.19,.413,-.044,.072,.016,'#a8aaa2');
        axle(b,side*.188,.26,-.11,.021,.155,rubber);
        b.rod([x,.542,-.236],[side*.143,.282,-.368],.029,silver);
        b.rod([side*.143,.282,-.368],[side*.19,.22,.286],.029,steel);
        b.rod([side*.19,.22,.27],[side*.194,.315,.871],.052,silver);
        lamp(b,side*.194,.313,.87,.039,.018,iron);
        if (low) continue;
        if(side===1)b.add(tank,[0,.835,-.192],[.196,.049,.309],'#eed9b2');
        const hose=new T.CatmullRomCurve3([new T.Vector3(side*.254,1.081,.309),
            new T.Vector3(side*.158,1.045,.112),new T.Vector3(side*.122,.862,.07),
            new T.Vector3(side*.128,.74,.156),new T.Vector3(side*.109,.416,.02)]);
        leg.add(new T.TubeGeometry(hose,16,.005,5,false),[0,0,0],[1,1,1],rubber);
        for(let i=0;i<6;i++) {
            const a=i*Math.PI/3;
            b.add(tube,[side*.202,.413+.055*Math.cos(a),-.044+.055*Math.sin(a)],[.013,.007,.013],iron,[0,0,Math.PI/2]);
        }
        b.ball(side*.198,.83,-.18,.006,.033,.077,brass);
        b.ball(side*.203,.83,-.18,.005,.025,.058,iron);
        for(let i=0;i<7;i++){
            b.rod([x,.447+i*.029,.677-i*.016],[x,.455+i*.029,.674-i*.016],.04,silver);
            leg.rod([x,.574+i*.021,.099+i*.008],[x,.586+i*.021,.103+i*.008],.037,rubber);
        }
        leg.rod([side*.27,1.09,.306],[side*.342,1.254,.239],.006,silver);
        leg.ball(side*.35,1.26,.23,.063,.041,.019,iron);
        leg.ball(side*.35,1.26,.241,.058,.036,.014,'#b5d4db');
        leg.rod([side*.23,1.09,.267],[side*.382,1.085,.287],.006,silver);
        lamp(leg,side*.168,.879,.103,.031,.069,'#d18c38');
        lamp(b,side*.154,.678,.81,.032,.078,'#bd6e31');
        for(let i=0;i<10;i++)
            soft.rod([side*.137,.788+.004*i,.228+.047*i],[side*.153,.774+.004*i,.228+.047*i],.006,'#8c715a',true);
    }
    for(let i=0;i<(low?1:8);i++)
        b.box(0,.527+i*.023,-.138-.007*i,.28,low?.19:.014,.181,i%2?steel:'#505960',[-.28,0,0]);
    lamp(leg,0,.929,.081,.106,.139,iron);
    lamp(leg,0,.929,.009,.103,.026,silver);
    lamp(leg,0,.929,-.005,.089,.01,'#c5d6d8');
    leg.add(hub,[0,1.083,.235],[.074,.067,.074],iron,[.60,0,0]);
    leg.add(hub,[0,1.113,.255],[.064,.006,.064],'#c7c4a7',[.60,0,0]);
    leg.rod([0,1.119,.26],[.032,1.14,.23],.004,'#b33923');
    if(!low){
        b.rounded(0,.561,.204,.236,.209,.298,.031,'#293035');
        for(const side of [-1,1]){
            b.rounded(side*.123,.57,.212,.022,.144,.246,.009,'#414548');
            b.box(side*.139,.599,.226,.011,.016,.117,brass);
        }
    }
    b.rounded(0,.701,.817,.196,.097,.096,.028,'#4f2421');
    b.box(0,.606,.863,.217,.113,.024,'#d2ccae');
    if(!low)stencil(b,'350',[0,.606,.877],.014,iron);
    put(base,paint.smooth(50),'enamel',metal);
    put(fork,fender.smooth(50),'front-mudguard',metal);
    put(base,b,'cradle-and-cylinder',metal);put(fork,leg,'fork-and-bars',metal);
    put(base,soft,'saddle',leather);
    const head=new Batch(),tail=new Batch();
    for (const sign of [-1,1]) {
        const blink=new Batch();
        lamp(blink,sign*.168,.879,.061,.028,.024,'#ff9429');
        const back=new Batch();
        lamp(back,sign*.154,.678,.853,.03,.02,'#ff9429');
        const name=sign<0?'left':'right';
        put(fork,blink,name+'-indicator',lit).visible=false;
        put(base,back,name+'-tail-indicator',lit).visible=false;
    }
    lamp(head,0,.929,-.014,.084,.017,'#ffffff');
    tail.rounded(0,.706,.857,.153,.064,.035,.016,'#ffffff');
    put(fork,head,'bike-light',metal);put(base,tail,'brake-light',metal);
    return base;
}
let templates;
function createMotorcycle(color) {
    templates??=[buildBike(false),buildBike(true)];
    const root=new T.Group(), bank=group(root,'sprung-chassis'), lod=new T.LOD();
    root.add(groundShade(spec.w*1.72,spec.rear-spec.front,(spec.rear+spec.front)*.5,spec));
    bank.add(lod);
    const finish=new T.MeshStandardMaterial({color:color??spec.color,vertexColors:true,metalness:.37,roughness:.265,side:T.DoubleSide});
    const front=new T.MeshBasicMaterial(),rear=new T.MeshBasicMaterial();
    const parts=templates.map((src,i)=>{
        const model=src.clone();
        lod.addLevel(model,i?24:0,.12);
        model.visible=!i;
        const get=n=>model.getObjectByName(n);
        get('enamel').material=get('front-mudguard').material=finish;
        get('bike-light').material=front;get('brake-light').material=rear;
        return {fork:get('steering-fork'),front:get('front-wheel'),rear:get('rear-wheel'),
            signals:['left','right'].map(name=>[get(name+'-indicator'),get(name+'-tail-indicator')])};
    });
    function setLights(on,brake,s) {
        front.color.set(on&&s?.leftLamp!==false?'#fff3c2':'#879396');
        rear.color.set(brake?'#ff3e29':on?'#ca3422':'#77241e');
    }
    let rider,spin=0,lean=0;
    return {root,setLights,setColor:hex=>finish.color.set(hex),
        dispose(){finish.dispose();front.dispose();rear.dispose();},
        update(dt,speed,steer,lights,brake,damage=0,visual={}){
            const active=!!(visual.occupied||visual.npcDriver);
            const turn=motorcycleSteer(steer,Math.abs(speed));
            const desired=active?-Math.atan(speed*speed*Math.tan(turn)/(1.468*9.81))*.74:0;
            lean+=(desired-lean)*(1-Math.exp(-dt*7));
            bank.rotation.z=lean;
            bank.position.y=.03*Math.abs(Math.sin(lean));
            spin=(spin-speed*dt/spec.r)%(Math.PI*2);
            for (const m of parts) {
                m.fork.rotation.y=-turn;
                const blink=(visual.patrolClock??0)%1.02<.53;
                for (let i=0;i<2;i++) {
                    const on=blink&&(visual.indicator==='hazard'||visual.indicator===(i?'right':'left'));
                    m.signals[i][0].visible=m.signals[i][1].visible=on;
                }
                m.front.rotation.x=m.rear.rotation.x=spin;
            }
            setLights(lights,brake,visual.systems);
            finish.roughness=.255+.15*damage-.079*(visual.wetness??0);
            if(active&&!rider){
                rider=createPerson('hero');
                rider.root.name='seated-player';
                rider.root.position.z=cabin.seatZ;
                const head=rider.root.getObjectByName('anatomical-face');
                head.getObjectByName('scalp-hair').visible=false;
                head.add(ridingHelmet());
                bank.add(rider.root);
            }
            if (rider) {
                rider.root.visible=active&&!visual.cockpit;
                if (rider.root.visible)
                    rider.update(dt,0,false,{seated:1,doorCabinKind:'motorcycle',barAngle:turn,
                        coat:visual.coat,wetness:visual.wetness,closeFace:true,ground:()=>0});
            }
        }};
}
exports.createMotorcycle=createMotorcycle;
