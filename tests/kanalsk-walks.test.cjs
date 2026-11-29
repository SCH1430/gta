'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const T=require('../engine/three.module.min.js');
const {chapters,stories,points,guides,createWalks,makeView}=require('../game/kanalsk-walks.js');
const {isBlocked,groundHeight}=require('../game/world-layout.js');
const {routeTo}=require('../game/ui-navigation.js');
const {Simulation}=require('../game/sim.js');
const {weatherAt}=require('../game/weather.js');
const {schoolOutside}=require('../game/school-site.js');
function setup(scene) {
    const sim=new Simulation();
    const c={sim,zone:'street',player:{...schoolOutside,y:0},dt:.05,car:null,minutes:1065,calendarMinutes:1065,
        weather:weatherAt(0,1065),scene,indoorScene:new T.Scene(),camera:new T.PerspectiveCamera(),
        persist(){},notify(){},record(){},addMapPin(...p){this.pin=p;},audio:{tone(){},burst(){}},
        choose(title,options,body){this.title=title;this.options=options;this.body=body;},
        waitUntil(m,extra=0){this.calendarMinutes+=(m-this.minutes+1440)%1440+1440*extra;this.minutes=m;return true;}};
    let walks=createWalks(scene);
    function visit(id,i=0) {
        const p=points.find(p=>p.story.id===id&&p.i===i);
        c.player={x:p.x,y:p.y,z:p.z,yaw:0};c.zone=p.zone;c.options=[];
        assert.ok(walks.actions(c).some(a=>a.id===p.id),p.id);
        walks.act(p.id,c);
    }
    function select(label) {
        const opt=c.options.find(o=>o.label===label||label instanceof RegExp&&label.test(o.label));
        assert.ok(opt,'missing '+label+' in '+c.options.map(o=>o.label));opt.run();
    }
    function reload() {
        const data=JSON.parse(JSON.stringify(walks.save()));walks=createWalks(scene);walks.restore(data);
        assert.deepEqual(walks.save(),data);
    }
    return {c,visit,select,reload,get walks(){return walks;}};
}
test('all 100 winter stories have distinct identities, reachable places and working local actions',()=>{
    assert.deepEqual(stories.map(s=>s.id),Array.from({length:100},(_,i)=>i+1));
    assert.equal(new Set(stories.map(s=>s.title)).size,100);
    assert.ok(chapters.every(([,s])=>s.length===10));assert.equal(guides.length,100);
    const t=setup(), from={x:-32,z:28};
    for(const p of points) {
        if(p.zone==='street') {
            assert.equal(isBlocked(p.x,p.z,.30,false,groundHeight(p.x,p.z)+.12),false,p.id+' blocked '+p.label);
            const last=routeTo(from,p,'walk').path.at(-1);
            assert.ok(last&&Math.hypot(p.x-last.x,p.z-last.z)<2,p.id+' route '+p.label);
        }
        t.visit(p.story.id,p.i);
        assert.ok(t.walks.visited(p.story.id));
    }
    t.reload();assert.equal(t.walks.save().visited.length,100);
    t.c.car={id:'test'};assert.deepEqual(t.walks.actions(t.c),[]);
    t.walks.restore();assert.equal(t.walks.save().visited.length,0);
});
test('every winter location builds visible 3D geometry, updates and releases its own scene',()=>{
    const scene=new T.Scene(), t=setup(scene), c=t.c;
    for(const p of points) {
        const v=makeView(scene,p);
        c.zone=p.zone;c.player={x:p.x,y:p.y,z:p.z};c.sim.elapsed=14;
        const a={c,i:p.i,s:{},minutes:1065,day:0,elapsed:14,sound(){}};
        if(v.draw) { assert.equal(typeof v.draw,'function',p.id);v.draw(a); }
        let meshes=0;
        v.root.traverse(m=>{
            if(!m.isMesh)return;
            meshes++;
            assert.ok([...m.position.toArray(),...m.scale.toArray(),...m.quaternion.toArray()].every(Number.isFinite),p.id+' '+m.name);
        });
        assert.ok(meshes>0,p.id+' geometry '+p.label);
        v.dispose();assert.equal(scene.children.length,0);
    }
});
test('return visits keep decisions, advance the calendar and change a second location',()=>{
    const t=setup(), {c,visit,select,reload}=t;
    visit(91);select('Синей ёлочкой');reload();visit(91,1);select('Дождаться конца смены');
    visit(91,1);select('Узнать свой рисунок');
    visit(92);select(/тихом дворе/);reload();visit(92,2);select(/утренней посадки/);visit(92,2);select(/бирку/);
    visit(93);select('Включить запись');c.waitUntil(c.minutes+1);visit(93);select(/Подписать/);visit(93,3);select('Площадь');
    visit(94,0);select(/до 18:00/);visit(94,1);select('Медная шпуля');select('Нина, прядильщица');
    visit(95);select(/Договориться/);visit(95,1);select(/Договориться/);visit(95,2);select(/Дождаться/);visit(95,2);select(/Зарисовать/);
    visit(96);select(/Передать красные/);reload();visit(96,1);select(/через неделю/);visit(96,1);select(/Поздороваться/);
    visit(97);select('Попросить дверную ручку');visit(97,2);select(/Дождаться/);visit(97,2);select(/Испытать/);
    visit(98);select(/Спросить/);visit(98,1);select(/списанный круг/);visit(98);select(/Надеть/);
    for(const label of ['04:30','07:30','20:30','01:15']) {
        visit(99);select('Прийти в '+label);visit(99);select(/Закончить набросок/);
    }
    visit(99,1);select('Пекарь ставит опару');
    visit(100,1);select(/Дождаться/);visit(100,1);select('Дежурной после ночи');reload();
    const s=t.walks.save().states;
    assert.equal(s[91].found,true);assert.equal(s[92].site,2);assert.equal(s[92].tag,true);
    assert.equal(s[93].tracks,1);assert.equal(s[94].matched,1);assert.equal(s[95].seen,true);
    assert.equal(s[96].met,true);assert.equal(s[97].used,true);assert.equal(s[98].done,true);
    assert.equal(s[99].pages,15);assert.equal(s[100].who,0);assert.ok(s[100].chairDay>=8);
});
test('a field tape retains the local tones and noises heard during the recording minute',()=>{
    const {GameAudio}=require('../game/audio.js');
    const {playFieldTape}=require('../game/kanalsk-return-views.js');
    const audio=Object.create(GameAudio.prototype);audio.ctx={currentTime:15};
    audio.startFieldRecording('dock');
    audio.captureFieldSound(0,330,310,.28,.05,.16);
    audio.ctx.currentTime=16;audio.captureFieldSound(1,820,820,.14,.08,0);
    audio.ctx.currentTime=18;audio.captureFieldSound(1,140,140,.22,.08,0);
    assert.equal(audio.fieldRecordingText('square'),'[]');
    const captured=audio.fieldRecordingText('dock',true),played=[];
    playFieldTape({s:{tape2:captured},c:{audio:{tone:(...args)=>played.push(args),burst:(...args)=>played.push(args)}}},2);
    assert.deepEqual(played,[[330,310,.28,.05,'sine',.16],[820,.14,.05,1]]);
    assert.equal(audio.fieldRecordingText('dock'),'[]');
});
