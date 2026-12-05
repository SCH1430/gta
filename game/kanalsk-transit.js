'use strict';

const { steel, dark, wood, brass, snow, minute, clamp, part, worker, animatePerson, wheel, pick, message, route, scene } = require('./kanalsk-workshop-props.js');
const { groundHeight } = require('./world-layout.js');
const { clearDisc } = require('./collision.js');
const red = '#ae5947', green = '#63826a', cream = '#d6c5a2';
const tau=Math.PI*2;
function truck(b, x, z, kind) {
    const milk=kind==='milk',bus=kind==='bus',l=bus?5.1:4.5,tint=bus?'#b69e62':milk?'#869786':'#a37557';
    b.box(x,.59,z,1.77,.24,l,dark);b.box(x,1.34,z-l*.30,1.81,1.34,1.59,tint);
    b.box(x,1.58,z-l*.30-.804,1.58,.56,.024,'#91a6a9');b.box(x,1.96,z-l*.30,1.90,.11,1.64,cream);
    for(const s of [-1,1]){b.box(x+s*.916,1.59,z-l*.30,.035,.49,1.00,'#9daead');b.box(x+s*.65,.99,z-l*.30-.81,.27,.18,.033,'#ead8a1');
        for(const dz of [-l*.30,l*.33])wheel(b,x+s*.94,.37,z+dz,.35);}
    if(bus){b.box(x,1.37,z+.77,1.82,1.44,3.56,tint);b.box(x,2.10,z+.77,1.91,.12,3.65,cream);
        for(const s of [-1,1])for(let j=0;j<4;j++)b.box(x+.919*s,1.72,z-.53+j*.86,.022,.56,.67,'#96adaf');
        b.box(x,1.30,z+2.57,1.30,.68,.025,'#98abad');}
    else {b.box(x,.84,z+.75,1.86,.16,2.85,wood);
        for(const s of [-1,1])b.box(x+s*.90,1.11,z+.75,.08,.53,2.85,tint);}
}
function fish(b,x,y,z,col) {
    b.ball(x,y,z,.163,.07,.046,col);b.tri([x-.093,y,z],[x-.215,y+.078,z],[x-.215,y-.064,z],col);b.ball(x+.12,y+.023,z+.034,.014,.014,.011,dark);
}
function transport(a, dest, duration) {
    const sim=a.c.sim;
    if(a.c.zone!=='street'||a.c.car||sim.driven||sim.wanted||sim.transition||sim.home?.door||sim.tramRider?.onboard||sim.exchange) {
        message(a,'Водитель ждёт пешего пассажира, который может покинуть остановку.');return false;
    }
    const [x,z]=dest,cars=sim.cars??[];
    let arrival;
    for(const [dx,dz] of [[0,0],[.9,0],[-.9,0],[0,.9],[0,-.9],[1.5,1.5],[-1.5,1.5]]){
        const p={x:x+dx,z:z+dz};p.y=groundHeight(p.x,p.z);
        if(clearDisc(p,.36,p.y,cars)&&!(sim.people??[]).some(h=>Math.hypot(h.x-p.x,h.z-p.z)<.65)){arrival=p;break;}
    }
    if(!arrival) {message(a,'Высадка сейчас занята. Водитель предлагает немного подождать.');return false;}
    if(!a.wait((a.minutes+duration)%1440)) return false;
    sim.stopDistrictMotion();
    Object.assign(sim.hero,arrival,{speed:0,yaw:0});
    return true;
}

