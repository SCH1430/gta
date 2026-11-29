'use strict';

const {pine,iron,white,paper,disc,hoop,effect,tell,choose,tomorrow} = require('./kanalsk-neighbor-tools.js');
const snow='#cbd5d5',shadow='#95a4a6',berry='#b65b48',bark='#695e4f',done={done:true};
const morning=m=>m>=350&&m<=610;
const night=m=>m>=1020||m<=330;

function tree(v,x,z,birch=false){
    return v.mesh(b=>{
        const col=birch?'#cad0c3':bark;
        b.rod([x,0,z],[x+.05,1.9,z+.06],.105,col);
        for(let k=0;k<8;k++){
            const angle=k*2.4,dx=Math.cos(angle),dz=Math.sin(angle),h=1.25+k*.12;
            b.rod([x+.04,h,z],[x+.72*dx,h+.57,z+.72*dz],.036,col);
            b.rod([x+.72*dx,h+.57,z+.72*dz],[x+1.02*dx,h+.98,z+1.02*dz],.016,col);
            b.rod([x+.52*dx,h+.42,z+.52*dz],[x+.60*dx+.20*dz,h+.85,z+.60*dz-.2*dx],.013,col);
        }
        if(birch)for(let k=0;k<7;k++)b.box(x-.03,.3+.217*k,z+.104,.11,.023,.016,bark);
    },birch?'Берёза':'Рябина');
}

function paw(b,x,z,r=.065) {
    b.ball(x,.022,z,r,.012,r*.80,shadow);
    for(let j=-1;j<=1;j++)b.ball(x+.67*j*r,.021,z+.82*r-Math.abs(j)*.20*r,r*.29,.011,r*.41,shadow);
}

function skyDot(b,x,y,z,r,tint){b.ball(x,y,z,r,r,.06,tint);}
const rowanAddresses=['двор дома № 17','Рябиновый бульвар','сквер Полярников'];
const haloReady=a=>morning(a.minutes)&&(a.c.weather?.id==='clear')&&(a.c.weather?.temperature??0)<-.5;
function rollers(a){return a.c.weather?.id==='wind'||(a.day%3===1&&a.minutes<1020);}
function windRow(a){return (a.c.weather?.gustZ??0)>(a.c.weather?.gustX??0)?1:0;}

