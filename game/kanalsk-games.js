'use strict';
const {wood,steel,cream,snow,red,green,blue,yellow,clamp,since,entry,option,part,plaque,bench,flag,seat,figure,result,go,choices}=require('./kanalsk-leisure-tools.js');
const {mazeOrigin,mazeSolids}=require('./kanalsk-snow-maze-layout.js');

function sledMesh(v){
    return part(v,'Финские сани',b=>{
        for(const x of [-.28,.28]){
            b.rod([x,.065,-.72],[x,.065,1.12],.024,steel);
            b.rod([x,.065,-.72],[x,.18,-.92],.024,steel);
            b.rod([x,.09,.08],[x,1.03,.27],.029,red);
            b.rod([x,.09,-.38],[x,.43,-.38],.024,red);
        }
        seat(b,0,.43,-.28);
        b.rod([-.35,1.03,.27],[.35,1.03,.27],.033,wood);
    });
}
const sled = entry(61,'Финские сани','Петля Северного посёлка. До флажка один партнёр толкает, обратно роли меняются.',
    [[-44,-632,'Взяться за сани'],[-61,-632,'Поменяться местами у флага']],
    a=>{
        if(a.i===1){
            if(a.s.leg!==1)return a.menu('Поворотная вешка. За парой саней идите к старту.',[option('Отметить старт',()=>a.pin(0))]);
            return go(a,0,{leg:2,at:a.elapsed},'Поменялись местами. Возвращайтесь на стартовую линию.');
        }
        if(a.s.leg===2){
            const seconds=Math.round(a.elapsed-a.s.start);
            return result(a,{leg:0,best:Math.min(a.s.best??Infinity,seconds)},'Время пары — '+seconds+' с. Лучшее записано судьёй.',[392,494]);
        }
        if(a.s.leg===1)return a.menu('Напарник ждёт у поворотной вешки.',[option('Показать поворот',()=>a.pin(1))]);
        choices(a,'Судья держит сани за спинку. Ваш лучший круг: '+(a.s.best!==undefined?a.s.best+' с':'пока пусто')+'. Кто начинает?', ['Толкаю я','Толкает напарник'],k=>go(a,1,{driver:k,leg:1,start:a.elapsed},'Старт! Ведите сани к красному флажку.'));
    },(v,i)=>{
        flag(v,-.85,-.65,i?red:green); if(i)return;
        const rig=sledMesh(v),rider=v.person(6,0,-1,0,'resident','arena');
        return a=>{
            const moving=!!a.s.leg, p=a.c.player, end=a.s.leg===2;
            const x=moving?p.x-v.root.position.x:-.2, z=moving?p.z-v.root.position.z:-1.05;
            const yaw=moving?(end?-Math.PI/2:Math.PI/2):0;
            rig.position.set(x,0,z); rig.rotation.y=yaw;
            const seated= moving&&((a.s.driver===0)!==end);
            rider.root.position.set(x+Math.sin(yaw)*(seated?-.22:.91),seated?-.27:0,z+Math.cos(yaw)*(seated?-.22:.91));
            rider.root.rotation.y=yaw;
        };
    });

const curling=entry(62,'Дворовый кёрлинг','На утреннем льду камень скользит дальше. После смены дорожку припорашивает снегом.',
    [[-56,-604,'Бросить камень']],
    a=>{
        const drag=a.minutes<12*60?1:a.minutes<18*60?.88:.75, distance=7.2;
        choices(a,'До центра мишени 7,2 м. '+(drag===1?'Лёд гладкий.':drag===.88?'По льду уже ходили в валенках.':'На льду рыхлый снег.')+' Выберите силу толчка.',
            ['Мягкий · 7,2 м на чистом льду','Средний · 8,2 м','Сильный · 9,6 м'],k=>{
                const run=[7.2,8.2,9.6][k]*drag;
                const delta=Math.abs(distance-run);
                result(a,{run,at:a.elapsed,best:Math.min(a.s.best??10,delta)},delta<.16?'Камень стоит в центре дома.':('Камень остановился '+(run<distance?'перед домом':'за домом')+', до центра '+delta.toFixed(1)+' м.'),[190,230]);
            });
    },v=>{
        part(v,'Ледовая дорожка и дом',b=>{
            b.box(0,.025,3.15,2.55,.05,9.9,'#9fbcc5');
            for(const [size,c] of [[1.6,blue],[1.18,cream],[.75,red],[.33,cream]])b.ball(0,.057+(1.7-size)*.009,6.5,size,.026,size,c);
        });
        const stone=part(v,'Камень с ручкой',b=>{b.ball(0,.13,0,.37,.21,.37,steel);b.rod([-.09,.23,0],[.09,.26,0],.027,red);});
        return a=>{stone.position.z=-.7+(a.s.run??0)*(1-Math.pow(1-clamp(since(a)/2.4),2));};
    });

