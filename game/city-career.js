"use strict";
const {groundHeight}=require('./world-layout.js');
const {clearDisc}=require('./collision.js');
const {warmRoute}=require('./warm-route.js');
const stops=[
    {x:-43,z:30,label:'Канальные гаражи'},
    {x:26,z:30,label:'Рынок «Спектр»'},
    {x:46,z:-20,label:'Восточная'},
    {x:12,z:-46,label:'Депо'},
    {x:-50,z:-18,label:'Западный двор'}
];
const contacts = {
    inna:['Инна','Рынок принимает поставки у южного входа.','Сегодня оставила вам премию за доставку.'],
    semen:['Семён','Расписание висит в депо.','О вашей работе уже говорят по рации.'],
    tonya:['Тоня','За инструментом заезжайте к гаражам.','Для своих у меня есть запасной комплект.'],
    lesha:['Лёша','У рынка часто ищут попутчиков.','Надёжным водителям дают чаевые.']
};
const careers = {
    warm:warmRoute,
    courier:{title:'Курьер',person:'inna',pay:480,route:[1,3],steps:['Взять посылку у рынка','Передать посылку в депо']},
    taxi:{title:'Такси',person:'lesha',pay:760,kind:'taxi',vehicle:'fleet-mayak',route:[0,2],steps:['Забрать пассажира','Высадить пассажира']},
    mechanic:{title:'Выездной механик',person:'tonya',pay:690,route:[0,2,0],steps:['Взять инструменты','Заменить ремень генератора','Вернуть инструмент']},
    bus:{title:'Маршрутка № 77',person:'semen',pay:1180,kind:'van',vehicle:'fleet-shuttle',route:[3,2,1,0],steps:['Взять двух пассажиров','Высадить одного, принять двоих','Высадить двоих','Высадить последнего пассажира']},
    lost:{title:'Потерянная сумка',person:'inna',pay:270,route:[4,1],steps:['Подобрать сумку','Отнести находку Инне'],event:true},
    help:{title:'Помощь на дороге',person:'tonya',pay:320,route:[3,4],steps:['Взять запаску у диспетчера','Помочь сменить колесо'],event:true},
    transfer:{title:'Опоздал на смену',person:'semen',pay:420,route:[1,3],steps:['Взять попутчика','Подвезти к проходной'],kind:'any',event:true}
};
// Numbered stops belong to the bus line. Local deliveries can have their own addresses.
const routePoint=p=>typeof p==='number'?stops[p]:p;
const property={
    flat:{title:'Квартира у канала',price:2900,benefit:'Отдых до утра и 180 ₽ за сдачу комнаты за каждый рабочий день'},
    bay:{title:'Второй гаражный бокс',price:2400,benefit:'Ещё четыре места для личных машин'},
    shop:{title:'Мастерская',price:4200,benefit:'Надбавка 350 ₽ за выезд механика и бесплатный ремонт раз в день'}
};
const offers={'fleet-mayak':1750,'market-sedan':2150,'fleet-volna':2600,'fleet-taiga':3250,'fleet-iskra':4550};
const number=(n,max=1e9)=>Number.isFinite(n)?Math.max(0,Math.min(max,n)):0;
const ids=(arr,catalog)=>[...new Set(Array.isArray(arr)?arr.filter(k=>typeof k==='string'&&Object.hasOwn(catalog,k)):[])];
const canAct=s=>!s.home.inside&&!s.wanted&&!s.transition&&!s.home.door&&!s.tramRider.onboard&&!s.exchange;
const day=t=>Math.floor(t/1440);
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const events=Object.keys(careers).filter(k=>careers[k].event);
class CityCareer {
    constructor(saved={},now=0,balance=0) {
        const s=saved||{};
        this.season=Object.hasOwn(require('./city-calendar.js').seasons,s.season)?s.season:'auto';
        this.properties=ids(s.properties,property);
        this.owned=ids(s.owned,offers);
        this.counts=Object.fromEntries(Object.keys(careers).map(k=>[k,Math.floor(number(s.counts?.[k]))]));
        this.calls=Object.fromEntries(Object.keys(contacts).map(k=>[k,Math.floor(number(s.calls?.[k]))]));
        this.offer=events.includes(s.offer)?s.offer:null;
        this.bulletin=typeof s.bulletin==='string'?s.bulletin.slice(0,210):null;
        this.nextEvent=number(s.nextEvent)||now+22;
        this.serviced=Number.isInteger(s.serviced)?s.serviced:-1;
        this.rentDay=Number.isInteger(s.rentDay)?s.rentDay:-1;
        this.trips=Math.floor(number(s.trips));
        const a=s.active;
        this.active=a && typeof a.id==='string' && Object.hasOwn(careers,a.id) ?
            {id:a.id,step:Math.floor(number(a.step,careers[a.id].steps.length-1)),vehicle:typeof a.vehicle==='string'?a.vehicle.slice(0,64):null} : null;
        if(this.task===warmRoute&&this.active.step>0&&Number.isSafeInteger(a.collectedAt)&&a.collectedAt>=0){
            this.active.collectedAt=a.collectedAt;
            this.active.lastMinute=Number.isSafeInteger(a.lastMinute)&&a.lastMinute>=a.collectedAt?a.lastMinute:a.collectedAt;
        }
        this.ledger=Array.isArray(s.ledger)?s.ledger.filter(e=>Number.isSafeInteger(e?.sum)&&typeof e.title==='string').slice(-18).map(e=>({sum:e.sum,title:e.title.slice(0,72)})):[];
        this.metres=number(s.metres);
        this.income=number(s.income);
        this.cost=number(s.cost);
        this.balance=number(balance);
        this.shots=Math.floor(number(s.shots));
        this.announcement=number(s.announcement,100);
        this.closed=s.closed&&typeof s.closed==='object' ? Object.fromEntries(
            ['income','cost','metres','work','trips','photos'].map(k=>[k,Math.floor(number(s.closed[k]))])) : null;
        this.photos=[];
        for(const photo of Array.isArray(s.photos)?s.photos.slice(-6):[])
            if(typeof photo?.src==='string'&&photo.src.length<180000&&/^data:image\/jpeg;base64,[a-z0-9+/]+=*$/i.test(photo.src))
                this.photos.push({src:photo.src,label:String(photo.label??'Фото').slice(0,80)});
    }
    save(){return structuredClone({...this,balance:undefined});}
    get task(){return this.active && careers[this.active.id];}
    get point(){return this.task && routePoint(this.task.route[this.active.step]);}
    get total(){return Object.values(this.counts).reduce((a,b)=>a+b,0);}
    get level(){return Math.min(5,1+Math.floor(this.total/3));}
    trust(person){return Object.keys(careers).reduce((n,k)=>n+(careers[k].person===person?this.counts[k]:0),0);}
    pay(id){
        const job=careers[id];
        return job.pay+(this.level-1)*60+(this.trust(job.person)>=2?120:0)+(id==='mechanic'&&this.properties.includes('shop')?350:0);
    }
    reconcile(sim,title='Расходы в городе'){
        const sum=sim.money-this.balance;
        if(!sum)return;
        this.balance=sim.money;
        this.income+=Math.max(0,sum);
        this.cost+=Math.max(0,-sum);
        this.ledger.push({sum,title:sum>0&&title==='Расходы в городе'?'Оплата заказа':title});
        this.ledger=this.ledger.slice(-18);
    }
    transact(sim,sum,title){
        if(sim.money+sum<0)return false;
        this.reconcile(sim);
        sim.money+=sum;
        sim.saveCheckpoint();
        this.reconcile(sim,title);
        return true;
    }
    start(id,sim){
        if(this.active || !Object.hasOwn(careers,id) || (careers[id].event&&id!==this.offer)) return false;
        this.active={id,step:0,vehicle:null};
        if(this.offer===id)this.offer=null;
        return true;
    }
    get passengers(){
        if(!this.active?.vehicle)return 0;
        return this.active.id==='bus'?[0,2,3,1][this.active.step]:1;
    }
    updateDeliveryTime(time){
        const a=this.active;
        if(a?.collectedAt===undefined||!Number.isSafeInteger(time))return;
        // A checkpoint can rewind the campaign clock while the side job stays active.
        if(time<a.lastMinute)a.collectedAt=time-Math.min(warmRoute.hotMinutes,a.lastMinute-a.collectedAt);
        a.lastMinute=time;
    }
    hotMinutesLeft(time){
        const elapsed=time-this.active?.collectedAt;
        return elapsed>=0?Math.max(0,warmRoute.hotMinutes-elapsed):0;
    }
    goal(sim,time){
        if(!this.task)return null;
        const {title,steps,kind}=this.task;
        const car=sim.activeCar();
        const need=kind&&(!car||kind!=='any'&&car.kind!==kind||this.active.vehicle&&car.id!==this.active.vehicle);
        const hint=this.active.vehicle?'Вернитесь в машину рейса':kind==='van'?'Сядьте в «Ток-6»':kind==='taxi'?'Сядьте в «Маяк 21»':'Сядьте за руль';
        const timed=this.task===warmRoute&&this.active.step>0;
        const left=timed?this.hotMinutesLeft(time):0;
        const heat=timed?(left?' · До остывания '+left+' мин':' · Без премии'):'';
        return {title,goal:need?hint:steps[this.active.step]+' · '+this.point.label+(this.passengers?' · В салоне '+this.passengers:'')+heat,reward:this.pay(this.active.id)+(left?warmRoute.bonus:0)};
    }
    target(sim){
        if(!this.task)return null;
        const vehicle=this.active.vehicle||this.task.vehicle;
        if(vehicle && (!sim.activeCar() || this.active.vehicle && sim.driven!==vehicle || sim.activeCar().kind!==this.task.kind && this.task.kind!=='any')){
            const car=sim.cars.find(c=>c.id===vehicle);
            if(car)return {x:car.x,z:car.z,label:this.goal(sim).goal};
        }
        return this.point;
    }
    action(sim){
        if(!this.task||!canAct(sim)||distance(sim.player,this.point)>(this.task.radius??8))return null;
        if(sim.activeCar()&&distance(sim.activeCar(),this.point)>9)return null;
        const car=sim.activeCar(),kind=this.task.kind;
        if(kind&&(!car||kind!=='any'&&car.kind!==kind||this.active.vehicle&&car.id!==this.active.vehicle))return null;
        if(Math.abs(sim.player.speed)>.65||Math.abs(car?.speed??0)>.65||!kind&&car)return null;
        return {id:'life-step',label:this.task.steps[this.active.step]};
    }
    step(sim,time){
        if(!this.action(sim))return;
        const {id}=this.active,job=this.task;
        if(job.kind)this.active.vehicle=sim.driven;
        if(job===warmRoute&&this.active.step===0)this.active.collectedAt=this.active.lastMinute=time;
        this.updateDeliveryTime(time);
        if(++this.active.step<job.route.length)return {text:this.goal(sim,time).goal};
        const bonus=job===warmRoute&&this.hotMinutesLeft(time)>0?job.bonus:0;
        let pay=this.pay(id)+bonus;
        if(this.properties.includes('flat')&&day(time)>this.rentDay){pay+=180;this.rentDay=day(time);}
        this.counts[id]++;
        this.active=null;
        this.transact(sim,pay,job.title);
        const person=contacts[job.person];
        const note=job===warmRoute?(bonus?'Вахтёр уже разливает горячий кофе. Премия '+bonus+' ₽ включена.':'Вахтёр получил заказ. Кофе остыл, оплатила по обычной ставке.'):'Спасибо! Расчёт по заказу «'+job.title+'» отправлен.';
        return {done:true,text:job.title+' · +'+pay+' ₽',from:person[0],message:note+(this.trust(job.person)===2?' '+person[2]+' Теперь +120 ₽ за заказ.':'')};
    }
    roll(time,random=Math.random){
        if(this.offer||this.active||time<this.nextEvent)return;
        this.nextEvent=time+90;
        this.offer=events[Math.floor(random()*events.length)];
        return careers[this.offer];
    }
    buy(id,sim,garage){
        if(!Object.hasOwn(property,id)||this.properties.includes(id))return;
        const item=property[id];
        if(!this.transact(sim,-item.price,item.title))return 'Недостаточно средств';
        this.properties.push(id);
        if(id==='bay')garage.expand();
        return 'Куплено · '+item.title;
    }
    trade(id,sim,garage){
        if(!Object.hasOwn(offers,id))return;
        const car=sim.cars.find(c=>c.id===id);
        if(!car||car.carriedBy||car.auto||Math.abs(car.speed)>.45||sim.driven===id||sim.transition||this.active?.vehicle===id)return 'Машина занята. Завершите поездку и выйдите.';
        const price=this.price(car);
        if(this.owned.includes(id)){
            this.owned=this.owned.filter(k=>k!==id);
            garage.remove(id);
            if(sim.savedCar?.id===id)sim.savedCar=null;
            this.transact(sim,price,'Продажа машины');
            return 'Продано · +'+price+' ₽';
        }
        if(!garage.canAdd(id))return 'Нет места в гараже';
        if(!this.transact(sim,-price,'Покупка машины'))return 'Недостаточно средств';
        garage.add(id);
        this.owned.push(id);
        return 'Машина добавлена в личный гараж';
    }
    price(car){return Math.round(offers[car.id]*(this.owned.includes(car.id)?.64:1)*(.66+.34*number(car.health,100)/100));}
    station(sim){return canAct(sim)&&!sim.driven&&Math.abs(sim.player.speed)<1.5?stops.findIndex(p=>distance(sim.player,p)<9):-1;}
    ride(sim,garage,index,time,fare=35){
        const from=this.station(sim),point=stops[index];
        if(from<0||!point||from===index||this.active?.vehicle)return 'Подойдите к остановке пешком без пассажиров.';
        let dest;
        for(const [dx,dz] of [[0,5],[0,-5],[5,0],[-5,0],[0,6],[0,-6]]){
            const x=point.x+dx,z=point.z+dz,y=groundHeight(x,z);
            if(clearDisc({x,z},.36,y,sim.cars)&&!sim.people.some(p=>!p.onboard&&distance(p,{x,z})<.75)){dest={x,z,y};break;}
        }
        if(!dest)return 'Остановка занята. Попробуйте позже.';
        if(sim.money<fare)return 'Стоимость проезда '+fare+' ₽';
        garage.advanceWait((10-time%10)%10+((index-from+stops.length)%stops.length)*4);
        Object.assign(sim.hero,dest,{speed:0});
        this.trips++;
        this.transact(sim,-fare,'Автобус № 77');
        return 'Автобус № 77 · '+point.label;
    }
}
module.exports={CityCareer,contacts,property,careers,offers,stops,routePoint};
