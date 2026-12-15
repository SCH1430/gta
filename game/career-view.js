"use strict";
const T=require('../engine/three.module.min.js');
const {createPerson}=require('./model-people.js');
const {groundHeight}=require('./world-layout.js');
const {Batch}=require('./model-geometry.js');
const {stops}=require('./city-career.js');
const {warmRoute}=require('./warm-route.js');
const {carCabin}=require('./vehicle-cabin.js');

// Stable identities for every meeting, including the passenger who takes the
// front seat after the previous one gets off. Rebuilding a save needs no RNG.
const cast={
    barista:[15,'barista'], baker:[16,'baker'], caretaker:[22,'security'],
    driver:[17,'railDriver'], runner:[27,'arena'], neighbour:[19], porter:[23,'freight'],
    client:[25], foreman:[24,'garageVisitor'], dispatcher:[21,'station'],
    post:[18,'post'], engineer:[26,'electric'], trader:[28], traveller:[13], worker:[29,'road']
};
const meetings={
    bus:[['driver','runner'],['neighbour','porter']],
    taxi:[['client']], transfer:[['worker']],
    courier:[['trader'],['post']], lost:[[],['trader']],
    mechanic:[['foreman'],['engineer'],['foreman']],
    help:[['dispatcher'],['traveller']]
};
function frontPassenger(active) {
    if(!active?.vehicle||!active.step)return false;
    const id=active.id==='bus'?[null,'driver','runner','porter'][active.step]
        :meetings[active.id]?.[0]?.[0];
    return cast[id]||false;
}
function deliveryProp(active) {
    if(active?.id==='warm')return active.step===1?'thermos':active.step===2?'breakfast':undefined;
    if(active?.step===1&&active.id==='courier')return 'parcel';
}
function seatDelivery(hero) {
    // Clone once, sharing the player's meshes. Do not leave a parcel in the
    // old car after a switch, cancellation or a trip in free-drive mode.
    let current,order;
    return (active,vehicle,model)=>{
        const item=deliveryProp(active);
        const car=item&&vehicle?.kind!=='motorcycle'?model:null;
        if(car!==current){
            order?.removeFromParent();
            current=car;
            if(car){
                if(!order){
                    order=new T.Group();
                    order.name='Заказ на сиденье';
                    for(const key of ['thermos','breakfast','parcel']){
                        const mesh=hero.root.getObjectByName('carried-'+key).clone();
                        mesh.name=key;
                        mesh.rotation.set(0,0,0);
                        order.add(mesh);
                    }
                }
                const c=carCabin(vehicle.kind);
                order.position.set(c.seatX,c.seatY,c.seatZ-.11);
                car.root.getObjectByName('sprung-chassis').add(order);
            }
        }
        if(!car)return;
        const [flask,rolls,box]=order.children;
        flask.visible=item!=='parcel';
        rolls.visible=item==='breakfast';
        box.visible=item==='parcel';
        flask.position.set(rolls.visible?-.113:0,.104,0);
        rolls.position.set(.078,.33,0);
        box.position.set(0,.091,0);
    };
}
function servingWindow(coffee){
    const b=new Batch();
    b.rounded(0,.93,0,.83,.067,.42,.02,'#a87150');
    b.rounded(0,.477,0,.776,.87,.378,.02,coffee?'#753c43':'#a64e2d');
    for(const x of [-.371,.371])for(const z of [-.164,.164])
        b.box(x,.455,z,.055,.91,.056,'#36414a');
    for(const y of [.138,.832])b.box(0,y,-.19,.7,.024,.015,'#deb273');
    for(let i=-1;i<=1;i++){
        if(coffee)b.ball(i*.077,.51+Math.abs(i)*.037,-.19,.026,.057,.012,'#f3d397',[0,0,i*-.52]);
        else b.ball(i*.1,.48,-.19,.043,.107,.012,'#f3d397',[0,0,i*-.55]);
    }
    const table=b.mesh();
    let pickup;
    if(coffee){
        pickup=require('./model-people.js').cabinAppearance('hero').thermos.clone();
        pickup.position.y=1.066;
    }else{
        const goods=new Batch();
        goods.rounded(0,.994,0,.54,.063,.31,.02,'#e6c497');
        for(const x of [-.16,0,.16])for(const z of [-.068,.068])
            goods.ball(x,1.06,z,.076,.058,.061,'#ce753c');
        pickup=goods.mesh();
    }
    table.add(pickup);
    return {table,pickup};
}
function createPickup(scene){
    const root=new T.Group(),people=new Map();
    scene.add(root);
    root.name='Жители на маршруте';
    function actor(id,x,z,yaw) {
        if(!people.has(id)){
            const person=createPerson('resident',...cast[id]);
            person.root.name='career-'+id;
            people.set(id,person);
            root.add(person.root);
        }
        const person=people.get(id);
        person.root.visible=true;
        person.root.position.set(x,groundHeight(x,z),z);
        person.root.rotation.y=yaw;
        return person;
    }
    const caseBody=new Batch();
    caseBody.rounded(0,0,0,.53,.29,.22,.046,'#a96038');
    caseBody.rounded(0,.022,0,.534,.025,.223,.012,'#4d392e');
    for(const side of [-1,1]) {
        caseBody.rounded(.168*side,0,0,.038,.293,.225,.014,'#493934');
        caseBody.box(.168*side,.027,.114,.049,.038,.014,'#c6a36b');
    }
    caseBody.box(-.038,-.037,.114,.112,.056,.008,'#cebc93');
    const bag=caseBody.mesh();
    root.add(bag);
    const counters=[servingWindow(true),servingWindow(false)];
    for(const {table} of counters)root.add(table);
    const grip=new T.Mesh(new T.TorusGeometry(.065,.014,5,12,Math.PI),new T.MeshLambertMaterial({color:'#382d2a'}));
    grip.position.y=.143;bag.add(grip);
    let lastRun,receivedUntil=0;
    return {root,update(dt,sim,life,outside){
        const p=life.point,s=life.active;
        const warm=s?.id==='warm';
        if(lastRun&&lastRun.life===life&&lastRun.paid<life.counts.warm)receivedUntil=sim.elapsed+9;
        if(lastRun?.life!==life||s)receivedUntil=0;
        if(lastRun?.life!==life)lastRun={life};
        lastRun.paid=life.counts.warm;
        const serving=warm||sim.elapsed<receivedUntil;
        const target=serving?warmRoute.route[2]:p;
        root.visible=!!target&&outside&&Math.hypot(target.x-sim.hero.x,target.z-sim.hero.z)<72;
        if(!root.visible)return;
        for(const person of people.values())person.root.visible=false;
        for(const {table} of counters)table.visible=false;
        bag.visible=false;
        if(serving){
            for(const [j,station] of warmRoute.route.entries()){
                const atSchool=j===2;
                const px=station.x+(atSchool?1.49:.84),pz=station.z+(atSchool?-.14:.85);
                const dx=px-sim.hero.x,dz=pz-sim.hero.z,range=Math.hypot(dx,dz);
                if(range>46)continue;
                const yaw=Math.atan2(dx,dz);
                if(atSchool){
                    const person=actor('caretaker',px,pz,yaw);
                    person.update(dt,0,false,{conversation:range<3,closeFace:range<6,
                        pointing:warm&&s.step===2&&range>3&&range<9,
                        carry:warm?undefined:'breakfast',nod:!warm?Math.max(0,Math.sin(sim.elapsed*4)):0});
                }else{
                    const {table,pickup}=counters[j];
                    table.visible=true;
                    table.position.set(px,groundHeight(px,pz),pz-.42);
                    pickup.visible=warm&&j===s.step;
                    const worker=actor(j?'baker':'barista',px,pz,0),scale=worker.root.scale.y;
                    const reach=pickup.visible?1:0,angle=Math.sin(sim.elapsed*2.4+j*1.3);
                    worker.update(dt,0,false,{workLean:.12,closeFace:range<6,conversation:range<3,
                        nod:range<3?Math.max(0,angle):0,glance:T.MathUtils.clamp(yaw,-.7,.7),
                        handRootTargets:[[-.21,1.016/scale,-.32/scale],
                            [(.23-reach*(j?.044:.15)+angle*.024)/scale,(1.042+reach*.055+angle*.027)/scale,-.35/scale]]});
                }
            }
            return;
        }
        const i=stops.indexOf(p),a=i===2||i===4;
        const x=p.x+(a?(i===2?5.65:-5.65):0);
        const z=p.z+(a?0:i===3?-5.65:5.65);
        bag.visible=s.id==='lost'&&s.step===0||s.id==='courier'&&s.step===0||s.id==='mechanic'&&s.step!==2;
        bag.position.set(x+.46,groundHeight(x,z)+.16,z);
        meetings[s.id]?.[s.step]?.forEach((id,j)=>{
            const px=x+(a?0:j*.74-.34),pz=z+(a?j*.74-.34:0);
            const person=actor(id,px,pz,Math.atan2(px-sim.hero.x,pz-sim.hero.z));
            const close=Math.hypot(px-sim.hero.x,pz-sim.hero.z)<4;
            person.update(dt,0,false,{conversation:close,closeFace:close,
                carry:id==='neighbour'?'shopping':id==='runner'||id==='traveller'?'duffel':undefined,
                pointing:!j&&!!life.task.kind&&sim.elapsed%5<1.4,nod:close?Math.max(0,Math.cos(sim.elapsed*1.8+j)):0});
        });
    }};
}
module.exports={createPickup,frontPassenger,deliveryProp,seatDelivery};