const cableway=scene(21,'Карьерная канатная дорога','Следите за тенью ковша и определите по поворотной станции гружёную ветвь.',[
    [-388,-54,'Послушать поворотную станцию']
],a=>{
    a.menu('На дальней ветви в ковшах виден щебень. Ближнюю слышно звонче: пустые стенки ударяются об упор.',[
        ['Послушать пустой ковш',()=>{a.sound(650,.49);a.sound(433,.38,.23);message(a,'Два звонких удара тонкого металла.');}],
        ['Послушать гружёный ковш',()=>{a.sound(125,.16);message(a,'Ролик тяжело перекатился через опору.');}],
        ...pick(a,['Гружёная ветвь ближе','Гружёная ветвь дальше'],n=>n?a.change({done:true},'На дальней ветви ковши едут к дробилке с рудой.'):message(a,'На ближней ветви видно дно пустых ковшей.'))
    ]);
},v=>{
    v.mesh(b=>{for(const x of [-8,8]){for(const z of [-3.50,-5.6]){b.rod([x-.76,0,z],[x,4.3,z],.07,steel,true);b.rod([x+.76,0,z],[x,4.3,z],.07,steel,true);}
        b.rod([x,4.35,-3.68],[x,4.35,-5.47],.09,dark,true);}
        for(const z of [-3.50,-5.6])b.rod([-9,4.40,z],[9,4.40,z],.024,dark);});
    const skips=[];
    for(let i=0;i<6;i++){const loaded=i%2;
        const m=v.mesh(b=>{b.rod([0,0,0],[0,-.64,0],.023,steel);b.box(0,-.98,0,.94,.11,.64,dark);
            for(const s of [-1,1]){b.box(0,-.76,s*.31,.94,.45,.055,steel);b.box(s*.47,-.76,0,.053,.45,.66,steel);}
            if(loaded)for(let j=0;j<5;j++)b.ball((j-2)*.151,-.59,.08*Math.sin(j),.14,.11,.12,'#756c60');},'Карьерный ковш');
        const shadow=v.mesh(b=>b.ball(0,.021,0,.57,.009,.34,'#a4adaa'),'Тень ковша');
        skips.push({m,shadow,loaded});
    }
    let last=-1;
    return a=>{skips.forEach(({m,shadow,loaded},i)=>{const t=((a.elapsed*.042+Math.floor(i/2)/3)%1),x=(t-.5)*16*(loaded?-1:1);m.position.set(x,4.33,loaded?-5.6:-3.5);
        m.rotation.z=.045*Math.sin(t*tau);shadow.position.set(x+.92,0,m.position.z+.64);});
        const beat=Math.floor(a.elapsed*.252);if(beat!==last&&Math.hypot(a.c.player.x+388,a.c.player.z+54)<14){last=beat;a.sound(beat%2?158:586,beat%2?.12:.38);}
    };
});

const buoyCols=[red,green,red];
function buoy(b,x,y,z,scale,col) {
    b.rod([x,y+.04*scale,z],[x,y+.36*scale,z],.29*scale,col);b.ball(x,y+.32*scale,z,.35*scale,.24*scale,.35*scale,col);
    b.rod([x,y+.39*scale,z],[x,y+.93*scale,z],.084*scale,col);b.ball(x,y+.96*scale,z,.10*scale,.10*scale,.10*scale,'#d1c688');
}
const buoys=scene(22,'Зимовка речных буёв','Расставьте малые буи по отметкам на деревянном фарватере.',[
    [91,310,'Расставить речные знаки на макете']
],a=>{
    const n=a.s.placed||0;
    if(n>=3)return message(a,'Все три буя стоят на своих местах: 12 справа, 15 слева, 18 справа. Бакенщик закрыл журнал до весны.');
    const num=[12,15,18][n],correct=n%2===0?1:0;
    a.menu('Буй № '+num+' '+(n===1?'зелёный':'красный')+'. На схеме стрелка указывает вверх по течению; красные метки на правой кромке.',pick(a,['Левая кромка','Правая кромка'],k=>
        k===correct?a.change({placed:n+1,done:n===2},'Буй № '+num+' установлен на макете.'):message(a,'Цвет на лоции не совпал. Бакенщик показывает нужную кромку.')));
},v=>{
    v.mesh(b=>{b.box(0,.84,-.92,2.11,.15,.99,wood);for(const x of [-.80,.80])b.box(x,.42,-.92,.10,.84,.61,dark);
        b.box(0,.93,-.92,1.95,.04,.81,'#94b6bb');
        for(let i=0;i<3;i++)buoy(b,(i-1)*1.16,0,-2.52,1.32,buoyCols[i]);});
    const minis=buoyCols.map((col,i)=>v.mesh(b=>buoy(b,(i-1)*.58,.96,i%2?-1.17:-.68,.31,col)));
    return a=>minis.forEach((m,j)=>m.visible=j<(a.s.placed||0));
});

