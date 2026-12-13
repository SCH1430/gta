"use strict";
const T=require('../engine/three.module.min.js');
const {mask,instances}=require('./city-atmosphere.js');
const near=(a,b,r)=>Math.hypot(a.x-b.x,a.z-b.z)<r;
const turn=(p,q)=>{const a=Math.atan2(p.x-q.x,p.z-q.z)-p.yaw;return Math.atan2(Math.sin(a),Math.cos(a));};
function conversation(sim, weather) {
    if(sim.shiftOutcome) return sim.shiftOutcome==='archive' ?
        ['Журнал теперь открыт для всех?', 'Да, номер назвали вчера в эфире.'] :
        ['Слышал ночной эфир с канала?', 'Даже на другом берегу было слышно.'];
    if(sim.marketRestored)return ['У «Спектра» снова светло!', 'Слышишь? Генератор уже не барахлит.'];
    if(sim.mission>=3) return ['Вагон нашли на Восточной, слышал?', 'Теперь понятно, зачем перекрывали стрелку.'];
    if(sim.mission>=2) return ['Тоня фургон уже забрала?', 'Да, он опять в гараже.'];
    if(sim.mission) return ['Слышишь звон? Седьмой снова пошёл.', 'Отлично, успею к началу смены.'];
    if(weather.rain>.3) return [weather.season==='winter'?'Вода прямо под снегом.':'Опять дождь начался.', 'Давай под навес, пока не промокли.'];
    return [['Как до рынка быстрее?', 'По Канальной до остановки. Там сразу увидишь ряды.'],
        ['На вечернюю смену?', 'Ага, ещё надо забрать ключи в депо.'],
        ['Пойдём на набережную?', 'Давай после репетиции у ДК.']][Math.floor(sim.elapsed/25)%3];
}
function socialScene(scene,notify) {
    const cloud=instances(scene,'Дыхание на холоде',new T.PlaneGeometry(1,1),
        new T.MeshBasicMaterial({map:mask('steam'),color:'#e0edf3',transparent:true,depthWrite:false}),40);
    const pose=new T.Object3D(), position=new T.Vector3();
    let pair=null,next=12,last=0;
    function begin(sim,weather,canTalk,tier) {
        const t=sim.elapsed;
        if(t<last){pair=null;next=t+12;}
        last=t;
        cloud.count=0;
        cloud.material.opacity=tier>0?.39*(1-T.MathUtils.smoothstep(weather.temperature,-4,4)):0;
        if(!canTalk || pair && (!near(pair.a,sim.player,9)||!near(pair.a,pair.b,4)||t>pair.until)) pair=null;
        if(canTalk && !pair && t>=next) {
            next=t+3;
            const idle=sim.people.filter(p=>!p.cab&&!p.onboard&&!p.reaction&&near(p,sim.player,7)&&Math.abs(p.y-sim.player.y)<.75&&p.speed<1.85);
            for (const a of idle) {
                const b=idle.find(q=>q!==a&&near(a,q,3.4)&&Math.abs(turn(a,q))<1.8&&Math.abs(turn(q,a))<1.8);
                if(!b)continue;
                pair={a,b,lines:conversation(sim,weather),until:t+6,answered:false};
                a.wait=b.wait=6;
                next=t+34;
                notify('Рядом · '+pair.lines[0]);
                break;
            }
        }
        if(pair && !pair.answered && t>=pair.until-3) {pair.answered=true;notify('Рядом · '+pair.lines[1]);}
    }
    function reaction(p,player) {
        if(p.onboard||p.cab||p.reaction)return {};
        if(pair && (pair.a===p||pair.b===p)) {
            const speaking=pair.answered ? p===pair.b : p===pair.a;
            return {conversation:true,glance:turn(p,p===pair.a?pair.b:pair.a),speech:speaking?.13+.22*Math.abs(Math.sin(last*12)):0};
        }
        if(near(p,player,3.6) && Math.abs(turn(p,player))<1.45) return {glance:turn(p,player),nod:near(p,player,1.9)?1:0};
        return {};
    }
    function exhale(neck,p,seed,weather,camera) {
        if(!neck||cloud.count>=40||cloud.material.opacity<=0)return;
        const a=(last*.39+seed*.317)%1;
        if(a>.48)return;
        const f=a/.48, size=.08+Math.sin(f*Math.PI)*.20;
        position.set(0,.098,-.138);
        neck.localToWorld(position);
        pose.position.set(position.x-Math.sin(p.yaw)*f*.38+weather.gustX*f*.27,
            position.y+f*f*.23,position.z-Math.cos(p.yaw)*f*.38+weather.gustZ*f*.27);
        pose.quaternion.copy(camera.quaternion);
        pose.scale.set(size*1.38,size,1);
        pose.updateMatrix();
        cloud.setMatrixAt(cloud.count++,pose.matrix);
    }
    function finish() {cloud.visible=cloud.count>0; if(cloud.visible)cloud.instanceMatrix.needsUpdate=true;}
    return {begin,reaction,exhale,finish,cloud};
}
module.exports={socialScene,conversation};
