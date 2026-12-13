const test=require('node:test');
const assert=require('node:assert/strict');
const {CityCareer,stops,careers}=require('../game/city-career');
const {Simulation}=require('../game/sim');
const {GarageLog}=require('../game/garage-log');
const {ShiftJournal}=require('../game/shift-journal');
const {vehicleAudioFrame}=require('../game/vehicle-audio');
function city(){
    const s=new Simulation();
    s.home.avatar=null;
    s.money=12000;
    return {s,l:new CityCareer({},100,12000),g:new GarageLog()};
}
function arrive(s,point){
    Object.assign(s.hero,{x:point.x,z:point.z,speed:0});
    if(s.activeCar())Object.assign(s.activeCar(),{x:point.x,z:point.z,speed:0});
}
test('job steps require actual stops, survive reload, and only pay once',()=>{
    for(const id of ['courier','taxi','mechanic','bus']){
        let {s,l}=city();
        assert.ok(l.start(id,s));
        if(l.task.kind){
            arrive(s,l.point);
            assert.equal(l.action(s),null);
            s.driven=l.task.vehicle;
        }
        for(let i=0;i<careers[id].route.length;i++){
            arrive(s,l.point);
            s.hero.speed=5;
            assert.equal(l.action(s),null);
            s.hero.speed=0;
            const result=l.step(s,100+i);
            assert.ok(result);
            if(!result.done)assert.equal(s.money,12000);
            l=new CityCareer(l.save(),100+i,s.money);
        }
        assert.equal(l.total,1);
        assert.equal(l.step(s,200),undefined);
        s.restart();
        assert.equal(s.money,12000+careers[id].pay);
    }
});
test('property, garage, trade, and checkpoint stay consistent',()=>{
    let {l,s,g}=city();
    l.buy('bay',s,g);
    l.buy('bay',s,g);
    assert.equal(g.limit,8);
    assert.equal(s.money,9600);
    assert.ok(l.trade('fleet-mayak',s,g));
    assert.ok(g.has('fleet-mayak'));
    l=new CityCareer(l.save(),0,s.money);
    assert.equal(l.owned.length,1);
    l.trade('fleet-mayak',s,g);
    assert.ok(!g.has('fleet-mayak'));
    assert.ok(s.money<9600);
    s.restart();
    assert.equal(l.balance,s.money);
    assert.equal(l.ledger.length,3);
});
test('scheduled city bus advances time and charges at boarding',()=>{
    let {s,l,g}=city();
    arrive(s,stops[0]);
    l.ride(s,g,1,123);
    assert.equal(g.calendarWait,11);
    assert.equal(l.trips,1);
    assert.equal(l.station(s),1);
    assert.equal(s.money,11965);
});
test('encounters persist and untrusted album and recording URLs are discarded',()=>{
    let l=new CityCareer({photos:[{src:'data:text/html,bad'}],owned:['prototype'],active:{id:'__proto__'}},0);
    assert.ok(!l.active&&!l.owned.length&&!l.photos.length);
    assert.ok(l.roll(50,()=>0));
    assert.equal(new CityCareer(l.save()).offer,'lost');
    const j=new ShiftJournal({clips:[{id:'../bad',text:'x'}]});
    j.heard('test-1','Текст');
    assert.equal(new ShiftJournal(j.save()).clips.length,1);
});
test('engine wear changes timbre at equal throttle',()=>{
    const road={kind:'sedan',accelerator:.5,turn:0,load:0};
    assert.ok(vehicleAudioFrame({...road,engineWear:.8},6).detailLevel>vehicleAudioFrame(road,6).detailLevel);
});

test('the phone links the final chapters, respects existing receipts and sends each invitation once',()=>{
    const shift=require('../game/story-shift');
    const {DistrictJobs}=require('../game/story');
    const {s,l}=city(),j=new DistrictJobs(),journal=new ShiftJournal();
    const frame={orderedStory:true,campaignMission:2};
    assert.equal(j.canAccept(95,frame),false);
    s.mission=frame.campaignMission=3;
    assert.ok(j.canAccept(95,frame));
    assert.equal(j.canAccept(94,frame),false);
    assert.ok(shift.advanceStory(s,j,l,journal,150));
    assert.equal(shift.advanceStory(s,j,new CityCareer(l.save()),journal,151),false);
    assert.equal(shift.nextChapter(s,j).id,95);
    j.receipts.push({id:95,paid:1650});
    assert.ok(j.canAccept(94,frame));
    assert.equal(shift.nextChapter(s,j).id,94);
    j.receipts.push({id:94,paid:5700,outcome:'archive',detail:'Журнал'});
    assert.equal(shift.chapterInfo(s,j,l).ready,true);
    assert.match(shift.report(s,j,l,x=>x),/Номер ушёл в эфир/);
    l.income=2200;l.closed=shift.shiftSummary(l);l.income=4000;
    assert.equal(new CityCareer(l.save()).closed.income,2200);
});

