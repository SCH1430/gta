'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {createWalks,points}=require('../game/kanalsk-walks.js');

function outing(){
    let game=createWalks(null), menu=[];
    const c={player:{},zone:'street',car:null,sim:{elapsed:18},minutes:1080,calendarMinutes:1080,
        choose(title,opts){menu=opts;},audio:{tone(){}},notify(){},record(){},persist(){},addMapPin(){},
        waitUntil(m,extra=0){this.calendarMinutes+=(m-this.minutes+1440)%1440+extra*1440;this.minutes=m;return true;}};
    function at(no,i=0,...labels){
        const p=points.find(p=>p.story.id===no&&p.i===i);assert.ok(p);
        Object.assign(c.player,{x:p.x,y:p.y,z:p.z});c.zone=p.zone;menu=[];
        assert.ok(game.actions(c).some(a=>a.id===p.id),p.id+' unplayable at its location');
        game.act(p.id,c);
        for(const label of labels){
            const item=menu.find(x=>x.label.startsWith(label));
            assert.ok(item,p.id+' expected '+label+' among '+menu.map(x=>x.label));item.run();
        }
    }
    function reload(){
        const old=JSON.parse(JSON.stringify(game.save()));
        game=createWalks(null);game.restore(old);assert.deepEqual(game.save(),old);
    }
    return {at,c,reload,state:n=>game.save().states[n]??{}};
}

test('61–70: play both sled roles, adapt a throw to evening ice, navigate stamped routes and switch maze roles',()=>{
    const {at,c,reload,state}=outing();
    at(61,0,'Толкаю я');c.sim.elapsed+=11;at(61,1);reload();c.sim.elapsed+=9;at(61);assert.equal(state(61).best,20);
    at(62,0,'Мягкий');assert.equal(state(62).run,5.4);at(62,0,'Сильный');assert.ok(state(62).best<.01);
    for(const s of ['левую связку','середину','правую связку'])at(63,0,'В '+s);assert.equal(state(63).mask,31);
    at(64,0,'Левому');at(64,0,'Отвести');assert.equal(state(64).goals,1);
    at(65,0,'Взять карточку');at(65,3);at(65,1);reload();at(65,2);at(65);assert.equal(state(65).best,'+◇○');assert.equal(state(65).issued,false);
    at(66,0,'Дать обнюхать');at(66,0,'Левый');assert.equal(state(66).search,true);at(66,0,'Средний');assert.equal(state(66).round,1);
    at(67,0,'На правом');assert.equal(state(67).luff,true);at(67,0,'На левом');at(67,0,'На правом');assert.equal(state(67).trips,1);
    at(68,0,'Зелёный');at(68,1);at(68,2);c.sim.elapsed+=32;at(68);assert.equal(state(68).time,32);
    at(69,0,'Идти по голосу');at(69,1);at(69,2);at(69,3);at(69,0,'Подсказывать');
    for(const turn of ['Направо','Налево','Прямо'])at(69,0,turn);assert.equal(state(69).mode,'');
    at(70,0,'Разбег от забора');at(70,0,'На краю');at(70,0,'Позвать дворничиху');assert.ok(state(70).best>5.7);assert.equal(state(70).nina,true);
});

test('71–80: staged performances, movable type, physical souvenirs, printed batch, fading lanterns and scale harbour',()=>{
    const {at,c,reload,state}=outing();
    for(const action of ['Вывести буксир','Опустить стрелу','Поклониться'])at(71,0,action);assert.equal(state(71).shows,1);
    for(const l of 'АРИМ')at(72,0,'Поставить «'+l);at(72,0,'Опустить');assert.equal(state(72).print,'МИРА');
    for(const i of [2,3,1])at(73,i);
    for(const n of ['якорь','сосна','зубчатое'])at(73,0,'Пришить · '+n);assert.equal(state(73).cloth,'231');
    at(74,0,'Быстро');at(74,0,'На одну');assert.equal(state(74).gear,4);assert.equal(state(74).slow,true);
    at(75,1);at(75,0,'Задвинуть');at(75,0,'Открыть');assert.equal(state(75).shut,false);assert.equal(state(75).wave,true);
    at(76,0,'Отметить');at(77,0,'Сдвинуть вправо');at(77,0,'Отпечатать');
    at(77,1,'Дождаться');reload();at(77,1);assert.equal(state(76).heard,true);assert.equal(state(77).offset,2);assert.equal(state(77).kept,true);
    at(78,0,'Шесть');assert.equal(state(78).count,6);assert.ok(state(78).expires>c.calendarMinutes);
    for(const action of ['К восточному','К восточному','К восточному','К южному','К южному'])at(79,0,action);
    assert.equal(state(79).wins,1);
    for(let n=0;n<4;n++)at(80,0,'Развернуть дальше');
    at(80,0,'Оставить следующий рисунок','Синего месяца');assert.equal(state(80).sky,2);
});