const convoyStart=23*60;
const convoy=scene(23,'Ночная перевозка огромной ёмкости','В 23:00 длинный автопоезд проходит поворот. Выберите место для общего плана.',[
    [-724,-212,'Дождаться автопоезда на внутреннем углу'],[-705,-194,'Снять автопоезд с внешнего угла']
],a=>{
    const previous=a.s.photo&&a.photo?[['Посмотреть последний кадр',()=>a.photo(a.s.photo,'Терминальная улица · ночной автопоезд')]]:[];
    if(a.minutes<convoyStart||a.minutes>=convoyStart+15){
        a.menu('Негабаритный груз согласован на 23:00–23:15.',[['Подождать до 23:00',()=>a.wait(convoyStart)],...previous]);return;
    }
    if(!a.i)return route(a,1,'С этого угла цистерну загораживает кабина. Внешний угол отмечен.');
    a.menu('С внешнего угла видны цистерна и хвост платформы.',[['Снять автопоезд',()=>{
        const p=(a.minutes-convoyStart)*Math.PI/30;
        const src=a.c.snapshotAt?.([-705,-194,2.10],[-724+8*Math.sin(p)-2.9*Math.cos(p),-212+8*Math.cos(p)+2.9*Math.sin(p),1.65]);
        a.change(src?{photo:src,day:a.day,done:true}:{day:a.day,done:true},'Цистерна и хвост платформы вошли в один кадр. Знак вернут после прохода.');
        if(src&&a.photo)a.photo(src,'Терминальная улица · ночной автопоезд');
    }],...previous]);
},(v,i)=>{
    if(i){v.sign('ОБЗОР ПОВОРОТА',0,1.4,-1.1,1.43,.28);return;}
    const train=v.mesh(b=>{truck(b,0,0,'tug');b.box(0,.79,6.79,2.32,.34,9.12,steel);
        b.rod([0,2.02,2.64],[0,2.02,10.91],1.12,'#aea995');
        for(const z of [2.61,4.3,8.8,10.94])b.rod([0,2.02,z-.049],[0,2.02,z+.049],1.14,'#86877a');
        for(const s of [-1,1])for(const z of [8.51,9.41,10.31])wheel(b,s*1.12,.37,z,.36);},'Низкорамный автопоезд с ёмкостью');
    const sign=part(v,2.5,0,2.8,'Съёмный дорожный знак',b=>{b.box(0,1.13,0,.07,2.26,.07,steel);b.box(0,2.15,0,.53,.53,.04,cream,[0,0,.785]);});
    return a=>{const t=(a.minutes-convoyStart)/15;train.visible=t>=0&&t<1;sign.rotation.z=train.visible?1.48:0;
        if(train.visible){const p=t*Math.PI/2;train.position.set(8*Math.sin(p),0,8*Math.cos(p));train.rotation.y=-Math.PI/2+p;}};
});
convoy.viewDistance=57;

const fishWagon=scene(24,'Вагон с живой рыбой','Посчитайте партии рыбы при пересадке в три бассейна.',[
    [143,-54,'Принять живую рыбу на станции']
],a=>{
    const n=a.s.tank||0;if(n===3)return message(a,'В ведомости три полных бассейна. Мальки видны под решёткой.');
    const correct=[3,5,4][n];
    a.menu('Над открытой ёмкостью счётчик. В партии '+correct+' рыбы. Каждым нажатием переносите одну в бассейн.',[
        ['Пересадить одну рыбу',()=>{a.sound(158,.10);a.change({count:Math.min(correct+1,(a.s.count||0)+1)},'На счётчике '+Math.min(correct+1,(a.s.count||0)+1)+'.');}],
        ['Сдать бассейн',()=>a.s.count===correct?a.change({tank:n+1,count:0,done:n===2},'Бассейн принят. Рыба ушла под подогреваемую решётку.'):a.change({count:0},'Отметка и количество не совпали. Партию пересчитали с нуля.')]
    ]);
},v=>{
    v.mesh(b=>{b.box(0,1.65,-4,5.7,2.43,2.27,'#62766d');b.box(0,2.96,-4,5.99,.19,2.48,snow);b.box(.28,1.62,-2.85,1.27,1.96,.05,dark);
        for(const x of [-2.12,2.12])b.rod([x,.41,-5.05],[x,.41,-2.95],.39,dark);
        for(const x of [-1.45,0,1.45]){b.rod([x,.07,-1.18],[x,.54,-1.18],.58,'#889295');b.rod([x,.53,-1.18],[x,.55,-1.18],.51,'#729a9e');}});
    const shoal=[0,1,2].map((k)=>part(v,(k-1)*1.45,.58,-1.18,'Мальки в бассейне',b=>{for(let j=0;j<3;j++)fish(b,.26*Math.cos(j*2),0,.23*Math.sin(j*2),'#738079');}));
    return a=>shoal.forEach((m,j)=>{m.visible=j<(a.s.tank||0)||(j===(a.s.tank||0)&&a.s.count>0);m.rotation.y=a.elapsed*.54+j;});
});

