'use strict';

const { steel, dark, wood, brass, snow, minute, clamp, bench, part, worker, animatePerson, pick, message, route, until, scene } = require('./kanalsk-workshop-props.js');
const { weatherAt } = require('./weather.js');
const frost = '#abc1c7', orange = '#c28551';
function weather(a) { return a.c.weather || weatherAt(a.elapsed, a.minutes); }
function footprints(b, x, z, count, dx = .1, dz = -.36, col = '#a6afac') {
    for(let j=0;j<count;j++) b.ball(x+j*dx+(j%2?.10:-.10),.026,z+j*dz,.068,.012,.135,col,[0,Math.atan2(dx,dz),0]);
}
function barrel(b,x,z,h,r,col) {
    b.rod([x,0,z],[x,h,z],r,col);
    for(const y of [.09,h*.5,h-.04])b.rod([x,y-.015,z],[x,y+.015,z],r+.012,steel);
}

const districts=['Канальная','Литейный','Северный'], found=['колесный колпак','шахматный конь','ложка от большой столовой'];
const melter=scene(11,'Снегоплавильный пункт','Посмотрите, что оставляет на решётке снег с разных улиц.',[
    [-72,-111,'Разгрузить снег у приёмной решётки']
],a=>{
    if(a.s.load!==undefined&&!a.s.sifted){
        if(a.elapsed-a.s.tip<3)return message(a,'Кузов поднялся. Снег оседает на решётке.');
        const mask=(a.s.mask||0)|(1<<a.s.load);a.change({mask,sifted:true,done:mask===7},'На решётке остался '+found[a.s.load]+'. Бирка указывает район '+districts[a.s.load]+'.');return;
    }
    a.menu('Диспетчер связывает каждый груз снега с путевым листом.',pick(a,districts.map(d=>'Принять самосвал · '+d),n=>a.change({load:n,sifted:false,tip:a.elapsed},'Самосвал поднял кузов над решёткой.')));
},v=>{
    v.mesh(b=>{b.box(0,.13,-1.28,3.75,.25,1.95,steel);for(let x=-1.72;x<1.75;x+=.18)b.box(x,.29,-1.28,.045,.055,1.77,dark);
        for(const x of [-1.98,1.98])b.box(x,.78,-1.28,.12,1.56,2.13,orange);
        b.box(-3.54,.65,-1.5,1.8,.43,2.92,dark);b.box(-3.54,1.52,-2.60,1.74,1.48,1.06,'#ab7756');b.box(-3.54,1.66,-3.146,1.48,.50,.016,'#92a9ab');
        for(const x of [-4.46,-2.63])for(const z of [-2.60,-.48])b.rod([x-.10,.43,z],[x+.10,.43,z],.39,dark);});
    const bed=part(v,-2.65,1.04,-1.22,'Опрокидывающийся кузов',b=>{b.box(-.9,0,0,1.86,.12,1.87,'#837c65');for(const z of [-.91,.91])b.box(-.9,.26,z,1.86,.50,.08,'#a69b74');b.ball(-.93,.21,0,.87,.23,.84,snow);});
    const pieces=[0,1,2].map(n=>part(v,.1,.37,-.95,'Находка на решётке',b=>{
        if(n===0)b.rod([0,0,0],[.03,.12,-.13],.31,'#abada8');
        if(n===1){b.box(0,.035,0,.16,.07,.16,'#986a47');b.ball(0,.14,0,.066,.12,.075,wood);b.ball(.052,.23,0,.098,.048,.05,wood);}
        if(n===2){b.ball(-.1,0,0,.088,.022,.065,'#aebfc0');b.rod([-.03,0,0],[.3,0,0],.018,'#b9c2be');}
    }));
    return a=>{const t=a.elapsed-(a.s.tip??-100);bed.rotation.z=t<6?-.49*Math.sin(clamp(t/6)*Math.PI):0;pieces.forEach((m,n)=>m.visible=a.s.load===n&&t>2);};
});