const pins=entry(63,'Снежные городки','Пять чурок на плотном пятачке. После броска на снегу остаются лунки.',
    [[-23,-622,'Выбить городки']],
    a=>{
        const mask=a.s.mask??0;
        if(mask===31)return a.menu('Площадка выбита за '+a.s.shots+' броска.',[option('Поставить новую фигуру',()=>a.change({mask:0,shots:0},'Чурки вернули на место.'))]);
        choices(a,'Бита в руке. На площадке осталось '+[1,2,4,8,16].filter(bit=>!(mask&bit)).length+' чурок. Куда целиться?',
            ['В левую связку','В середину','В правую связку'],k=>{
                const next=mask|[3,4,24][k];
                result(a,{mask:next,shots:(a.s.shots??0)+1,aim:k,at:a.elapsed},next===31?'Последние чурки выбиты!':next===mask?'Бита легла в старый след.':'Чурки разлетелись. На их месте остались лунки.',[165,98]);
            });
    },v=>{
        const positions=[[-.6,0],[-.34,.33],[0,-.2],[.32,.26],[.57,-.01]];
        const posts=positions.map(([x,z])=>part(v,'Городок',b=>b.rod([0,0,0],[0,.32,0],.085,wood),x,0,z-2));
        part(v,'Снег вокруг лунок',b=>positions.forEach(([x,z])=>b.ball(x,.013,z-2,.22,.025,.22,'#7e9297')));
        const bat=part(v,'Бита',b=>b.rod([-.36,.12,0],[.36,.12,0],.045,wood));
        return a=>{
            posts.forEach((p,j)=>{const down=Boolean((a.s.mask??0)&(1<<j));p.position.z=positions[j][1]-2-(down?.45+j*.085:0);p.rotation.x=down?-1.3:0;});
            bat.position.set(((a.s.aim??1)-1)*.5,0,-clamp(since(a)/.7)*1.75);bat.visible=a.s.at!==undefined;
        };
    });

const hockey=entry(64,'Лига настольного хоккея','Комната отдыха. Крайний левый нападающий застревает, если тянуть штангу прямо.',
    [[517.55,-.86,'Сыграть период','locker']],
    a=>{
        if(a.s.puck!==1)return choices(a,'Пятёрки расставлены. Соперник закрыл центр. Кому отдать шайбу?',['Центральному','Левому крайнему'],k=>a.change({puck:k,at:a.elapsed},k?'Шайба у левого. Штанга заедает, но есть боковой люфт.':'Защитник перехватил шайбу. Новое вбрасывание.'));
        choices(a,'Вратарь смещается за шайбой. Выберите движение штанги.', ['Дёрнуть прямо','Отвести вбок и развернуть'],k=>result(a,{puck:0,goals:(a.s.goals??0)+k,at:a.elapsed,goal:k},k?'Гол левым! На табло '+((a.s.goals??0)+1)+'.':'Штанга застряла. Соперник вынул шайбу.',k?[523,659]:[174]));
    },v=>{
        bench(v,1.55);
        part(v,'Настольный хоккей',b=>{
            b.box(0,.96,-1.15,1.55,.1,.83,cream);
            for(const z of [-1.58,-.72])b.box(0,1.025,z,1.58,.1,.035,red);
            for(let j=0;j<6;j++){const x=(j-2.5)*.21; b.rod([x,1,-1.62],[x,1,-.66],.012,steel);figure(b,x,1.016,-1.23+.18*(j%2),.31,j%2?red:blue);}
        });
        const puck=part(v,'Шайба',b=>b.ball(0,0,0,.06,.023,.06,'#262c2e'));
        return a=>{puck.position.set(a.s.puck?-.47:a.s.goal?.64:0,1.025,a.s.puck?-1.40:-1.14);};
    });