const nature=[
    {id:51,title:'Рябиновый маршрут свиристелей',note:'Три посадки рябины образуют маршрут. Птицы переходят к следующей на новый игровой день.',
        points:[[-58,17,'Проверить рябину у дома № 17'],[321,-109,'Осмотреть Рябиновый бульвар'],[-91,-633,'Посмотреть кусты в сквере']],
        interact(a){
            const flock=a.day%3;
            if(a.i!==flock)return a.menu('Под деревом сбитые ягоды и птичьи следы. Сегодня стая кормится в другом месте.',[['Наметить следующую посадку',()=>a.pin(flock)]]);
            if(a.s.last===a.i&&a.s.day===a.day)return a.menu('Сегодня птицы здесь. Завтра они оберут кисти и уйдут дальше.',[['Отметить следующую рябину',()=>a.pin((a.i+1)%3)],['Дождаться нового дня',()=>tomorrow(a,495)]]);
            const seen=(a.s.seen||0)|(1<<a.i);effect(a,[1680,2050,1810],.09,.13);
            a.change({seen,last:a.i,day:a.day,done:seen===7},'Свиристели клюют ягоды: '+rowanAddresses[a.i]+'. '+(seen===7?'Прослежен весь маршрут трёх посадок.':'Следующая посадка — '+rowanAddresses[(a.i+1)%3]+'.'));
        },
        build(v,i){
            tree(v,0,-1.9);
            const fruit=v.mesh(b=>{for(let j=0;j<14;j++){const t=j*2.4,x=Math.cos(t)*.83,z=-1.9+Math.sin(t)*.83,y=2.12+j%3*.24;for(let k=0;k<5;k++)b.ball(x+Math.cos(k)*.055,y-k%2*.055,z+Math.sin(k)*.055,.035,.035,.035,berry);}},'Кисти рябины');
            const crumbs=v.mesh(b=>{for(let k=0;k<16;k++)b.ball(Math.sin(k*5)*1.13,.04,-1.75+Math.cos(k*3)*.91,.026,.022,.026,berry);},'Сбитые ягоды');
            const flock=Array.from({length:6},(_,j)=>v.mesh(b=>{b.ball(0,0,0,.082,.065,.12,'#ac9683');b.ball(0,.065,.072,.059,.058,.059,'#ad9988');b.tri([-.028,.075,.06],[0,.15,.015],[.032,.085,.082],bark);b.box(0,.0,-.13,.045,.023,.084,'#dfb54f');},'Свиристель '+(j+1)));
            return a=>{const current=a.day%3===i;fruit.visible=current||a.day===0||i===(a.day+1)%3;crumbs.visible=!fruit.visible||current;
                flock.forEach((m,j)=>{m.visible=current;const t=j*2.4;m.position.set(Math.cos(t)*.68,2.2+(j%3)*.23+Math.max(0,Math.sin(a.elapsed*2+j)-.77)*.23,-1.9+Math.sin(t)*.68);m.rotation.y=t;m.rotation.x=Math.max(0,Math.sin(a.elapsed*3+j))*.32;});};
        }},
    {id:52,title:'Выдра у старого причала',note:'Утром на набережной виден желоб на снегу. Дальше у ствола можно дождаться самой выдры.',
        points:[[70,91,'Осмотреть борозду у причала'],[84,90,'Подождать у поваленного ствола']],
        interact(a){
            if(!a.i)return a.menu('Цепочка лап переходит в широкий гладкий желоб. По нему спускались на животе, к поваленному стволу ниже по берегу.',[['Пройти по борозде',()=>{a.change({tracks:true},'Отметили конец следа у ствола.');a.pin(1);}]]);
            if(!a.s.tracks)return tell(a,'След выходит к воде. Начало борозды у старого причала.');
            if(!morning(a.minutes))return a.menu('Выдра выходит в тихие утренние часы с 06:00 до 10:00.',[['Подождать рассвет',()=>a.wait(390)]]);
            a.change({done:true,slide:a.elapsed},'У ствола показалась мокрая морда. Выдра сворачивает лапы и съезжает по борозде.');
        },
        build(v,i){
            v.mesh(b=>{for(let j=0;j<12;j++){const t=j/11,x=(t-.5)*4.3,z=-1.06+Math.sin(t*3)*.34;
                if(j<5){paw(b,x,z+(j%2?-.09:.09));}else b.ball(x,.028,z,.29,.015,.15,shadow);}
                if(i)b.rod([-.9,.20,-2.25],[.92,.27,-2.01],.17,bark);},'Борозда с отпечатками лап');
            if(!i)return;
            const otter=v.mesh(b=>{b.ball(0,.16,0,.15,.12,.34,bark);b.ball(0,.23,.25,.12,.10,.13,'#77634f');b.ball(0,.23,.357,.064,.033,.045,iron);b.rod([0,.13,-.22],[.11,.07,-.67],.058,bark);},'Речная выдра');
            return a=>{const active=a.s.slide!=null&&a.elapsed-a.s.slide<11&&a.elapsed>=a.s.slide;
                const t=active?(a.elapsed-a.s.slide)/11:(a.elapsed%33)/33;otter.visible=morning(a.minutes)&&(active||t<.64);
                otter.position.set(-1.4+3.1*t,.3-.24*t,-1.87+1.82*t);otter.rotation.y=.96;};
        }},
    {id:53,title:'Два ложных солнца',note:'В ясное морозное утро встаньте на восточном конце Антенной улицы. Ищите по пятну с каждой стороны солнца.',
        points:[[33,-294,'Посмотреть на рассвет вдоль улицы']],
        interact(a){
            if(!morning(a.minutes))return a.menu('Лучший обзор с 06:00 до 10:00, когда солнце ещё низко.',[['Дождаться утреннего света',()=>a.wait(405)]]);
            if(!haloReady(a))return tell(a,'Сегодня над трубами '+(a.c.weather?.id==='clear'?'слишком тепло':'облака или снежная пелена')+'. Для паргелия нужно дождаться ясного мороза.');
            choose(a,'Восточнее труб видны два бледных цветных пятна. Где они относительно солнца?',['Оба под солнцем','На одной высоте по бокам','Одно прямо над другим'],1,done,'Зарисованы оба паргелия по сторонам низкого солнца.');
        },
        build(v){
            const glow=v.mesh(b=>{for(const side of [-1,1])for(let j=0;j<5;j++)b.ball(32,5.5,-1+side*(6.4+j*.095),.09,.39-j*.036,.20,['#dd9969','#e7bd78','#e7d5a1','#c5d6d0','#a2babf'][j]);},'Два паргелия над восточными трубами');
            return a=>{glow.visible=haloReady(a);};
        }},
    {id:54,title:'Граница инея у градирни',note:'Два ряда берёз на подветренной стороне ТЭЦ покрываются инеем по-разному. Сравните их после смены ветра.',
        points:[[-82,-107,'Отметить иней у первой берёзы'],[-69,-110,'Проверить второй ряд']],
        interact(a){
            const side=windRow(a);
            if(a.s.side==null){a.change({side,day:a.day},'На подветренной стороне побелел '+(side?'восточный':'западный')+' ряд. На второй стороне проступает тёмная кора.');return;}
            if(a.s.side===side)return a.menu('Ветер по-прежнему несёт влажный воздух к тому же ряду. Посмотрите на другой стороне или вернитесь после поворота ветра.',[['К другому ряду',()=>a.pin(a.i?0:1)]]);
            a.change(done,'Воздушное течение повернуло. Белая граница переместилась с одного ряда деревьев на другой.');
        },
        build(v,i){
            for(const x of [-1.25,1.25])tree(v,x,-1.9,true);
            const rim=v.mesh(b=>{for(const x of [-1.25,1.25])for(let k=0;k<8;k++){const t=k*2.4,h=1.25+k*.12,dx=Math.cos(t),dz=Math.sin(t);
                b.rod([x+.04,h+.035,-1.9],[x+.72*dx,h+.605,-1.9+.72*dz],.045,white);
                b.rod([x+.72*dx,h+.605,-1.9+.72*dz],[x+1.02*dx,h+1,-1.9+1.02*dz],.031,white);}},'Белая подветренная кромка');
            return a=>{rim.visible=windRow(a)===i;};
        }},
    {id:55,title:'Голоса замерзающего озера',note:'Вечером остановитесь у озёрного спуска и послушайте перекличку дальнего и ближнего льда.',
        points:[[275,49,'Послушать лёд с берега']],
        interact(a) {
            if(!night(a.minutes))return a.menu('Тихие долгие трески отчётливее после 17:00.',[['Дождаться сумерек',()=>a.wait(1125)]]);
            a.menu('Сначала звучит низкая нота под берегом. Дальний отклик приходит с задержкой.',[['Послушать оба голоса',()=>{a.sound(107,.65);a.sound(149,.92,1.12);a.sound(90,.48,1.9);a.change({done:true,last:a.elapsed},'После первого голоса через секунду отозвался дальний берег.');}]]);
        },
        build(v){v.mesh(b=>{for(let j=0;j<7;j++){const x=j*.56-1.65,z=-1.18+Math.sin(j*2.6)*.38;b.rod([x,.034,z],[x+.52,.034,-1.18+Math.sin((j+1)*2.6)*.38],.014,'#90a8ad');}},'Линии напряжения во льду');
            let previous=-50;
            return a=>{if(night(a.minutes)&&!a.c.car&&Math.hypot(v.root.position.x-a.c.player.x,v.root.position.z-a.c.player.z)<11&&a.elapsed-previous>28){
                previous=a.elapsed;a.sound(107,.53);a.sound(149,.73,1.2);}};
        }},
    {id:56,title:'Лисья тропа за хлебозаводом',note:'Отпечатки у забора приводят к месту, где лиса нырнула в снег за мышью.',
        points:[[175,543,'Искать след на опушке'],[186,546,'Обойти дальний сугроб']],
        interact(a){
            if(!a.i)return a.menu('Мелкие отпечатки складываются почти в одну строчку. У сугроба след исчезает, но на снегу торчат две тёмные травинки.',[['Пройти вокруг сугроба',()=>{a.change({trail:true},'Вторая часть следа за сугробом.');a.pin(1);}]]);
            if(!a.s.trail)return tell(a,'Два маленьких отпечатка выходят из ямки. Изучите начало следа у забора.');
            choose(a,'Ямка глубокая, а после неё та же цепочка лап. Что здесь случилось?',['Лиса ныряла за мышью','Лиса взлетела с сугроба','Следы оставила тележка'],0,done,'На дне видна тонкая мышиная дорожка. За сугробом лиса выбралась и побежала в сторону леса.');
        },
        build(v,i){v.mesh(b=>{for(let j=0;j<12;j++)paw(b,(j-5)*.34,-1.22+Math.sin(j*.58)*.32,.069);
            if(i){b.ball(-.8,.18,-1.38,.91,.39,.73,snow);b.ball(-.54,.50,-1.29,.21,.055,.17,'#8e9d99');for(let j=0;j<6;j++)b.box(-.55+j*.07,.54,-1.35,.056,.012,.022,shadow);}},'Лисьи лапы и мышиная ямка');}},
    {id:57,title:'Снежные валики пустыря',note:'Ветер закручивает липкий снег в полые рулоны. В тени забора они переживают полдень.',
        points:[[-349,-38,'Осмотреть солнечный пустырь'],[-337,-38,'Посмотреть в тени ограды']],
        interact(a){
            if(!rollers(a)&&!(a.i&&a.s.found))return a.menu('Рулоны появляются при ветре, а после подходящего снегопада лежат здесь утром.',[['Прийти следующим утром',()=>a.wait(465)]]);
            if(!a.i&&a.minutes>=720)return a.menu('На солнце остались только овальные следы. За забором есть тень.',[['К теневой стороне',()=>{a.change({found:true},'Проследили края растаявших валиков к тени.');a.pin(1);}]]);
            if(!a.i)return a.menu('Снег свернулся в полые рулоны. Сквозь отверстие видна земля.',[['Отметить валики',()=>{a.change({found:true},'Утром валики лежат по всему пустырю. Проверьте тень после полудня.');a.pin(1);}]]);
            if(a.minutes<720)return a.menu('Здесь рулоны укрыты от солнца.',[['Дождаться полудня',()=>a.wait(735)]]);
            a.change(done,'За забором уцелел снежный рулон с полой серединой. На солнечной стороне от его соседей остались следы.');
        },
        build(v,i){const rolls=v.mesh(b=>{for(let j=0;j<(i?3:6);j++){const t=.16+j%3*.055;for(let k=0;k<3;k++)hoop(b,Math.sin(j*4)*1.18,t+.02,-1.47+(j%3)*.31+k*.077,t,white,[0,.31,0]);}},'Полые рулоны снега');
            if(i)v.mesh(b=>{for(let j=0;j<12;j++)b.box(-1.65+j*.3,.75,-2.13,.27,1.5,.10,pine);},'Ограда в тени');
            return a=>{rolls.visible=(rollers(a)||!!(i&&a.s.found))&&(!!i||a.minutes<720);};}},
    {id:58,title:'Ветка берёзы у дежурной',note:'Срежьте ветку вместе с садовником и поставьте в тепло. Через три дня на ней развернутся листья.',
        points:[[5,-631,'Поговорить с садовником'],[22,-665,'Проверить банку на подоконнике']],
        interact(a){
            if(!a.i)return a.menu('Садовник подрезал концы веток. Одну можно отнести дежурной и поставить в воду.',[['Взять веточку',()=>{a.change({cut:true},'Веточка с почками ждёт воды и тепла.');a.pin(1);}]]);
            if(!a.s.cut)return tell(a,'На подоконнике прозрачная банка. Садовник в сквере подрезает берёзу.');
            if(a.s.planted==null)return a.menu('Почки снаружи ещё закрыты.',[['Поставить в банку',()=>a.change({planted:a.day},'Веточка в тёплой воде. Почки изменятся через несколько дней.')]]);
            const age=a.day-a.s.planted;
            if(age<3)return a.menu(age===0?'Тёмные почки пока прикрыты чешуёй.':'Чешуйки разошлись, концы почек зеленеют.',[['Вернуться следующим утром',()=>tomorrow(a,480)]]);
            a.change(done,'Из почек развернулись маленькие зелёные листья. За стеклом пока лежит снег.');
        },
        build(v,i){if(!i){tree(v,0,-1.4,true);return;}v.mesh(b=>{b.box(0,.88,-1.6,1.6,.08,.42,paper);disc(b,0,1.06,-1.55,.14,.29,'#a8bbb0');},'Банка на подоконнике');
            const stick=v.mesh(b=>{b.rod([0,1.07,-1.55],[.16,1.87,-1.5],.016,bark);b.rod([.08,1.5,-1.5],[-.18,1.7,-1.52],.011,bark);},'Ветка');
            const leaves=v.mesh(b=>{for(const [x,y] of [[.14,1.76],[-.14,1.68],[.09,1.56],[.17,1.84]])b.ball(x,y,-1.48,.049,.079,.018,'#89aa63',[0,0,x>0?-.38:.42]);},'Первые листья');
            return a=>{stick.visible=a.s.planted!=null;leaves.visible=stick.visible&&a.day>a.s.planted;leaves.scale.setScalar(1);if(leaves.visible&&a.day-a.s.planted<3){leaves.scale.x=.58;leaves.position.x=.03;}else leaves.position.x=0;};
        }},
    {id:59,title:'Иней под Портовым мостом',note:'У нижней балки видны длинные иглы. При прохождении тяжёлой машины с них осыпаются кристаллы.',
        points:[[53.8,68,'Прислушаться под Портовым мостом']],
        interact(a){
            a.menu('От колёс наверху балка подрагивает, свет подхватывает мелкие ледяные иглы. Можно остаться рядом до грузового рейса.',[['Посмотреть проход грузовика',()=>a.change({pass:a.elapsed,done:true},'Грузовик заехал на пролёт. Кристаллы посыпались вслед за гулом колёс.')]]);
        },
        build(v){
            const needles=v.mesh(b=>{b.box(-2.25,2.48,-1.2,3.8,.12,.27,iron);for(let j=0;j<42;j++){
                const x=-4.03+j*.089,z=-1.2+.075*Math.sin(j*3),lo=2.26-.14*Math.sin(j*7);
                b.tri([x-.024,2.42,z],[x+.024,2.42,z],[x-.01,lo,z],white);}},'Иглы на нижней полке балки');
            const dust=v.mesh(b=>{for(let j=0;j<30;j++)b.ball(-4+j*.123,2.35-Math.abs(Math.sin(j*7))*.68,-1.08+Math.cos(j*3)*.22,.013,.02,.013,white);},'Осыпающийся иней');
            const truck=v.mesh(b=>{b.box(0,.94,-.8,1.9,1.22,3.24,'#838878');b.box(0,.76,1.73,1.82,1.20,1.28,'#7f6759');b.box(0,1.01,2.38,1.46,.39,.03,'#8c9c9d');for(const x of [-.95,.95])for(const z of [-1.64,1.7])b.rod([x-.045,.35,z],[x+.045,.35,z],.30,iron);},'Грузовик над пролётом');
            let last=-90,sounded=-90;
            return a=>{
                const real=a.c.sim?.cars?.some(c=>['truck','van','bus','flatbed','tanker'].includes(c.kind)&&Math.abs(c.speed||0)>1&&Math.abs(c.x-46)<4&&Math.abs(c.z-68)<5);
                const t=a.s.pass!=null?a.elapsed-a.s.pass:Infinity;
                truck.visible=t>=0&&t<7;
                if(truck.visible)truck.position.set(-7.8,1.96,8-t*3.2);
                if(real||t>=1&&t<3.8)last=a.elapsed;
                const shake=a.elapsed-last;needles.rotation.z=shake<.32?Math.sin(a.elapsed*17)*.004:0;dust.visible=shake<1.5;
                if(dust.visible){dust.position.y=-((a.elapsed*1.08)%1.55);if(a.elapsed-sounded>4&&a.c.player&&Math.hypot(a.c.player.x-53.8,a.c.player.z-68)<9){a.sound(1700,.12);sounded=a.elapsed;}}
            };
        }},
    {id:60,title:'Линия старого снегопада',note:'В срезе сугроба на карьерном шоссе сохранилась история зимы. Найдите пыль, принесённую со стороны дробильни.',
        points:[[-433,-53,'Прочитать слои сугроба']],
        interact(a){
            if(a.s.done)return tell(a,'Снизу вверх видны первый чистый снег, карьерная пыль и более поздний серый наст. История ветра сохранилась под поверхностью.');
            choose(a,'В срезе видны серая корка, рыжая тонкая полоса и белый пухлый слой. В какой день ветер шёл от дробильни?',['По серой корке','По белому верхнему слою','По рыжей минеральной пыли'],2,done,'Рыжая линия проходит через весь сугроб. Под ней лежит снег, выпавший до ветра с карьера.');
        },
        build(v){v.mesh(b=>{const rows=[[.12,.20,'#b3c0c0'],[.32,.19,snow],[.434,.037,'#b0835c'],[.51,.115,'#c7cdcb'],[.62,.09,'#9caaa9'],[.76,.19,white]];
            for(let j=0;j<rows.length;j++){const [y,h,col]=rows[j];for(let k=0;k<12;k++)b.box((k-5.5)*.30,y+.04*Math.sin(k*.49),-1.5-j*.025,.302,h,.86-j*.055,col);}
        },'Срез сугроба с карьерной пылью');}}
];
module.exports=nature;
