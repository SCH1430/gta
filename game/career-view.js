"use strict";
const T=require('../engine/three.module.min.js');
const {createPerson}=require('./model-people.js');
const {groundHeight}=require('./world-layout.js');
const {Batch}=require('./model-geometry.js');
const {stops}=require('./city-career.js');
function createPickup(scene){
    const root=new T.Group(),waiting=[];
    scene.add(root);
    root.name='Пассажиры на остановке';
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
    const grip=new T.Mesh(new T.TorusGeometry(.065,.014,5,12,Math.PI),new T.MeshLambertMaterial({color:'#382d2a'}));
    grip.position.y=.143;bag.add(grip);
    return {root,update(dt,sim,life,outside){
        const p=life.point,s=life.active;
        root.visible=!!p&&outside&&Math.hypot(p.x-sim.hero.x,p.z-sim.hero.z)<62;
        if(!root.visible)return;
        const i=stops.indexOf(p),a=i===2||i===4;
        const x=p.x+(a?(i===2?5.65:-5.65):0);
        const z=p.z+(a?0:i===3?-5.65:5.65);
        bag.visible=s.id==='lost'&&s.step===0||s.id==='courier'&&s.step===0||s.id==='mechanic'&&s.step!==2;
        bag.position.set(x+.46,groundHeight(x,z)+.16,z);
        const count=s.id==='bus'?(s.step<2?2:0):life.task.kind?(s.step===0?1:0):s.id==='lost'&&!s.step?0:1;
        while(waiting.length<count){
            const person=createPerson('resident',waiting.length?11:6);
            root.add(person.root);
            waiting.push(person);
        }
        waiting.forEach((person,j)=>{
            person.root.visible=j<count;
            if(j>=count)return;
            const px=x+(a?0:j*.74-.34),pz=z+(a?j*.74-.34:0);
            person.root.position.set(px,groundHeight(px,pz),pz);
            person.root.rotation.y=Math.atan2(px-sim.hero.x,pz-sim.hero.z);
            person.update(dt,0,false,{conversation:true,pointing:!!life.task.kind&&sim.elapsed%5<1.4,nod:Math.max(0,Math.cos(sim.elapsed*1.8+j))});
        });
    }};
}
exports.createPickup=createPickup;