test('calendar cycles in four weeks, changes daylight and clears snow and road ice',()=>{
    const {seasonAt,development}=require('../game/city-calendar');
    const {weatherAt}=require('../game/weather');
    const {s,l}=city();
    const list=['winter','spring','summer','autumn','winter'];
    list.forEach((name,i)=>assert.equal(seasonAt('auto',i*10080),name));
    assert.equal(seasonAt('summer',0),'summer');
    assert.ok(weatherAt(0,1120,0,'summer').daylight>weatherAt(0,1120).daylight);
    for (let t=0;t<900;t+=10)for (const season of list.slice(1,4)){
        const w=weatherAt(t,1340,0,season);
        assert.equal(w.snow,0);
        assert.equal(w.roadIce,0);
    }
    l.season='spring';l.counts.taxi=4;
    assert.equal(new CityCareer(l.save()).season,'spring');
    assert.equal(development(s,{receipts:[]},l).stage,2);
});
test('tree crowns, leaf fall and completed works follow the calendar',()=>{
    const T=require('../engine/three.module.min.js');
    const node=new T.Group();
    const view=require('../game/season-view').seasonView(node);
    view(21,{season:'autumn'},3);
    assert.equal(node.getObjectByName('Листопад').count,96);
    assert.ok(node.getObjectByName('Остановки №77 · 3').visible);
    view(22,{season:'winter'},0);
    assert.equal(node.getObjectByName('Листопад').visible,false);
    assert.equal(node.getObjectByName('Кроны вдоль улиц').visible,false);
});

test('separate route van, boarding and waiting passengers work during chapter two',()=>{
    const {s,l}=city();
    const T=require('../engine/three.module.min.js');
    const {createVehicle}=require('../game/model-cars');
    const view=require('../game/career-view').createPickup(new T.Scene());
    s.mission=1;s.stage=0;
    l.start('bus',s);
    const van=s.cars.find(c=>c.id==='fleet-shuttle');
    assert.equal(l.target(s).x,van.x);
    assert.notEqual(l.task.vehicle,'service-van');
    s.driven=van.id;
    arrive(s,l.point);
    view.update(.016,s,l,true);
    assert.equal(view.root.children.filter(c=>c.visible).length,2);
    l.step(s,200);
    assert.equal(l.passengers,2);
    const vehicle=createVehicle('van',van.color,false,van.id);
    vehicle.update(.016,0,0,true,false,0,{occupied:true,passenger:true,cameraDistance:4});
    assert.equal(vehicle.root.getObjectByName('Пассажир рейса').visible,true);
    vehicle.dispose();
});
test('mix preferences remain independent across presets and speech',()=>{
    const param=()=>({value:0,setTargetAtTime(v){this.value=v;}});
    const node=()=>({connect:n=>n,gain:param(),frequency:param(),Q:param(),attack:param(),release:param(),threshold:param(),knee:param(),ratio:param()});
    const ctx={destination:node(),createGain:node,createBiquadFilter:node,createDynamicsCompressor:node,currentTime:0};
    const mix=require('../game/sound-mix').createSoundMix(ctx,'headphones',.78);
    mix.setLevels({engineVolume:.4,musicVolume:0,ambientVolume:.7,voiceVolume:.8});
    assert.equal(mix.world.gain.value,.7);
    assert.equal(mix.voice.gain.value,.8);
    mix.setProfile('night');mix.setVoice(.9);
    assert.equal(mix.media.gain.value,0);
    assert.equal(mix.engine.gain.value,.4);
    assert.equal(mix.master.gain.value,.78);
});
test('legacy profiles without career data keep progress, balance, and the original van',()=>{
    const {s}=city();
    s.mission=2;
    s.saveCheckpoint();
    const old=s.snapshot();
    old.cars=old.cars.filter(c=>c.id!=='fleet-shuttle');
    const restored=new Simulation(old);
    const life=new CityCareer(undefined,restored.cityCalendarMinutes,restored.money);
    assert.equal(restored.mission,2);
    assert.equal(life.balance,12000);
    assert.equal(life.active,null);
    assert.equal(restored.cars.filter(c=>c.id==='fleet-shuttle'||c.id==='service-van').length,2);
});