// Resolve the next completed snowfall when the fence is set, including a snowfall already in progress.
function nextStormEnd(a) {
    let inside=false;
    for(let offset=0;offset<=920;offset+=5){
        const type=weatherAt(a.elapsed+offset,(a.minutes+Math.floor(offset/2))%1440,0,a.c.weather?.season).id;
        if(type==='snow'||type==='wind')inside=true;
        else if(inside)return offset;
    }
    return 920;
}
function hasStorm(a) {
    return a.s.end!==undefined && minute(a)>=a.s.end;
}
const shield=scene(12,'Снегозащитные щиты','Выберите расположение щитов относительно тропы. Снег после метели покажет результат.',[
    [-85,-665,'Расставить щиты у тропы']
],a=>{
    const settled=hasStorm(a);
    const opts=pick(a,['Вплотную к тропе','Отступить от тропы к пустырю'],n=>a.change({line:n,end:minute(a)+Math.ceil(nextStormEnd(a)/2),done:false},'Щиты переставлены. На первом сильном ветру за ними вырастет вал.'));
    if(settled)opts.unshift(['Осмотреть занос',()=>a.change({done:true},a.s.line?'Гребень сугроба остался у пустыря. Тропа чиста.':'Сугроб вырос прямо на тропе. Щиты можно переставить.')]);
    else if(a.s.end!==undefined)opts.unshift(['Дождаться конца метели',()=>until(a,a.s.end,'Щиты задерживают снег до окончания метели.')]);
    a.menu('Ветер со стороны пустыря. На снегу уже протоптана дорожка к посёлку.',opts);
},v=>{
    const fence=part(v,0,0,-1,'Снегозащитные решётки',b=>{
        for(let k=0;k<4;k++){const x=(k-1.5)*1.34;b.box(x-.55,.67,0,.087,1.35,.10,wood);b.box(x+.55,.67,0,.087,1.35,.10,wood);
            for(let j=0;j<5;j++)b.box(x,.28+j*.18,0,1.28,.083,.055,'#a99a77');}
    });
    const drift=part(v,0,0,-1,'Наметённый вал',b=>b.ball(0,0,0,3.03,.68,1.20,snow));
    v.mesh(b=>footprints(b,-2,0,13,.37,-.01));
    return a=>{fence.position.z=a.s.line?-4.30:-1.75;drift.position.z=fence.position.z+1.6;drift.visible=hasStorm(a);};
});

const volume=[.10,.38,.92], leakNames=['около люка','у фонаря','у водоразборной колонки'];
const leak=scene(13,'Утечка под асфальтом','Послушайте три отметки геофоном и укажите бригаде место ночной утечки.',[
    [-17,-110,'Послушать отметку около люка'],[-24,-110,'Послушать отметку у фонаря'],[-31,-110,'Послушать отметку у колонки']
],a=>{
    const i=a.i,arrived=a.s.call!==undefined&&a.day>a.s.day;
    if(arrived&&a.s.call===i)return message(a,i===2?'Под колонкой обнаружили течь. К сварной муфте открыта узкая траншея.':'Бригада откопала сухую трубу. Остальные отметки можно перепроверить.');
    a.menu('Геофон собран. Контактная ножка прижата к меловому кресту.',[
        ['Послушать грунт',()=>{a.sound(84+i*25,volume[i]);a.change({mask:(a.s.mask||0)|(1<<i)},['Почти тихо, редкий стук.','Шорох слабый и прерывистый.','Сильный непрерывный шум воды.'][i]);}],
        ['Вызвать сюда бригаду',()=>a.s.mask===7?a.change({call:i,day:a.day,done:i===2},'Бригада приедет утром к отметке '+leakNames[i]+'.'):message(a,'Для заявки мастер просит сравнить все три показания.')],
        ['Найти следующую отметку',()=>route(a,(i+1)%3,'Следующая меловая отметка нанесена на карту.')]
    ]);
},(v,i)=>{
    v.mesh(b=>{for(const s of [-1,1])b.box(0,.015,-1,.68,.012,.063,'#e0d7bb',[0,s*.78,0]);
        if(i===0)b.rod([.71,0,-1.48],[.71,.04,-1.48],.35,steel);
        if(i===2){b.rod([.78,0,-1.55],[.78,1.12,-1.55],.13,'#688a85');b.rod([.78,.91,-1.55],[.78,.91,-1.23],.06,steel);}
        b.box(-.56,.15,-.96,.34,.24,.23,dark);b.rod([-.50,.23,-.96],[.02,.05,-1],.011,brass);});
    const work=v.mesh(b=>{b.box(0,.025,-1,2.0,.044,.82,'#625c52');for(const x of [-1.14,1.14]){b.box(x,.64,-1,.09,1.28,.09,orange);b.box(x,.06,-1,.41,.12,.39,dark);}
        b.rod([-1.15,1.03,-1],[1.15,1.03,-1],.025,orange);});
    const crew=worker(v,11,1.45,-1.67,-.65,'electric');
    return a=>{work.visible=a.s.call===i&&a.day>a.s.day;crew.root.visible=work.visible;if(work.visible)animatePerson(crew,a);};
});