const turntable=scene(25,'Поворотный круг для локомотива','Со смотровой площадки подайте мальчику знак перед разворотом тепловоза.',[
    [341,540,'Подойти к ограде поворотного круга']
],a=>{
    if(a.s.turn!==undefined&&a.elapsed-a.s.turn<11)return message(a,'Мост круга медленно совмещается с выходным путём.');
    a.menu('Тепловоз стоит на мосту круга. Мальчик держит руку в варежке над оградой.',[['Помахать машинисту',()=>{
        a.sound(207,.33);a.sound(311,.29,.02);a.change({turn:a.elapsed,index:(a.s.index||0)+1,done:true},'Машинист ответил мальчику коротким гудком. Круг начинает разворот.');
    }]]);
},v=>{
    v.mesh(b=>{b.rod([0,0,-6],[0,.075,-6],4.42,'#89908c');for(let j=0;j<26;j++){const p=tau*j/26,q=tau*(j+1)/26;
        b.rod([4.17*Math.cos(p),.10,-6+4.17*Math.sin(p)],[4.17*Math.cos(q),.10,-6+4.17*Math.sin(q)],.039,steel);}
        for(const x of [-1.8,0,1.8])b.box(x,.53,-.79,.059,1.06,.059,dark);b.box(0,.97,-.79,3.67,.06,.07,steel);});
    const loco=part(v,0,0,-6,'Тепловоз на поворотном круге',b=>{b.box(0,.18,0,1.94,.18,8.05,dark);b.box(0,1.07,0,1.36,1.25,4.77,green);
        b.box(0,1.85,1.19,1.47,1.28,1.34,green);b.box(0,2.05,1.87,1.20,.47,.028,'#99bbbf');b.box(0,2.51,1.18,1.63,.11,1.57,cream);
        for(const side of [-1,1])for(const z of [-1.72,-1.15,1.1,1.68])wheel(b,side*.74,.46,z,.29);});
    const boy=worker(v,5,1.39,-.45,.32);boy.root.scale.multiplyScalar(.76);
    return a=>{const count=a.s.index||0,phase=clamp((a.elapsed-(a.s.turn??-20))/11);loco.rotation.y=(count?(count-1+phase):0)*Math.PI;animatePerson(boy,a,false,{conversation:phase<1});};
});

const milkStops=[[145,-107,'Спросить о попутном месте у холодильника'],[-41,-662,'Сесть в обратный молоковоз']];
const milkTrip=scene(26,'Попутный молоковоз','У холодильника утром уезжает машина в Северный посёлок; с пустыми бидонами она возвращается после обеда.',milkStops,a=>{
    const departure=a.i?840:450,capacity=(a.day%3===1&&!a.i)?0:1;
    if(a.minutes<departure||a.minutes>=departure+25){a.menu('Посадка '+(a.i?'в посёлке с 14:00':'у холодильника с 07:30')+', окно 25 минут.',[['Дождаться машины',()=>a.wait(departure)]]);return;}
    if(!capacity){a.menu('Запасное место сегодня занято тарой. Водитель покажет следующий свободный рейс.',[['Дождаться посадки завтра',()=>a.wait(departure,1)]]);return;}
    a.menu(a.i?'Пустые бидоны позвякивают. Правое сиденье свободно.':'Водитель убрал ящик с правого сиденья. В кузове закреплены полные бидоны.',[['Ехать пассажиром',()=>{
        if(!transport(a,milkStops[1-a.i],36))return;
        if(a.i)for(let i=0;i<3;i++)a.sound(481+i*49,.18,i*.17);
        a.change(a.i?{back:true,done:true}:{out:true},a.i?'Молоковоз с пустыми бидонами вернулся к холодильнику.':'За окнами осталась промзона. Вы вышли у домов Северного посёлка.');
    }]]);
},(v,i)=>{
    const van=part(v,1.90,0,-3.1,'Грузовой молоковоз с бидонами',b=>{truck(b,0,0,'milk');
        for(const x of [-.44,.44])for(const z of [.34,1.01,1.67]){b.rod([x,.91,z],[x,1.52,z],.22,'#aeb7b1');b.rod([x,1.52,z],[x,1.62,z],.14,steel);}});
    const driver=worker(v,9,.54,-2.91,-.65,'station');
    return a=>{const dep=i?840:450;van.visible=driver.root.visible=a.minutes>=dep-7&&a.minutes<dep+25;if(van.visible)animatePerson(driver,a);};
});