const trackPoints=[[-96,-632,'Получить маршрутную карточку'],[-110,-632,'Пробить ромб'],[-110,-645,'Пробить круг'],[-94,-645,'Пробить крест']];
const stamps=['','◇','○','+'];
const shoes=entry(65,'Ориентирование на снегоступах','Три вешки с дыроколами. Порядок выбирает участник, финиш у судьи.',
    trackPoints,a=>{
        if(!a.i){
            if(a.s.card?.length===3)return result(a,{best:a.s.card,card:'',issued:false},'Карточка принята. Порядок отметок: '+a.s.card+'.',[350,440,550]);
            if(a.s.card)return a.menu('В карточке '+a.s.card+'. До финиша нужны все три штампа.',trackPoints.slice(1).flatMap((p,k)=>a.s.card.includes(stamps[k+1])?[]:[option(p[2],()=>a.pin(k+1))]));
            return a.menu('Последняя зачтённая петля: '+(a.s.best||'пока нет')+'. Возьмите карточку и пройдите три любых вешки.',[option('Взять карточку',()=>go(a,1,{card:'',issued:true},'Пустая карточка выдана. Выберите первый дырокол.'))]);
        }
        if(!a.s.issued)return go(a,0,{},'Для старта нужна карточка судьи.');
        if((a.s.card||'').includes(stamps[a.i]))return a.menu('Здесь уже пробито '+stamps[a.i]+'.',trackPoints.map((p,k)=>option(p[2],()=>a.pin(k))).filter((_,k)=>k!==a.i));
        const card=(a.s.card||'')+stamps[a.i], next=card.length===3?0:stamps.findIndex((m,k)=>k&&!card.includes(m));
        go(a,next,{card},'Дырокол оставил '+stamps[a.i]+'. Карточка: '+card+'.');
    },(v,i)=>{flag(v,-.5,-.65,[green,red,blue,yellow][i],stamps[i]||'С'); if(i)part(v,'Дырокол и тесёмка',b=>{b.box(-.5,.7,-.6,.18,.065,.12,steel);b.rod([-.5,.72,-.59],[-.43,.8,-.57],.022,red);});});

const dogGame=entry(66,'Найди игрушку по запаху','Клуб собаководов. Следите за ушами и носом собаки, прежде чем выбрать сугроб.',
    [[-31,-611,'Пройти след с собакой']],a=>{
        if(!a.s.search)return a.menu('Кинолог прячет игрушку. Отпустите поводок и посмотрите, куда собака поведёт носом.',[option('Дать обнюхать варежку',()=>a.change({search:true,target:((a.s.round??0)+a.day+1)%3,at:a.elapsed},'Собака пошла между тремя сугробами.'))]);
        choices(a,'Где собака задержалась? Сугробы пронумерованы слева направо.', ['Левый','Средний','Правый'],k=>{
            if(k!==a.s.target)return a.change({miss:k},'Под снегом пусто. Посмотрите, куда повернулись уши.');
            result(a,{search:false,round:(a.s.round??0)+1,found:k},'Пёс вынес из сугроба потёртый красный мячик.',[440,520]);
        });
    },v=>{
        for(let k=0;k<3;k++)part(v,'Сугроб',b=>b.ball((k-1)*1.1,.18,-1.8,.91,.65,.8,snow));
        const dog=part(v,'Разыскная собака',b=>{
            b.ball(0,.44,0,.30,.35,.55,'#927855'); b.ball(0,.63,-.28,.27,.27,.31,'#9c8059');
            for(const side of [-1,1]){b.tri([side*.12,.70,-.28],[side*.07,.90,-.24],[side*.02,.72,-.35],steel);
                for(const z of [-.17,.17])b.rod([side*.09,.40,z],[side*.11,.035,z],.043,'#554d43');}
            b.ball(0,.60,-.47,.12,.10,.12,'#443e35');b.rod([0,.49,.24],[0,.68,.44],.035,'#786041');
        });
        const ball=part(v,'Мяч',b=>b.ball(0,0,0,.14,.14,.14,red));
        return a=>{const target=(a.s.search?a.s.target:a.s.found??1)-1;dog.position.set(target*clamp(since(a)/1.2)*.95,0,-.9);dog.rotation.y=target*.32;ball.visible=!a.s.search&&a.s.found!==undefined;ball.position.set(dog.position.x,.49,-1.37);};
    });