const icicle=scene(14,'Сосулька длиной в этаж','Проследите рост льда на водостоке и оставьте заявку на ремонт.',[
    [-98,-64.2,'Осмотреть текущий водосток']
],a=>{
    if(a.s.fixed!==undefined&&a.day>a.s.fixed)return message(a,'Жестянщик заменил колено. Даже после мороза под ним сухо.');
    a.menu('Лёд нарастает внизу стыка. Самый старый слой мутный, края прозрачные.',[
        ['Измерить по кирпичным рядам',()=>a.change({measure:a.day},'Ледяной столб занял '+Math.round((1.8+(a.day%7)*.27)*13)+' рядов кирпича.')],
        ['Вызвать жестянщика',()=>a.change({fixed:a.day,done:true},'Жестянщик записал заявку на следующее утро.')]
    ]);
},v=>{
    v.mesh(b=>{b.rod([0,1.35,-1.78],[0,5.2,-1.78],.095,steel);for(let j=0;j<5;j++)b.box(0,1.43+j*.81,-1.82,.27,.05,.21,brass);
        b.rod([0,1.39,-1.78],[.25,1.21,-1.76],.097,steel);});
    const ice=part(v,0,3.25,-1.67,'Замёрзший водосток',b=>{for(let j=0;j<9;j++){const x=(j%3-1)*.104,z=(Math.floor(j/3)-1)*.083;
        b.tri([x-.098,0,z],[x+.096,0,z],[x-.022,-.67-j*.039,z+.048],j%2?frost:'#dae6e4');}});
    const puddle=v.mesh(b=>b.ball(0,.018,-1.18,.92,.018,.60,'#a4babd'));
    return a=>{ice.visible=puddle.visible=a.s.fixed===undefined||a.day<=a.s.fixed;ice.scale.y=1.8+(a.day%7)*.27;};
});