const busStops=[[399,-64,'Оставить заявку на конечной'],[487,-53,'Сесть у дачного посёлка'],[321,-65,'Сесть у Слобожанской улицы']];
const requestBus=scene(27,'Автобус по заявке','На конечной попросите заезд к дачам. Ближайший рейс изменит маршрут и табличку.',busStops,a=>{
    const now=minute(a),run=a.s.run,depart=run!==undefined?run%1440:null;
    if(a.i===0){
        if(run!==undefined&&now>=run&&now<run+8)
            return a.menu('Табличка перевёрнута: «Через дачи». Водитель открыл двери.',[['Ехать до дачного посёлка',()=>{if(transport(a,busStops[1],12))a.change({ridden:true,done:true},'Автобус сделал петлю и остановился у дач.');}]]);
        if(run!==undefined&&now<run)return a.menu('Заявка принята на '+String(Math.floor(depart/60)).padStart(2,'0')+':'+String(depart%60).padStart(2,'0')+'.',[['Дождаться посадки',()=>a.wait(depart)]]);
        return a.menu('Без заявок автобус идёт прямо. Рейс с остановкой у дач отправляется в ближайшую четверть часа.',[['Попросить заезд',()=>a.change({run:Math.floor(now/15)*15+15},'Водитель перевернул табличку. Посадка в ближайшую четверть часа.')]]);
    }
    if(a.i===1&&run!==undefined&&now>=run+12&&now<run+20)
        return a.menu('Автобус развернулся у дач и идёт дальше на Слобожанскую.',[['Подъехать до Слобожанской',()=>{if(transport(a,busStops[2],8))a.change({done:true},'Вы вышли на Слобожанской. Водитель вернул прямой маршрут.');}]]);
    route(a,0,a.i===2?'Утренние заявки принимают на конечной.':'Дополнительная остановка действует только у заявленного рейса.');
},(v,i)=>{
    v.mesh(b=>{b.box(0,.98,-1.29,.075,1.96,.075,steel);b.box(0,1.90,-1.29,1.34,.47,.095,green);});
    const sign1=v.sign('ПРЯМОЙ',0,1.90,-1.22,1.25,.37),sign2=v.sign('ЧЕРЕЗ ДАЧИ',0,1.90,-1.219,1.25,.37);
    const bus=part(v,2.3,0,-3,'Автобус дополнительного рейса',b=>truck(b,0,0,'bus'));
    return a=>{const dt=minute(a)-(a.s.run??-10000),requested=dt>=-15&&dt<20;sign1.visible=!requested;sign2.visible=requested;
        bus.visible=i===0?(requested&&dt<8):i===1?(dt>=12&&dt<20):(dt>=20&&dt<26);};
});

const loadBay=scene(28,'Площадка развесовки груза','Распределите три ящика между бортами и проверьте зазоры в колёсных арках.',[
    [-738,-216,'Распределить ящики в кузове']
],a=>{
    const n=a.s.n||0,balance=a.s.balance||0,weights=[20,10,10];
    if(n>=3){
        a.menu(!balance?'Оба зазора одинаковы. Рессоры нагружены ровно.':'У одного борта зазор над колесом почти исчез.',[
            ['Проверить развесовку',()=>!balance?a.change({done:true},'Машина стоит ровно. Кладовщик принимает погрузку.'):message(a,'Ящик в 20 кг нужно уравновесить двумя по 10 кг.')],
            ['Снять ящики и начать снова',()=>a.change({n:0,balance:0,sides:0,done:false},'Ящики снова на поддоне.')]
        ]);return;
    }
    a.menu('Очередной ящик весит '+weights[n]+' кг. Текущий перевес '+Math.abs(balance)+' кг.',pick(a,['У левого борта','У правого борта'],j=>{
        a.change({n:n+1,balance:balance+(j?1:-1)*weights[n],sides:(a.s.sides||0)|(j<<n)},'Ящик закрепили. Зазор у нагруженного колеса уменьшился.');
    }));
},v=>{
    const frame=part(v,0,0,-2.78,'Кузов на рессорах',b=>truck(b,0,0,'cargo'));
    const boxes=[0,1,2].map(j=>part(v,0,0,0,'Ящик '+[20,10,10][j]+' кг',b=>{
        b.box(0,.25,0,.51,.50,.52,wood);for(const x of [-.2,.2])b.box(x,.25,.27,.055,.50,.03,brass);}));
    return a=>{frame.rotation.z=-(a.s.balance||0)*.0035;boxes.forEach((m,j)=>{const loaded=j<(a.s.n||0);
        const x=loaded?((a.s.sides||0)&(1<<j)?.51:-.51):1.75+j*.62;
        m.position.set(x,loaded?.94+x*Math.sin(frame.rotation.z):0,loaded?-2.83+j*.63:-1.52);m.rotation.z=loaded?frame.rotation.z:0;});};
});