test('81–90: compare physical evidence, hear the shared note and solve ten neighbourhood mysteries',()=>{
    const {at,c,reload,state}=outing();
    at(81);at(81,1);at(81,2,'Раньше здесь');at(82,0,'Посмотреть под острым');at(82,1,'В окне напротив');
    at(83,0,'Слегка качнуть кружку 2');at(83,0,'Назвать','Вторую');
    at(84,0,'Попросить свести');at(84,0,'Прочитать весь');
    for(let i=0;i<3;i++)at(85,0,'Развернуть бумагу');
    at(85,0,'Берегите');at(85,0,'Берегите');assert.equal(state(85).framed,4);
    for(const m of ['Приложить','Промерить','Осмотреть потолок'])at(86,0,m);
    at(86,0,'Восстановить','Его внесли');reload();
    at(87);at(87,1);at(87,2,'Назвать общий','Одна и та же');
    at(88);at(88,1,'Лицевой стороной');
    for(let i=0;i<3;i++)at(89,0,'Повернуть');
    at(89,0,'Обвести');at(89,1);assert.equal(state(89).found,true);
    for(let i=1;i<=3;i++)at(90,i);
    at(90,0,'Встать на латунную');assert.equal(state(90).seen,7);
    for(const id of [81,82,83,86,87,88,90])assert.equal(state(id).solved,true,String(id));
    assert.equal(state(84).read,true);
});

test('the snow maze walls stop feet and every spoken turn has a walkable corridor inside the courtyard',()=>{
    const {mazeSolids,mazeOrigin}=require('../game/kanalsk-snow-maze-layout.js');
    const {isBlocked}=require('../game/world-layout.js'),{routeTo}=require('../game/ui-navigation.js');
    for(const wall of mazeSolids){
        assert.ok(wall.h>=1.8);
        assert.ok(isBlocked(wall.x,wall.z,.27));
    }
    const markers=points.filter(p=>p.story.id===69);
    for(let i=1;i<markers.length;i++){
        const path=routeTo(markers[i-1],markers[i],'walk').path;
        const last=path.at(-1);
        assert.ok(Math.hypot(last.x-markers[i].x,last.z-markers[i].z)<.9);
        for(const p of path){
            assert.ok(Math.abs(p.x-mazeOrigin.x)<9 && p.z<=mazeOrigin.z+.01,'waypoint outside courtyard');
            assert.ok(!isBlocked(p.x,p.z,.29),'solid waypoint');
        }
    }
});

test('the projection screen renders once per pass, restores the main viewport and keeps a street projection without a render target',()=>{
    const T=require('../engine/three.module.min.js'),{makeView}=require('../game/kanalsk-walks.js');
    const location=points.find(p=>p.story.id===75&&!p.i);
    for(const canRender of [true,false]){
        const scene=new T.Scene(),view=makeView(scene,location),p={x:location.x,z:location.z};
        const frame={s:{wave:true},elapsed:2,minutes:1080,day:0,c:{player:p,sim:{people:[],cars:[]}}};
        view.draw(frame);
        const screen=view.root.children.find(o=>o.material?.isMeshBasicMaterial);
        const street=view.root.getObjectByName('Перевёрнутый фасад в проекции');
        assert.ok(screen&&street.visible);
        let rendered=0;const initial={},viewport=new T.Vector4(2,3,640,400),scissor=new T.Vector4(1,1,512,256);
        const gl={isWebGLRenderer:true,shadowMap:{autoUpdate:true},test:true,target:initial,viewport,scissor,
            getRenderTarget(){return this.target;},setRenderTarget(t){this.target=t;},getViewport(v){return v.copy(this.viewport);},
            setViewport(v){this.viewport=v;},getScissor(v){return v.copy(this.scissor);},setScissor(v){this.scissor=v;},
            getScissorTest(){return this.test;},setScissorTest(x){this.test=x;},clear(){},render(){
                rendered++;assert.equal(screen.visible,false);screen.onBeforeRender(this,scene);
                if(!canRender)throw Error('No offscreen target');
            }};
        screen.onBeforeRender(gl,scene);assert.equal(rendered,1);
        assert.equal(gl.target,initial);assert.deepEqual(gl.viewport,viewport);assert.deepEqual(gl.scissor,scissor);
        assert.equal(gl.test,true);assert.equal(gl.shadowMap.autoUpdate,true);assert.equal(screen.visible,true);
        view.draw(frame);assert.equal(street.visible,!canRender);
        frame.s.shut=true;view.draw(frame);assert.equal(screen.visible,false);assert.equal(street.visible,false);
        view.dispose();
    }
});