const graph=scene(15,'Бумажный термограф','На вращающемся барабане теплосети остаётся запись ночного падения температуры.',[
    [-16,-125,'Прочитать ленту термографа']
],a=>{
    const dip=2+(a.day%3);
    a.menu('На ленте шесть часовых делений. Падение начинается у отметки '+String(dip).padStart(2,'0')+':00. Отметьте время для диспетчера.',pick(a,['02:00','03:00','04:00'],n=>n+2===dip?a.change({read:a.day,done:true},'Время совпало. На заявке соседнего дома та же отметка.'):message(a,'Посмотрите, где линия впервые уходит вниз.')));
},v=>{
    bench(v);v.mesh(b=>{b.box(0,1.02,-1,1.32,.11,.58,steel);b.rod([.59,1.09,-1.13],[.59,1.60,-1.13],.047,brass);});
    const drum=part(v,-.22,1.35,-1,'Барабан с миллиметровой бумагой',b=>{b.rod([0,-.27,0],[0,.27,0],.31,'#dfd8b9');
        for(let j=0;j<18;j++){const t=j*Math.PI/9;b.rod([.312*Math.cos(t),-.25,.312*Math.sin(t)],[.312*Math.cos(t),.25,.312*Math.sin(t)],.003,'#a78671');}
        for(let j=0;j<36;j++){const t=j*Math.PI/18,k=(j+1)*Math.PI/18,h=n=>n>8&&n<15?-.13:.12;b.rod([.316*Math.cos(t),h(j),.316*Math.sin(t)],[.316*Math.cos(k),h(j+1),.316*Math.sin(k)],.007,'#614c50');}});
    const stylus=part(v,.58,1.44,-1,'Записывающее перо',b=>b.rod([0,0,0],[-.78,-.07,.32],.014,brass));
    v.mesh(b=>{b.box(0,.65,-.54,1.66,.52,.035,'#e4dfc6');
        for(let j=0;j<=6;j++)b.box(-.74+j*.245,.66,-.513,.008,.41,.012,'#b49a81');});
    const traces=[2,3,4].map(dip=>v.mesh(b=>{
        const value=j=>.77-.23*Math.exp(-((j/4-dip-.32)**2)/.15)+.006*Math.sin(j*2);
        for(let j=0;j<24;j++)b.rod([-.74+j*.06125,value(j),-.497],[-.74+(j+1)*.06125,value(j+1),-.497],.009,'#63494d');
    },'Развёрнутая ночная лента'));
    v.sign('00      01      02      03      04      05      06',0,.46,-.491,1.59,.10);
    return a=>{drum.rotation.y=-a.minutes*Math.PI/720;stylus.rotation.z=.04*Math.sin(a.elapsed*.2);traces.forEach((m,i)=>m.visible=i===a.day%3);};
});

const tunnel=scene(16,'Обледеневший пешеходный тоннель','Проверьте лёд на лестнице и подскажите мастеру, по какой стене пустить поручень.',[
    [-361,-41,'Осмотреть ступени под переходом']
],a=>{
    if(a.s.moved!==undefined&&a.day>a.s.moved)return message(a,'На сухой стороне свежая цепочка следов. У обледеневшей стены дорожку за ночь никто не протоптал.');
    a.menu('Слева над ступенями течёт шов. Справа бетон сухой и шершавый.',[
        ['Перенести поручень вправо',()=>a.change({moved:a.day,done:true},'Монтажники перенесли поручень к сухой стене. Утром можно проверить следы.')],
        ['Осмотреть мокрый шов',()=>message(a,'Лёд занимает левую треть каждой ступени.')]
    ]);
},v=>{
    v.mesh(b=>{b.box(0,2.52,-2.1,3.8,.34,3.5,'#999c95');
        for(const x of [-1.78,1.78])b.box(x,1.24,-2.1,.20,2.50,3.5,'#969a94');
        for(let j=0;j<6;j++){b.box(0,.045+j*.036,-.88-j*.40,3.43,.09+j*.072,.41,'#999c95');b.box(-1.12,.095+j*.072,-.88-j*.40,.83,.022,.38,frost);}});
    const rail=part(v,-1.51,0,0,'Переносной поручень',b=>{b.rod([0,.90,-.73],[0,1.31,-3.15],.044,steel);for(const j of [0,1,2])b.rod([0,.07+j*.18,-.83-j*1.10],[0,.92+j*.19,-.83-j*1.10],.031,steel);});
    const tracks=part(v,-.74,0,0,'Следы у поручня',b=>{for(let j=0;j<6;j++)b.ball(j%2?.10:-.10,.11+j*.072,-.88-j*.40,.07,.010,.13,'#777f7b');});
    return a=>{rail.position.x=a.s.moved!==undefined?1.51:-1.51;tracks.position.x=a.s.moved!==undefined&&a.day>a.s.moved?.85:-.74;};
});