const yacht=entry(67,'Буер на заливе','Клуб на размеченной ледовой трассе. Вымпел показывает, какой галс нужен у следующей вешки.',
    [[268,73,'Выйти на лёд с буером']],a=>{
        const leg=a.s.leg??0, wind=leg%2;
        choices(a,'Вымпел тянется '+(wind?'влево':'вправо')+'. '+(leg?'Вы у дальней вешки.':'Старт у жёлтого флага.')+' На каком борту оставить парус?', ['На левом','На правом'],k=>{
            if(k!==wind)return a.change({luff:true,at:a.elapsed},'Парус заполоскал. Буер потерял ход, вешку ещё можно взять.');
            const lap=leg===1;
            result(a,{leg:lap?0:1,trips:(a.s.trips??0)+(lap?1:0),luff:false,at:a.elapsed},lap?'Буер вернулся к старту. Круг зачтён.':'Взяли боковой ветер и обогнули дальнюю вешку. На обратном курсе переложите парус.',[247,330]);
        });
    },v=>{
        for(const [x,z,col] of [[-2,-2,yellow],[6,2,red]])flag(v,x,z,col);
        const hull=part(v,'Ледовый буер',b=>{
            b.rod([0,.22,-.93],[0,.22,.93],.095,wood);b.rod([-1,.2,.36],[1,.2,.36],.053,wood);
            for(const [x,z] of [[-1,.35],[1,.35],[0,-.8]])b.rod([x,.07,z-.28],[x,.07,z+.28],.034,steel);
            b.rod([0,.21,-.25],[0,2.25,-.25],.025,wood);
        });
        const sail=part(v,'Парус',b=>b.tri([0,2.24,-.25],[0,.40,-.25],[0,.50,1.04],cream));hull.add(sail);
        return a=>{const u=clamp(since(a)/2.8); const t=a.s.at===undefined?0:a.s.luff?(a.s.leg?1:0):a.s.leg?u:1-u;
            hull.position.set(-1+6.8*t,0,-.9+2.7*t);hull.rotation.y=a.s.leg?1.8:-1.35;sail.rotation.y=a.s.luff?Math.sin(a.elapsed*15)*.28:(a.s.leg?.55:-.55);};
    });

const relay=entry(68,'Эстафета с фонарями','Сумеречная эстафета Северного посёлка. Передайте цветной фонарь у двух судей.',
    [[4,-624,'Взять фонарь команды'],[17,-628,'Передать фонарь на вираже'],[12,-641,'Принять фонарь на прямой']],a=>{
        if(!a.i && !a.s.leg){
            if(a.minutes<17*60&&a.minutes>=6*60)return a.menu('Команды собираются в сумерках.',[option('Дождаться 17:00',()=>a.wait(1020))]);
            return choices(a,'Какой фонарь взять на старт?', ['Янтарный','Зелёный','Синий','Красный'],k=>go(a,1,{lamp:k,leg:1,at:a.elapsed},'Фонарь зажжён. Первый участник ждёт на вираже.'));
        }
        if(a.i===0&&a.s.leg===3)return result(a,{leg:0,time:Math.round(a.elapsed-a.s.at)},'Команда пересекла линию за '+Math.round(a.elapsed-a.s.at)+' с.',[440,660]);
        if(a.i===a.s.leg)return go(a,a.i===2?0:2,{leg:a.i+1},'Передача принята. Следующий участник уже бежит.');
        return a.menu('Судья показывает на следующий участок.',[option('Отметить на карте',()=>a.pin((a.s.leg??0)%3))]);
    },(v,i)=>{
        flag(v,-.55,-.55,cream);
        const colors=[yellow,green,blue,red];
        const teams=colors.map((col,n)=>part(v,'Участник с фонарём',b=>{figure(b,0,0,0,2.25,col,.19);b.ball(.33,.90,-.03,.16,.18,.16,col);}));
        return a=>teams.forEach((runner,n)=>{const t=a.elapsed*(.34+n*.017)+n*1.8;runner.visible=a.minutes>=1020||a.minutes<360;runner.position.set(Math.sin(t)*(1.45+i*.16),0,-1.8+Math.cos(t)*.85); runner.rotation.y=-t;});
    });

