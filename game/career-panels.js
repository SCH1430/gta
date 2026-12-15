"use strict";
const {careers,contacts,property,offers,stops,routePoint}=require('./city-career.js');
const {vehicleNames}=require('./vehicle-cabin.js');
const {repairEquipment}=require('./vehicle-road.js');
const {assetUrl}=require('./local-assets.js');
const streetPhoto=()=>'<img class="k-warm-street" src="'+assetUrl('sky/kanalnaya.webp')+'" alt="Кофейня и пекарня напротив школы на Канальной">';
const btn=(id,title,value='')=>'<button type="button" class="k-job-btn" data-action="'+id+'" data-value="'+value+'">'+title+'</button>';
const card=(title,detail,buttons='')=>'<section class="k-job-card"><h3>'+title+'</h3><p>'+detail+'</p><div class="k-job-choices">'+buttons+'</div></section>';
const wrap=html=>'<div class="k-tour k-career">'+html+'</div>';
const money=n=>(n>0?'+':'')+n.toLocaleString('ru-RU')+' ₽';
const progress=n=>n>=5?'Друг':n>=2?'Доверяет':n?'Знакомы':'Новый контакт';
function achievements(life,sim,jobs){
    return [
        ['Первая получка',life.total>0,'Завершить подработку'],
        ['Универсал',['courier','taxi','mechanic','bus'].every(k=>life.counts[k]),'Попробовать все четыре профессии'],
        ['Свой человек',Object.keys(contacts).some(k=>life.trust(k)>=5),'Выполнить пять просьб одного человека'],
        ['Ключи на руках',life.properties.length>0,'Купить недвижимость'],
        ['На линии',life.trips>0,'Проехать на автобусе № 77'],
        ['Семейный альбом',life.shots>=3,'Сделать три снимка'],
        ['Дорога домой',life.metres>=10000,'Преодолеть десять километров'],
        ['Смена закрыта',sim.mission>=3&&jobs.receipt(95)&&jobs.receipt(94),'Пройти пять глав']
    ];
}
function careerPanels(ui,state){
    const panel=(id,title,draw)=>ui.registerPanel(id,title,()=>wrap(draw(state())));
    panel('careers','Работа и просьбы',({life:l,sim,time})=>{
        let body='<p>Разряд '+l.level+' / 5 · Выполнено '+l.total+' · На счету '+sim.money+' ₽</p>';
        if(l.active){
            const a=l.active,job=l.task,g=l.goal(sim,time);
            body+=card(g.title+' · '+(a.step+1)+' / '+job.steps.length,(a.id==='warm'?streetPhoto():'')+g.goal+' · '+g.reward+' ₽',
                btn('life-route','Проложить маршрут')+btn('life-cancel','Отказаться'));
        }
        for(const [k,j] of Object.entries(careers)){
            if(j.event&&k!==l.offer||k===l.active?.id)continue;
            const photo=k==='warm'&&!l.active?streetPhoto():'';
            const rule=j.hotMinutes?'Доставьте вахтёру кофе и булочки. Премия '+j.bonus+' ₽, если успеете за '+j.hotMinutes+' игровых минут после получения термоса.':j.kind==='taxi'?'«Маяк 21»':j.kind==='van'?'«Ток-6»':j.kind?'Любой автомобиль':'У точки выйти из машины';
            body+=card((j.event?'Просьба · ':'')+j.title+' · '+l.pay(k)+' ₽',photo+contacts[j.person][0]+' · '+rule+'<br>'+j.route.map(p=>routePoint(p).label).join(' → '),
                (l.active?'':btn('life-start','Принять',k))+(j.event?btn('life-skip','Пропустить'):''));
        }
        return body;
    });
    panel('contacts','Контакты и доверие',({life:l})=>'<p>Два заказа для знакомого дают надбавку 120 ₽. Пять заказов открывают статус друга.</p>'+
        Object.entries(contacts).map(([id,[name]])=>card(name,progress(l.trust(id))+' · Выполнено '+l.trust(id),btn('life-call','Позвонить',id))).join(''));
    panel('property','Недвижимость и счёт',({life:l,sim,escape})=>'<p>Баланс '+sim.money+' ₽ · Доход '+l.income+' ₽ · Расходы '+l.cost+' ₽</p>'+
        Object.entries(property).map(([k,v])=>card(v.title+(l.properties.includes(k)?' · В собственности':''),v.benefit,l.properties.includes(k)?
            k==='flat'?btn('life-rest','Отдохнуть до 08:00'):k==='shop'?btn('life-service','Обслужить машину в гараже'):btn('garage-log','Мои машины'):
            btn('life-buy','Купить за '+v.price+' ₽',k))).join('')+
        '<h3>Выписка</h3>'+l.ledger.slice().reverse().map(e=>'<p>'+escape(e.title)+' · '+money(e.sum)+'</p>').join(''));
    panel('market-cars','Автомобили с пробегом',({life:l,sim})=>'<p>Баланс '+sim.money+' ₽ · Покупка закрепляет машину за вашим гаражом. У ворот её можно вызвать из журнала.</p>'+
        Object.keys(offers).map(id=>{
            const c=sim.cars.find(x=>x.id===id);
            return c?card(vehicleNames[c.kind], 'Состояние '+Math.round(c.health)+' % · '+Math.round(Math.hypot(sim.hero.x-c.x,sim.hero.z-c.z))+' м',
                btn('life-trade',(l.owned.includes(id)?'Продать за ':'Купить за ')+l.price(c)+' ₽',id)+btn('life-find','На карте',id)):'';
        }).join('')+btn('garage-log','Личный гараж'));
    panel('bus-line','Автобус № 77',({life:l,sim,time,fare})=>{
        const from=l.station(sim);
        return '<p>Кольцевой маршрут каждые 10 минут. Проезд '+fare+' ₽. До отправления '+(10-time%10)%10+' мин. Подойдите к остановке пешком.</p>'+
            stops.map((p,i)=>card(p.label,from===i?'Вы здесь':Math.round(Math.hypot(p.x-sim.hero.x,p.z-sim.hero.z))+' м',
                from===i?'':from<0?btn('life-stop','К остановке',i):btn('life-ride','Ехать · '+((i-from+stops.length)%stops.length)*4+' мин',i))).join('');
    });
    panel('achievements','Достижения',s=>achievements(s.life,s.sim,s.jobs).map(([name,done,detail])=>card((done?'✓ ':'○ ')+name,detail)).join(''));
    panel('photo-mode','Свободная камера',()=>card('Снять город','Перетащите кадр, чтобы повернуть камеру. WASD или стрелки перемещают её, Q и E меняют высоту. Пробел делает снимок. Esc возвращает в игру.',btn('life-photo','Начать съёмку')+btn('album','Открыть альбом')));
    panel('album','Мой фотоальбом',({life:l,escape})=>'<p>В профиле хранятся шесть последних снимков. Всего сделано '+l.shots+'.</p>'+btn('life-photo','Новый снимок')+
        l.photos.map((p,i)=>'<figure><img src="'+p.src+'" alt="Снимок города"><figcaption>'+escape(p.label)+' · <a download="Kontur-'+(i+1)+'.jpg" href="'+p.src+'">Скачать</a> '+btn('life-delete','Удалить',i)+'</figcaption></figure>').reverse().join(''));
    return (id,v)=>{
        const {life:l,sim,garage,time,journal,audio,photo,jobs,follow,tracks}=state();
        let message;
        const route=p=>{
            if(sim.home.inside){message='Сначала выйдите на улицу';return;}
            if(p)ui.routeTo(p,sim.driven?'drive':'walk');
            ui.close();
        };
        if(id==='life-start'){
            if(jobs.active)message='Сначала завершите или отложите районный заказ';
            else if(sim.transition||sim.wanted||sim.exchange||sim.tramRider.onboard)message='Завершите текущее действие и выйдите на улицу';
            else if(sim.home.inside)message='Выйдите на улицу, чтобы начать работу';
            else if(l.start(v,sim)){route(l.target(sim));message=l.goal(sim).goal;}
        } else if(id==='life-cancel'){
            l.active=null;ui.clearRoute();message='Работа отменена';
        } else if(id==='life-route')route(l.target(sim));
        else if(id==='life-step'){
            const result=l.step(sim,time);
            if(!result)return;
            message=result.text;
            if(result.done){
                journal.add(result.from,result.message,time,true);
                l.bulletin='Сводка района · '+l.total+' поручений выполнено. '+result.message;
                ui.clearRoute(); audio.effect('cash');
            } else {audio.effect('switch');route(l.point);}
        } else if(id==='life-skip'){l.offer=null;l.nextEvent=time+35;}
        else if(id==='life-call'&&Object.hasOwn(contacts,v)){
            const person=contacts[v],trust=l.trust(v);
            const variants=[person[trust>=2?2:1],trust?'Хорошо, что позвонили. У нас уже '+trust+' общих дел.':'Будет минутка — загляните в список подработок.',time%1440<480?'На улице ещё тихо. Берегите себя.':'Всё в порядке, на связи.'];
            const line=variants[(l.calls[v]++ + Math.floor(time/1440))%variants.length];
            journal.add(person[0],line,time,true);
            ui.close();message=person[0]+' · '+line;
        } else if(id==='life-buy')message=l.buy(v,sim,garage);
        else if(id==='life-rest'){
            if(!l.properties.includes('flat')||sim.driven||sim.wanted||sim.transition||sim.tramRider.onboard||sim.exchange||jobs.active||l.active||sim.home.door)message='Закончите рейс и остановитесь пешком';
            else{garage.advanceWait((480-time%1440+1440)%1440||1440);message='Вы отдохнули до восьми утра';}
        } else if(id==='life-service'){
            if(!l.properties.includes('shop')||sim.wanted||sim.transition)return;
            const c=sim.garageCar(),day=Math.floor(time/1440);
            if(!c||!sim.atGarage()||Math.abs(c.speed)>.5)message='Остановите машину в гараже';
            else if(l.serviced===day)message='Следующее обслуживание завтра';
            else{repairEquipment(c);c.health=100;sim.commitGarageService(c,0);l.serviced=day;message='Мастерская вернула машину в строй';}
        } else if(id==='life-trade')message=l.trade(v,sim,garage);
        else if(id==='life-find'){
            const c=sim.cars.find(c=>c.id===v);
            if(c)route({x:c.x,z:c.z,label:vehicleNames[c.kind]});
        } else if(id==='life-stop')route(stops[Number(v)]);
        else if(id==='life-ride'){
            const before=l.trips;
            message=l.ride(sim,garage,Number(v),time,state().fare);
            if(l.trips!==before){ui.close();ui.clearRoute();follow.reset(sim.hero.yaw);tracks.clear();}
        } else if(id==='life-photo'){ui.close();photo.start();}
        else if(id==='life-delete'&&l.photos[Number(v)])l.photos.splice(Number(v),1);
        if(message)ui.notify(message);
    };
}
module.exports={careerPanels,achievements};