const sledRoute=scene(29,'Санная почта между корпусами','С пустыми санями проходят под галереей. Для высокого ящика найдите объезд.',[
    [156,676,'Забрать ручные сани в кладовой'],[165,688,'Проверить просвет галереи'],[181,688,'Пройти вокруг торца корпуса'],[194,688,'Доставить ящик инструментальщикам']
],a=>{
    if(!a.i){a.menu('В кладовой стоят полозья с верёвкой и высокий ящик оснастки.',[
        ['Взять пустые сани',()=>{a.change({cargo:0,path:0},'На санях только верёвка.');a.pin(1);}],
        ['Закрепить высокий ящик',()=>{a.change({cargo:1,path:0},'Оснастка уложена, высота груза 1,48 м.');a.pin(1);}]
    ]);return;}
    if(a.s.cargo===undefined||a.s.cargo<0)return route(a,0,'Сани ждут в кладовой.');
    if(a.i===1){if(a.s.cargo)return route(a,2,'Между балкой и снегом 1,20 м. Ящик не пройдёт. Путь вокруг торца отмечен.');
        a.change({path:1},'Пустые полозья легко прошли под перемычкой.');a.pin(3);return;}
    if(a.i===2){a.change({path:2},'Груз обогнул низкую галерею.');a.pin(3);return;}
    if(!a.s.path)return route(a,1,'Кладовщик просит проверить, каким путём прошли сани.');
    a.change({cargo:-1,done:a.s.cargo===1||!!a.s.done},a.s.cargo?'Ящик оснастки доставлен целым.':'Пустые сани приняты. Для доставки ящика вернитесь в кладовую.');
},(v,i)=>{
    if(i===1)v.mesh(b=>{for(const x of [-1.24,1.24])b.box(x,.61,-1.9,.12,1.22,.20,steel);b.box(0,1.33,-1.9,2.64,.23,.56,steel);});
    const sled=part(v,0,0,-1,'Ручные сани',b=>{for(const x of [-.33,.33]){b.rod([x,.095,-.61],[x,.095,.62],.037,steel);b.rod([x,.095,.62],[x,.23,.83],.037,steel);}
        for(let j=0;j<5;j++)b.box(0,.21,-.5+j*.25,.83,.082,.19,wood);
        b.rod([-.31,.24,.67],[.22,.04,1.12],.016,'#9b875c');});
    const box=part(v,0,.28,-1.04,'Высокий ящик оснастки',b=>{b.box(0,.61,0,.64,1.22,.68,wood);for(const x of [-.21,.21])b.box(x,.61,.35,.063,1.22,.035,steel);});
    const stops=[[156,676],[165,688],[181,688],[194,688]];
    return a=>{
        const pulling=a.s.cargo===0||a.s.cargo===1,p=a.c.player;
        if(pulling&&!a.c.car){
            let nearest=0,best=Infinity;
            for(let j=0;j<stops.length;j++){const d=(stops[j][0]-p.x)**2+(stops[j][1]-p.z)**2;if(d<best){nearest=j;best=d;}}
            sled.visible=i===nearest&&best<35**2;
            if(sled.visible){const yaw=p.yaw||0;sled.rotation.y=box.rotation.y=yaw;
                const x=p.x+1.05*Math.sin(yaw),z=p.z+1.05*Math.cos(yaw),y=groundHeight(x,z)-groundHeight(...stops[i]);
                sled.position.set(x-stops[i][0],y,z-stops[i][1]);box.position.set(sled.position.x,y+.28,sled.position.z);}
            box.visible=sled.visible&&a.s.cargo===1;
        }else{
            sled.position.set(0,0,-1);box.position.set(0,.28,-1.04);sled.rotation.y=box.rotation.y=0;
            sled.visible=i===0&&a.s.cargo===undefined||i===3&&!!a.s.done;
            box.visible=sled.visible;
        }
    };
});

