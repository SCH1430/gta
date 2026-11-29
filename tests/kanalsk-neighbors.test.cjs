const {test}=require('node:test');
const assert=require('node:assert/strict');
const T=require('../engine/three.module.min.js');
const {stories,points,createWalks,makeView}=require('../game/kanalsk-walks.js');
const {groundHeight}=require('../game/world-layout.js');
const {moveInHouse}=require('../game/house-layout.js');
const {routeTo}=require('../game/ui-navigation.js');
const {clearDisc}=require('../game/collision.js');
const local=points.filter(p=>p.story.id>=31 && p.story.id<=60);

function visit(id) {
    let walks=createWalks(null),c,options=[],sounds=[];
    let time=1065,weather={id:'clear',temperature:-4,gustX:.58,gustZ:.19};
    const test={
        time(day,minutes){time=day*1440+minutes;return test;},
        weather(value){Object.assign(weather,value);return test;},
        at(i=0,choice) {
            const p=local.find(p=>p.story.id===id && p.i===i);
            assert.ok(p);
            c={zone:p.zone,player:{x:p.x,z:p.z,y:p.y},car:null,dt:.1,sim:{elapsed:time*2,home:{},tramRider:{}},
                calendarMinutes:time,minutes:time%1440,weather,choose(_title,items){options=items;},persist(){},record(){},notify(){},addMapPin(){},
                waitUntil(minute,days=0){time+=(minute-time%1440+1440)%1440+days*1440;return true;},
                audio:{tone(...entry){sounds.push(entry);}}};
            assert.ok(walks.actions(c).some(a=>a.id===p.id),p.id);
            options=[];walks.act(p.id,c);
            if(choice!==undefined) {
                const op=typeof choice==='string'?options.find(o=>o.label.includes(choice)):options[choice];
                assert.ok(op&&op.label!=='Закрыть',id+' '+i+' missing '+choice+' in '+options.map(o=>o.label));
                op.run();
            }
            const saved=JSON.parse(JSON.stringify(walks.save()));
            walks=createWalks(null);walks.restore(saved);
            return test;
        },
        state(){return walks.save().states[id];},
        sounds(){return sounds;},
        check(){assert.equal(test.state()?.done,true,'история '+id);return test;}
    };
    return test;
}

test('all ten courtyard stories can be played via nearby actions, continuing after reloads',()=>{
    assert.equal(visit(31).at(0,0).at(1,0).at(2,1).state().stage,3);
    visit(32).at(0,0).at(0,1).check();
    visit(33).at(0,0).at(0,0).at().check();
    visit(34).at(0,0).at(1,0).at(1,1).check();
    visit(35).at(0,0).at(1,1).at(2).check();
    visit(36).at(0,0).at(1,0).check();
    const book=visit(37).time(0,400).at(0,1).at(1,0).at(1).check();
    assert.equal(book.state().suspect,'Дворник');
    visit(38).at(0,0).at(1,1).check();
    visit(39).at(0,1).at(0,2).at(0,0).check();
    visit(40).time(0,400).at(0,0).at(0,0).at(0,0).check();
});

test('all ten institutions retain the actual selections, time windows and outcomes',()=>{
    const bus=visit(41).time(0,615).at(0,0).at(0,2).at(2,0).at(2).check();
    assert.equal(bus.state().book,'Канальские сказки');
    visit(42).time(1,650).at(0,0).at(0,0).at(0,1).check();
    visit(43).at(0,1).at(1,0).at(1).check();
    visit(44).at(0,2).at(0,0).at(0,1).check();
    visit(45).at(0,0).at(0,1).at(1).check();
    visit(46).at(0,0).at(0,1).at(1,0).at(1,1).check();
    visit(47).at(0,0).at(1,0).at(1,0).check();
    for(const [i,move] of ['e4','d4'].entries())assert.equal(visit(48).at(0,i).at(0,0).at().check().state().move,move);
    const tune=visit(49);
    for(let j=0;j<4;j++)tune.at(0,1);
    tune.check();
    assert.deepEqual(tune.sounds().slice(-2).map(row=>row[0]),[440,440]);
    visit(50).at(0,0).at(1,0).check();
});

test('ten nature sightings react to the calendar, the weather and repeat visits',()=>{
    const birds=visit(51).time(0,500).at().at(0,1).at(1).at(1,1).at(2).check();
    assert.equal(birds.state().seen,7);
    visit(52).at(0,0).at(1,0).at(1).check();
    const sky=visit(53).time(0,420).weather({id:'snow'}).at();
    assert.equal(sky.state()?.done,undefined);
    sky.weather({id:'clear'}).at(0,1).check();
    visit(54).at().weather({gustX:.10,gustZ:.65}).at(1).check();
    const ice=visit(55).time(0,800).at(0,0).at(0,0).check();
    assert.equal(ice.sounds().length,3);
    visit(56).at(0,0).at(1,0).check();
    visit(57).time(1,500).at(0,0).at(1,0).at(1).check();
    visit(58).at(0,0).at(1,0).at(1,0).at(1,0).at(1,0).at(1).check();
    visit(59).at(0,0).check();
    visit(60).at(0,2).check();
});

test('all 53 neighborhood observation points are reachable and their 3D stages render finite geometry',()=>{
    assert.equal(local.length,53);
    const group=new T.Group();
    const gameWeather={id:'clear',temperature:-4,gustX:.2,gustZ:.7};
    const found=new Set();
    for(const p of local){
        if(p.zone==='street') {
            assert.ok(clearDisc(p,.31,groundHeight(p.x,p.z),[]),p.id+' blocked');
            const end=routeTo({x:15,z:26},p,'walk').path.at(-1);
            assert.ok(end&&Math.hypot(end.x-p.x,end.z-p.z)<=2,p.id+' disconnected');
        } else assert.deepEqual(moveInHouse(p.x,p.z,0,0,.31,p.y),{x:p.x,z:p.z});
        const view=makeView(group,p);
        const a={c:{calendarMinutes:505,minutes:505,player:p,dt:.1,weather:gameWeather,sim:{cars:[]}},day:0,minutes:505,elapsed:30,i:p.i,s:{},sound(){}};
        view.draw?.(a);
        view.draw?.({...a,day:5,s:{done:true,pass:28,packed:true,day:1,planted:2,move:'d4',fitted:true,seen:4}});
        let meshes=0;
        view.root.traverse(node=>{
            if(!node.isMesh)return;
            meshes++;const positions=node.geometry.getAttribute('position').array;
            assert.ok(positions.every(Number.isFinite),p.id+' has non-finite vertices');
        });
        assert.ok(meshes>0,p.id);found.add(p.story.id);view.dispose();
    }
    assert.equal(found.size,30);
    assert.equal(stories.filter(s=>found.has(s.id)).length,30);
});