const lift=scene(17,'Лифт с характером','Вызовите старый лифт и сравните порог до и после прихода механика.',[
    [-14,-1,'Вызвать лифт на площадку']
],a=>{
    const repaired=a.s.repair!==undefined&&minute(a)>=a.s.repair+30;
    a.menu(repaired?'Пороги на одном уровне. Соседи всё ещё привычно переступают.':'Кабина останавливается на ладонь ниже площадки.',[
        ['Вызвать кабину',()=>{a.sound(475,.15);a.change({call:a.elapsed},repaired?'Кабина остановилась вровень.':'Створки открылись. До пола кабины остаётся заметная ступенька.');}],
        ...(a.s.repair===undefined?[['Передать заявку механику',()=>a.change({repair:minute(a),done:true},'Механик будет через полчаса.')]]:[])
    ]);
},v=>{
    v.mesh(b=>{b.box(0,1.19,-1.85,1.7,2.38,.16,dark);b.box(0,.11,-.88,2.07,.22,.48,'#928d80');
        for(const x of [-.86,.86])b.box(x,1.27,-1.39,.14,2.56,.81,steel);b.box(0,2.51,-1.40,1.89,.17,.82,steel);});
    const doors=[-1,1].map(side=>part(v,side*.39,0,-1.16,'Створка лифта',b=>b.box(0,1.31,0,.78,2.12,.10,'#989784')));
    const cab=v.mesh(b=>b.box(0,.045,-1.4,1.59,.09,.52,'#b49e80'));
    const neighbor=worker(v,8,1.27,-.28,-.9);
    return a=>{const age=a.elapsed-(a.s.call??-100),open=age<8?clamp(age)*clamp((8-age)/2):0;
        doors.forEach((m,k)=>m.position.x=(k?1:-1)*(.39+open*.72));
        const fixed=a.s.repair!==undefined&&minute(a)>=a.s.repair+30;cab.position.y=fixed?.13:0;
        animatePerson(neighbor,a,open>.9);neighbor.root.position.y=open>.9?.068*Math.max(0,Math.sin(age*4)):0;};
});

const gritPlace=['пандус','калитка','угловой поворот'];
const grit=scene(18,'Городской запас песка','Сравните, куда жители трёх дворов в первую очередь разносят песок.',[
    [-75,21,'Осмотреть ящик у пандуса'],[-86,-17,'Осмотреть ящик у калитки'],[-57,-58,'Осмотреть ящик у поворота']
],a=>{
    const mask=(a.s.mask||0)|(1<<a.i);
    a.menu('У ящика лежит '+['прямоугольная жестяная лопатка','старый черпак','совок с длинным носиком'][a.i]+'.',[
        ['Проследить полосу песка',()=>a.change({mask,done:mask===7},'Самая широкая полоса ведёт на '+gritPlace[a.i]+'.'+(mask===7?' Все три двора нашли своё самое скользкое место.':''))],
        ['Отыскать другой ящик',()=>route(a,(a.i+1)%3,'Другой двор отмечен.')]
    ]);
},(v,i)=>{
    v.mesh(b=>{b.box(0,.38,-1,1.30,.68,.73,'#797a61');b.box(0,.75,-1,1.37,.07,.79,steel,[-.08,0,0]);
        b.rod([.49,.16,-.54],[.72,.73,-.79],.017,wood);b.box(.48,.16,-.53,.10+i*.045,.025,.21,brass);
        for(let j=0;j<65;j++){const t=j/64;b.ball(.18+(i-1)*1.5*t+Math.sin(j*4.67)*.21,.014,.01+2.6*t,.026,.011,.035,'#a79970');}});
});