// Training bus follows a closed 25 m loop. Coasting reduces speed before braking at the stop board.
function practice(a){
    const t=Math.max(0,a.elapsed-(a.s.start??a.elapsed)),coast=a.s.coast??-1,cruise=3.1;
    if(a.s.brake!==undefined)return {speed:0,distance:a.s.stopAt??0};
    if(coast<0)return {speed:Math.min(cruise,t*.85),distance:t<cruise/.85?.425*t*t:cruise*t-cruise*cruise/1.7};
    const dt=Math.min(Math.max(0,a.elapsed-coast),cruise/.35),v0=a.s.coastV||0;
    const active=Math.min(dt,v0/.35);
    return {speed:Math.max(0,v0-.35*dt),distance:(a.s.coastAt||0)+v0*active-.175*active*active};
}
const trainer=scene(30,'Автобус для начинающих водителей','С учебного поста управляйте разгоном, накатом и остановкой. Стакан покажет результат торможения.',[
    [-67,-640,'Начать учебный заезд']
],a=>{
    if(!a.s.active){
        a.menu(a.s.brake===undefined?'Инструктор ставит стакан в гнездо на подоконнике учебного автобуса.':'След на сиденье и отметка на мерном стакане показывают результат.',[['Начать заезд',()=>a.change({start:a.elapsed,coast:-1,brake:-1,active:true,spill:false},'Автобус набирает ход. Подойдите к посту ещё раз, чтобы отпустить газ.')]]);
        return;
    }
    const data=practice({...a,s:{...a.s,brake:undefined}});
    a.menu('Скорость '+(data.speed*3.6).toFixed(1)+' км/ч. После наката мягко затормозите на ходу.',[
        ...(a.s.coast<0?[['Отпустить газ',()=>a.change({coast:a.elapsed,coastV:data.speed,coastAt:data.distance},'Автобус идёт накатом. Скорость снижается.')]]:[]),
        ['Остановить автобус',()=>{const dry=a.s.coast>=0&&data.distance>=2&&data.speed<=1.35&&data.speed>.05;
            a.change({brake:a.elapsed,active:false,stopAt:data.distance,spill:!dry,done:dry||!!a.s.done},dry?'Вода качнулась и осталась в стакане. Инструктор поставил зачёт.':'Заезд завершён. Для зачёта нужен накат и мягкая остановка до полной потери хода.');}]
    ]);
},v=>{
    v.mesh(b=>{for(let j=0;j<10;j++){const t=tau*j/10;b.rod([4.7*Math.cos(t),.04,-6+3.50*Math.sin(t)],[4.7*Math.cos(t),.28,-6+3.50*Math.sin(t)],.081,'#b07b4c');}});
    const bus=v.mesh(b=>truck(b,0,0,'bus'),'Учебный автобус');
    const cup=part(v,.30,1.14,-1.19,'Мерный стакан на учебном посту',b=>{b.rod([0,0,0],[0,.183,0],.077,'#88a2a9');b.rod([0,.13,0],[0,.142,0],.079,'#cfdbd7');});
    const wet=v.mesh(b=>b.ball(.46,1.055,-1.15,.24,.008,.17,'#849d9c'),'След воды');
    v.mesh(b=>{b.box(.26,1.01,-1.25,1.13,.08,.71,wood);b.box(.26,.50,-1.28,.12,1.0,.13,steel);});
    return a=>{const data=a.s.active?practice({...a,s:{...a.s,brake:undefined}}):practice(a),p=data.distance/4.05;
        bus.position.set(3.65*Math.sin(p),0,-5.8+2.8*Math.cos(p));bus.rotation.y=-Math.atan2(3.65*Math.cos(p),-2.8*Math.sin(p));
        wet.visible=!!a.s.spill;cup.rotation.z=a.s.active?Math.sin(a.elapsed*2.6)*.014*data.speed:0;};
});

module.exports=[cableway,buoys,convoy,fishWagon,turntable,milkTrip,requestBus,loadBay,sledRoute,trainer];