const mazePoints=[[-78,-625,'Выбрать роль у лабиринта'],[-75,-630,'Позвать из первого поворота'],[-80,-637,'Позвать из дальнего поворота'],[-85,-631,'Выйти из лабиринта']];
const maze=entry(69,'Лабиринт на один голос','Пешеход ищет проход по подсказкам. Наблюдатель видит коридоры сверху и подсказывает соседу.',
    mazePoints,a=>{
        if(a.i===0 && !a.s.mode)return choices(a,'Где хотите быть?', ['Идти по голосу','Подсказывать с балкона'],k=>k? a.change({mode:'guide',step:1},'С площадки видно: сначала к красной вешке справа, у синей налево, затем прямо к выходу.') :go(a,1,{mode:'walk',step:1},'С балкона: «Сперва направо, у красной вешки окликни меня!»'));
        if(a.s.mode==='guide'&&!a.i){
            const step=a.s.step,expected=[0,1,0,2][step];
            return choices(a,'Сосед в коридоре № '+step+'. В какую сторону его вести?', ['Налево','Направо','Прямо'],k=>{
                if(k!==expected)return a.change({},'Сосед дошёл до тупика и вернулся к повороту.');
                a.change(step===3?{mode:'',step:0}:{step:step+1},step===3?'Сосед вышел и машет вам обеими руками.':'Сосед дошёл до следующей вешки.');
            });
        }
        if(a.s.mode==='walk'&&a.i===a.s.step){
            if(a.i===3)return result(a,{mode:'',step:0},'Вы у выхода. Голос зовёт поменяться местами.',[392,523]);
            return go(a,a.i+1,{step:a.i+1},a.i===1?'«Теперь влево к синему флажку!»':'«Прямо, потом на выход к верёвке!»');
        }
        a.menu('Отсюда слышно соседа у поворота.',[option('Отметить нужное место',()=>a.pin(a.s.mode==='walk'?a.s.step:0))]);
    },(v,i)=>{
        if(i){flag(v,.65,-.67,[yellow,red,blue,green][i]);return;}
        part(v,'Снежные стены лабиринта',b=>{
            for(const wall of mazeSolids)b.box(wall.x-mazeOrigin.x,wall.h/2,wall.z-mazeOrigin.z,wall.w,wall.h,wall.d,snow);
            b.box(-1.5,.83,.4,1.12,1.65,1,wood);
        });
        const neighbour=part(v,'Сосед в красной шапке',b=>figure(b,0,0,0,2.7,red,.22));
        return a=>{const t=a.s.mode==='guide'?a.s.step:0;neighbour.position.set([-.8,3,-2,-7][t],0,[1,-5,-12,-6][t]);};
    });

const jump=entry(70,'Рекорд дворовой горки','Прищепки на верёвке отмечают дальность. На зелёной написано имя дворничихи Нины.',
    [[-34,-641,'Спрыгнуть с дворовой горки']],a=>{
        if(a.s.takeoff)return choices(a,'Перед краем трамплина поперёк горки три зарубки. Где оттолкнуться?', ['У первой','На краю','Уже на спуске'],k=>{
            const length=[2.6,4.8,2.9][k]+a.s.run*.55,best=Math.max(length,a.s.best??0);
            result(a,{takeoff:false,best,length,at:a.elapsed,nina:false},'Прыжок '+length.toFixed(1)+' м. Прищепка на отметке '+best.toFixed(1)+' м.',[294,392]);
        });
        a.menu('Детский рекорд '+((a.s.best??0).toFixed(1))+' м. У Нины прошлогодние 5,7 м.',[
            option('Короткий разбег',()=>a.change({takeoff:true,run:0},'Коротко разогнались. Выберите точку толчка.')),
            option('Разбег от забора',()=>a.change({takeoff:true,run:2},'Полный разгон. Внизу дети натянули мерную верёвку.')),
            option('Позвать дворничиху',()=>a.change({nina:true,length:5.7,at:a.elapsed},'Нина отставила метлу и повторила прошлогодние 5,7 метра.'))]);
    },v=>{
        part(v,'Горка и мерная верёвка',b=>{b.tri([-1,0,-.7],[1,0,-.7],[-1,1.25,-3.8],snow);b.tri([1,0,-.7],[1,1.25,-3.8],[-1,1.25,-3.8],snow);
            b.rod([1.25,.72,-1],[1.25,.72,5.8],.014,steel);for(const z of [-1,5.8])b.rod([1.25,0,z],[1.25,.85,z],.03,wood);b.box(1.25,.66,4.7,.07,.17,.08,green);});
        const pin=part(v,'Прищепка игрока',b=>b.box(0,0,0,.065,.2,.075,yellow));
        const jumper=part(v,'Прыгун',b=>figure(b,0,0,0,2.2,red,.22));
        return a=>{pin.visible=(a.s.best??0)>0;pin.position.set(1.25,.68,-1+(a.s.best??0));const t=clamp(since(a)/1.4);jumper.visible=a.s.at!==undefined;jumper.position.set(0,.15+Math.sin(t*Math.PI)*1.2,-1+t*(a.s.length??0));};
    });

module.exports=[sled,curling,pins,hockey,shoes,dogGame,yacht,relay,maze,jump];