const arches=scene(19,'Тёплые арки','Проверьте на ветру два прохода и пройдите к дальнему двору выбранной дорогой.',[
    [-95,23,'Проверить сквозную арку'],[-82,38,'Проверить защищённую арку'],[-92,53,'Выйти в дальний двор']
],a=>{
    if(a.i===2){
        if(a.s.chosen===undefined)return route(a,0,'Два прохода начинаются за кварталом.');
        const windy=weather(a).wind>.45;a.change({done:true},a.s.chosen===1?'Во дворе слышно ветер, но в кармане арки было тихо.':windy?'В коротком проходе снег бил в лицо.':'Сегодня ветер слабый, прямой путь оказался удобен.');return;
    }
    const i=a.i;
    a.menu(i?'Вторая арка делает поворот. Ленточка у внутреннего края почти висит вертикально.':'Прямой проём смотрит на пустырь. Поток тянется по всей его длине.',[
        ['Выбрать этот путь',()=>{a.change({chosen:i},'Путь во двор отмечен.');a.pin(2);}],
        ['Сравнить другой проход',()=>route(a,1-i,'Другой проход отмечен.')]
    ]);
},(v,i)=>{
    if(i===2){v.sign('ДАЛЬНИЙ ДВОР',0,1.58,-1,1.25,.36);return;}
    v.mesh(b=>{for(const x of [-1.52,1.52])b.box(x,1.57,-1.47,.51,3.14,2.22,'#94877a');b.box(0,3.13,-1.47,3.57,.51,2.22,'#988776');
        if(i)b.box(.87,1.51,-3.12,2.75,3.02,.29,'#8e837a');});
    const strip=part(v,1.22,2.58,-.32,'Лента у арки',b=>b.box(0,-.26,0,.075,.54,.018,'#b17862'));
    return a=>{strip.rotation.x=(i?.15:.92)*weather(a).wind*(1+.22*Math.sin(a.elapsed*4));};
});

const closer=scene(20,'Дверь на зимней пружине','Подберите настройку доводчика и послушайте дверь снаружи.',[
    [-60,-13,'Проверить входную дверь']
],a=>{
    const level=a.s.level??0;
    a.menu('Регулировка '+['жёсткая','средняя','мягкая'][level]+'. Уплотнитель на морозе дубеет.',[
        ...pick(a,['Подтянуть пружину','Средний ход','Ослабить ход'],n=>a.change({level:n,done:false},'Регулятор выставлен. Проверьте закрывание двери.')),
        ['Отпустить дверь',()=>{a.sound(level===0?94:level===2?280:168,level===0?.25:.065,.22+level*.18);a.change({release:a.elapsed,done:level===1},['Дверь ударила о коробку и отскочила.','Дверь закрылась тихо, язычок защёлкнулся.','Дверь осталась приоткрыта, пружине не хватило усилия.'][level]);}]
    ]);
},v=>{
    v.mesh(b=>{for(const x of [-.60,.60])b.box(x,1.15,-1.20,.10,2.30,.15,steel);b.box(0,2.29,-1.20,1.30,.12,.16,steel);});
    const door=part(v,-.55,0,-1.20,'Дверь с доводчиком',b=>{b.box(.54,1.13,0,1.08,2.21,.075,'#798176');b.box(.54,1.59,.041,.78,.55,.014,'#a6b9b6');
        b.rod([.93,1.02,.09],[.93,1.27,.09],.020,brass);b.box(.22,2.12,.08,.30,.10,.10,steel);});
    let sounded=-1;
    return a=>{const visit=Math.floor(a.elapsed/19),cycle=a.elapsed%19,level=a.s.level??0;
        const age=Math.min(a.elapsed-(a.s.release??-100),cycle);
        door.rotation.y=(level===2?.1:0)+1.1*Math.max(0,1-age/(.42+level*.45));
        if(cycle>.5&&cycle<1.4&&visit!==sounded&&Math.hypot(a.c.player.x+60,a.c.player.z+13)<9){
            sounded=visit;a.sound(level===0?94:level===2?280:168,level===0?.22:.065);
        }};
});
module.exports=[melter,shield,leak,icicle,graph,tunnel,lift,grit,arches,closer];
