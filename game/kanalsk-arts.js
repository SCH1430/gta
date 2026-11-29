'use strict';
const {wood,steel,cream,snow,red,green,blue,yellow,clamp,since,entry,option,part,plaque,bench,flag,boat,figure,result,go,choices}=require('./kanalsk-leisure-tools.js');

const shadow=entry(71,'Театр теней столовой','За простынёй на обеденном перерыве работает крошечный порт: кран, буксир и поклон после финальной реплики.',
    [[499.7,.85,'Встать за ширму','canteen']],a=>{
        const step=a.s.beat??0, lines=['«К причалу подходит буксир…»','«И стрелу опускает портовый кран…»','«Груз на берегу. Артисты!»'];
        choices(a,lines[step]+' Какую фигуру вывести?', ['Вывести буксир','Опустить стрелу','Поклониться'],k=>{
            const hit=k===step;
            result(a,{beat:hit?(step+1)%3:step,move:k,at:a.elapsed,shows:(a.s.shows??0)+(hit&&step===2?1:0)},
                hit?(step===2?'Кораблик кланяется вместе с краном. Из первого ряда кричат «Ещё!»':'Реплика и тень совпали. Рассказчик перевернул страницу.'):'Дети засмеялись: фигура вышла не в свою реплику.',hit?[392,523]:[261]);
        });
    },v=>{
        part(v,'Полотняная ширма',b=>{
            for(const x of [-1.25,1.25])b.rod([x,0,-1.5],[x,2.05,-1.5],.044,wood);
            b.box(0,1.45,-1.55,2.46,1.15,.038,'#e4d5ad');b.box(0,.69,-1.45,2.5,.37,.12,blue);
            for(const x of [-.85,-.5,.74])figure(b,x,0,1.45,1.55,green,.14);
        });
        const littleBoat=part(v,'Картонный буксир',b=>{b.box(0,0,0,.5,.11,.04,steel);b.box(-.05,.11,0,.22,.14,.04,steel);b.rod([.12,.07,0],[.12,.25,0],.03,steel);});
        const crane=part(v,'Картонная стрела',b=>{b.rod([0,0,0],[.62,.31,0],.039,steel);b.rod([.62,.31,0],[.62,.02,0],.014,steel);});
        return a=>{const t=clamp(since(a)/1.8),bow=a.s.move===2?Math.sin(t*Math.PI):0;
            littleBoat.position.set(-.85+(a.s.beat||a.s.move===2?.68:0)*(a.s.move===0?t:1),1.22-.1*bow,-1.49);littleBoat.rotation.z=-.22*bow;
            crane.position.set(.37,1.46,-1.48);crane.rotation.z=a.s.move===1?-.56*t:-.22*bow;};
    });

const typeLetters=['М','И','Р','А'],desired='АРИМ';
function glyph(b,char,x,y,z,k,color,mirror){
    const lines={М:[[0,0,0,1],[0,1,.5,.4],[.5,.4,1,1],[1,1,1,0]],И:[[0,0,0,1],[0,0,1,1],[1,1,1,0]],
        Р:[[0,0,0,1],[0,1,.9,1],[.9,1,.9,.55],[.9,.55,0,.55]],А:[[0,0,.5,1],[.5,1,1,0],[.2,.4,.8,.4]]};
    for(const [sx,sy,ex,ey] of lines[char])b.rod([x+(mirror?1-sx:sx)*k,y+sy*k,z],[x+(mirror?1-ex:ex)*k,y+ey*k,z],k*.065,color);
}
const press=entry(72,'Литеры районной типографии','Наберите название улицы Мира зеркальными литерами. На оттиске порядок перевернётся.',
    [[-153,38,'Набрать строку на прессе']],a=>{
        const set=a.s.set??'',opts=typeLetters.map(l=>option('Поставить «'+l+'»',()=>a.change({set:set+l},'В кассе: '+set+l+'.')));
        if(set.length>0)opts.push(option('Вынуть последнюю литеру',()=>a.change({set:set.slice(0,-1)},'Последняя литера снята.')));
        if(set.length===4)opts.splice(0,4,option('Опустить рычаг',()=>{
            const print=[...set].reverse().join('');
            result(a,{print,set:'',at:a.elapsed},'Оттиск «'+print+'». '+(set===desired?'Адрес набран верно.':'На бумаге видна опечатка. Можно оставить его на память.'),[150]);
        }));
        a.menu('В заявке «МИРА». Верстатка читается справа налево. В кассе: '+(set||'пусто')+'. Последний оттиск: '+(a.s.print||'—')+'.',opts);
    },v=>{
        bench(v,1.86);part(v,'Ручной печатный пресс',b=>{b.box(-.43,1.03,-1.16,.68,.2,.53,steel);b.rod([-.68,1.05,-1.35],[-.68,1.63,-1.35],.033,steel);
            b.box(-.43,1.60,-1.30,.6,.07,.17,steel);b.rod([-.43,1.55,-1.24],[-.16,1.78,-1.03],.031,wood);b.box(.34,1.24,-1.34,.85,.46,.05,cream);});
        const printed=Array.from({length:4},(_,pos)=>typeLetters.map(l=>part(v,'Буква '+l,b=>glyph(b,l,-.006+pos*.18,1.15,-1.30,.12,steel,false))));
        const sorts=Array.from({length:4},(_,pos)=>typeLetters.map(l=>part(v,'Литера '+l,b=>{b.box(-.66+pos*.15,1.16,-1.03,.137,.17,.14,wood);glyph(b,l,-.71+pos*.15,1.1,-.95,.10,cream,true);})));
        return a=>{printed.forEach((row,i)=>row.forEach((m,k)=>m.visible=a.s.print?.[i]===typeLetters[k]));sorts.forEach((row,i)=>row.forEach((m,k)=>m.visible=a.s.set?.[i]===typeLetters[k]));};
    });

const patches=['зубчатое колесо литейной','якорь дока','сосна лесозавода'];
const tapestry=entry(73,'Гобелен из рабочих нашивок','Из трёх нашивок разных бригад складывается панно. Порядок стежков останется в ДК.',
    [[278.2,1.26,'Подойти к пяльцам','metal-hall'],[-105,-109,'Взять нашивку литейщиков'],[96,310,'Взять нашивку докеров'],[156,679,'Взять нашивку лесозавода']],
    a=>{
        const bag=a.s.bag??'',cloth=a.s.cloth??'';
        if(a.i){
            const mark=String(a.i);
            if(cloth.includes(mark)||bag.includes(mark))return a.menu('Эта бригада уже передала лоскут.',[option('К пяльцам',()=>a.pin(0))]);
            return go(a,0,{bag:bag+mark},'Рабочий отпорол запасную нашивку: '+patches[a.i-1]+'.');
        }
        const opts=[];
        for(let i=1;i<=3;i++){
            if(bag.includes(i))opts.push(option('Пришить · '+patches[i-1],()=>a.change({bag:bag.replace(i,''),cloth:cloth+i},cloth.length===2?'Гобелен закончен. Узор остаётся в ДК.':'Ещё один кусочек пришит к общей ткани.')));
            else if(!cloth.includes(i))opts.push(option('Найти · '+patches[i-1],()=>a.pin(i)));
        }
        return a.menu('На пяльцах '+cloth.length+' из трёх лоскутов. '+(cloth.length?'Слева направо: '+[...cloth].map(n=>patches[n-1]).join(', ')+'.':''),opts);
    },(v,i)=>{
        if(i){v.person(2+i,-.65,-1.15,.25,i===1?'mechanic':'resident');part(v,'Цеховая нашивка',b=>b.box(-.43,1.28,-1.09,.14,.15,.07,[red,blue,green][i-1]));return;}
        part(v,'Рама гобелена',b=>{b.box(0,1.34,-1.42,1.97,.97,.08,wood);b.box(0,1.34,-1.36,1.83,.84,.028,'#af9d7c');for(const x of [-.9,.9])b.box(x,.62,-1.47,.06,1.23,.07,wood);});
        const panels=Array.from({length:3},(_,pos)=>[1,2,3].map(k=>part(v,'Ткань с вышивкой',b=>{
            const x=(pos-1)*.56;b.box(x,1.34,-1.33,.5,.59,.025,[red,blue,green][k-1]);
            if(k===1){for(let j=0;j<8;j++){const ang=j*Math.PI/4;b.rod([x+Math.sin(ang)*.06,1.34+Math.cos(ang)*.06,-1.31],[x+Math.sin(ang)*.14,1.34+Math.cos(ang)*.14,-1.31],.014,cream);}}
            if(k===2){b.rod([x,1.5,-1.31],[x,1.19,-1.31],.015,cream);for(const side of [-1,1])b.rod([x,1.19,-1.31],[x+side*.14,1.30,-1.31],.017,cream);}
            if(k===3)b.tri([x,1.51,-1.31],[x-.15,1.23,-1.31],[x+.15,1.23,-1.31],cream);
        })));
        return a=>panels.forEach((row,j)=>row.forEach((p,k)=>p.visible=a.s.cloth?.[j]===String(k+1)));
    });

const automaton=entry(74,'Механическая витрина универмага','Ручка вращает вал с жестяными рабочими. В середине оборота один возвращается за шапкой.',
    [[24,-671,'Повернуть ручку витрины']],a=>{
        choices(a,'Риска на маховике: '+(a.s.gear??0)+' из 8. Как крутить?', ['На одну риску','Быстро на три риски','Вернуть на одну риску'],k=>{
            const n=((a.s.gear??0)+[1,3,-1][k]+8)%8;
            result(a,{gear:n,at:a.elapsed,slow:k===0},n===4&&k===0?'Один жестяной рабочий идёт обратно. Его шапка осталась у ворот.':n===5?'Шапка нашлась. Фигурка догоняет смену.':'Шестерня щёлкнула. Колонна сдвинулась к трамваю.',[230]);
        });
    },v=>{
        bench(v,2.4);part(v,'Витрина',b=>{b.box(0,1.26,-1.48,2.4,.72,.045,cream);b.box(-.83,1.15,-1.27,.45,.5,.26,steel);b.box(.87,1.08,-1.21,.48,.32,.27,red);
            for(let j=0;j<3;j++)b.box(.70+j*.14,1.13,-1.065,.11,.10,.014,cream);});
        const crowd=Array.from({length:4},(_,k)=>part(v,'Жестяной рабочий',b=>figure(b,0,0,0,.43,k===2?red:blue)));
        const hat=part(v,'Забытая шапка',b=>b.ball(0,0,0,.065,.042,.06,red));
        return a=>{const g=a.s.gear??0;crowd.forEach((p,j)=>{const t=j===2&&g===4?.15:((g/8+j*.125)%1);p.position.set(-.69+1.45*t,.937,-1.06);p.rotation.y=j===2&&g===4?-1.2:.8;});
            hat.position.set(g<5?-.65:crowd[2].position.x,g<5?.951:1.167,-1.05);};
    });

const obscura=entry(75,'Камера-обскура','За чёрной занавеской движется перевёрнутая улица. Знакомый готов выйти и помахать большой варежкой.',
    [[-173,-20,'Заглянуть за занавеску'],[-172,-12,'Позвать знакомого в кадр']],a=>{
        if(a.i===1)return go(a,0,{wave:true,at:a.elapsed},'Знакомый поднял красную варежку. Вернитесь к белому экрану.');
        a.menu(a.s.wave?'Красная варежка машет вниз головой. Если закрыть отверстие, картинка погаснет.':'На стене движется перевёрнутая улица. У рамы есть шторка.',
            [option(a.s.shut?'Открыть отверстие':'Задвинуть шторку',()=>a.change({shut:!a.s.shut},a.s.shut?'Улица снова появилась на белой стене.':'Свет исчез. Остался пустой белый экран.')),option('Позвать знакомого',()=>a.pin(1))]);
    },(v,i)=>{
        if(i){
            v.person(8,-1.13,-.4,2.7);
            const mitten=part(v,'Огромная варежка',b=>{b.ball(0,0,0,.25,.33,.16,red);b.ball(.12,-.025,0,.1,.13,.10,red);});
            return a=>{mitten.visible=!!a.s.wave;mitten.position.set(-.87+Math.sin(a.elapsed*3)*.1,1.72,-.4);};
        }
        part(v,'Тёмная кабина с экраном',b=>{b.box(0,1.46,-1.65,2.64,2.7,.08,'#343837');b.box(0,1.43,-1.60,2.1,1.32,.04,cream);b.box(-1.3,1.46,-.97,.08,2.65,1.4,'#373b39');b.box(0,2.77,-.97,2.64,.08,1.42,'#343837');});
        const puppet=part(v,'Перевёрнутая проекция',b=>{figure(b,0,0,0,.76,blue,.44);b.ball(.13,.53,0,.09,.12,.06,red);});
        puppet.rotation.z=Math.PI;
        const paperStreet=part(v,'Перевёрнутый фасад в проекции',b=>{
            b.box(0,.38,0,2.02,.43,.009,'#acb5b3');b.box(-.48,-.17,0,.99,.64,.009,'#b19a84');
            for(let j=0;j<5;j++)for(let k=0;k<2;k++)b.box(-.85+j*.18,-.30+k*.20,.009,.105,.15,.008,'#586f72');
            for(const x of [-.87,-.33])b.box(x,-.48,0,.075,.26,.008,'#9c776a');
        },0,1.43,-1.542);
        const shadows=Array.from({length:6},(_,j)=>part(v,'Движение улицы в проекции',b=>{
            if(j<3)figure(b,0,0,0,1,j%2?steel:blue);else {b.box(0,.13,0,.66,.22,.07,green);b.box(-.06,.3,0,.36,.17,.07,blue);}
        }));
        for(const p of shadows)p.rotation.z=Math.PI;
        const T=v.T,display=new T.Mesh(new T.PlaneGeometry(2.04,1.26),new T.MeshBasicMaterial({color:'#ffecd2',toneMapped:false}));
        v.resource?.(display.geometry);v.resource?.(display.material);
        display.position.set(0,1.43,-1.567);display.rotation.z=Math.PI;v.root.add(display);
        const camera=new T.PerspectiveCamera(47,2.04/1.26,.15,100);
        const target=new T.Vector3(-173.13,1.35,-12.4);
        let texture,last=-Infinity,enabled=false,inPass=false,failed=false;
        display.onBeforeRender=(renderer,scene)=>{
            if(!enabled||!renderer.isWebGLRenderer||inPass||failed)return;
            if(!texture){texture=new T.WebGLRenderTarget(256,160);v.resource?.(texture);display.material.map=texture.texture;display.material.needsUpdate=true;}
            const now=performance.now();if(now-last<220)return;last=now;
            const previous=renderer.getRenderTarget(), shadow=renderer.shadowMap.autoUpdate;
            const viewport=renderer.getViewport(new T.Vector4()),scissor=renderer.getScissor(new T.Vector4()),test=renderer.getScissorTest();
            inPass=true;display.visible=false;renderer.shadowMap.autoUpdate=false;
            try{camera.position.copy(v.root.position);camera.position.y+=1.55;camera.position.z+=.55;target.y=v.root.position.y+1.55;camera.lookAt(target);
                renderer.setRenderTarget(texture);renderer.setScissorTest(false);renderer.clear();renderer.render(scene,camera);
            }catch{failed=true;texture=null;display.material.map=null;display.material.needsUpdate=true;
            }finally{renderer.setRenderTarget(previous);renderer.setViewport(viewport);renderer.setScissor(scissor);renderer.setScissorTest(test);renderer.shadowMap.autoUpdate=shadow;display.visible=true;inPass=false;}
        };
        return a=>{
            enabled=!a.s.shut;display.visible=enabled;const fallback=enabled&&!texture;
            paperStreet.visible=fallback;puppet.visible=fallback&&!!a.s.wave;puppet.position.set(Math.sin(a.elapsed*2)*.10,1.78,-1.51);
            const people=a.c.sim?.people??[],cars=a.c.sim?.cars??[];
            shadows.forEach((m,j)=>{
                if(!fallback){m.visible=false;return;}
                const list=j<3?people:cars, index=j%3;
                const inView=list.filter(p=>p.z>v.root.position.z+2&&p.z<v.root.position.z+60&&Math.abs(p.x-v.root.position.x)<(p.z-v.root.position.z)*.66);
                const p=inView[index];m.visible=!!p;
                if(!p)return;
                const depth=p.z-v.root.position.z,s=clamp(2.7/depth,.07,.7);
                m.scale.setScalar(s);m.position.set(-(p.x-v.root.position.x)*1.15/depth,1.56+1.92/depth,-1.516);
            });
        };
    });

const horns=entry(76,'Хор заводских гудков','С трёх труб звучит юбилейная мелодия. Двор, где её сочинили, равноудалён от труб.',
    [[-111,-90,'Послушать мелодию во дворе'],[-125,-101,'Послушать литейный гудок'],[-97,-102,'Послушать гудок мастерских'],[-111,-64,'Послушать низкий гудок']],a=>{
        const notes=[[0,196],[1,247],[2,294],[0,196],[2,294],[1,247],[0,196]];
        notes.forEach(([n,hz],j)=>{if(!a.i||n===a.i-1)a.sound(hz,.39,j*.42);});
        a.menu(a.i?'При таком ветре рядом отчётливо слышна лишь своя партия.':'Три голоса сходятся в одну семинотную фразу.',[
            option(a.i?'Найти середину двора':'Отметить исполнение в блокноте',()=>a.i?a.pin(0):a.change({heard:true},'Жители попросили повторить хор на следующем юбилее.'))]);
    },(v,i)=>{if(!i){plaque(v,'ЗДЕСЬ СЛУШАЮТ ГУДКИ');return;}
        part(v,'Рупор над цехом',b=>{b.rod([0,0,-1.7],[0,3.1,-1.7],.1,steel);b.rod([0,2.95,-1.7],[.57,3.06,-1.7],.15,green);b.ball(.55,3.07,-1.7,.13,.48,.45,green);});});

const wrappersArrived=a=>Number.isInteger(a.s.printDay)&&a.day*1440+a.minutes>=(a.s.printDay+1)*1440+360;
const wrapper=entry(77,'Фантик местного эскимо','Типография печатает рисунок двумя красками. Сдвиг второй формы попадёт в киоск вместе с тиражом.',
    [[-167,38,'Совместить печатные формы'],[39,60,'Рассмотреть эскимо в киоске']],a=>{
        if(a.i){
            if(!wrappersArrived(a))return a.menu('Киоск принимает местное мороженое утренней машиной в 06:00.',[option(a.s.printDay===undefined?'К печатным формам':'Дождаться поставки',()=>a.s.printDay===undefined?a.pin(0):a.wait(360,Math.max(0,a.s.printDay+1-a.day-(a.minutes>360?1:0))))]);
            return a.change({kept:true},a.s.offset?'На партии виден двойной контур. Дети отложили редкий фантик для альбома.':'У всей партии ровный синий контур. Продавщица оставила вам первый фантик.');
        }
        const offset=a.s.dial??1;
        a.menu('На форме белый мишка. Смещение второго слоя: '+offset+' дел. Метки должны совместиться.',[
            option('Сдвинуть влево',()=>a.change({dial:Math.max(-2,offset-1)},'Синяя метка сдвинулась влево.')),
            option('Сдвинуть вправо',()=>a.change({dial:Math.min(2,offset+1)},'Синяя метка сдвинулась вправо.')),
            option('Отпечатать партию',()=>go(a,1,{offset,printDay:a.day,kept:false},'Тираж упакован. Новые фантики поступят в киоск завтра.'))]);
    },(v,i)=>{
        bench(v,i?1.35:1.7);
        const sheets=part(v,'Стопка фантиков',b=>{for(let n=0;n<(i?4:8);n++){const x=(n%4-1.5)*.23,z=-1.15+Math.floor(n/4)*.17;
            b.box(x,.945,z,.2,.04,.14,cream);b.ball(x,.968,z,.11,.019,.075,red);}});
        const layer=part(v,'Синий слой печати',b=>{for(let n=0;n<4;n++){const x=(n-1.5)*.23;b.ball(x,.977,-1.15,.075,.012,.044,blue);}});
        return a=>{const arrived=!i||wrappersArrived(a);sheets.visible=layer.visible=arrived;layer.position.x=(i?a.s.offset??0:a.s.dial??1)*.026;};
    });

const lantern=entry(78,'Снежные фонарики','Сложите купол из снежков. Рисунок просветов виден на снегу до следующего утра.',
    [[26,-634,'Сложить снежный фонарь']],a=>{
        choices(a,'Лампа уже приготовлена. Как оставить просветы в стенке?', ['Три луча','Четыре луча','Шесть лучей'],k=>a.change({count:[3,4,6][k],expires:a.day*1440+(a.minutes<360?360:1800)},'Купол сложен. После сумерек на снег лягут '+[3,4,6][k]+' полосы света.'));
    },v=>{
        const domes=[3,4,6].map(n=>part(v,'Купол с просветами',b=>{
            for(let ring=0;ring<3;ring++)for(let j=0;j<12;j++){if(ring===0&&j%(12/n)===0)continue;
                const r=.36-ring*.105,ang=(j+ring*.4)*Math.PI/6;b.ball(Math.sin(ang)*r,.12+ring*.155,-1.15+Math.cos(ang)*r,.21,.19,.20,snow);}
            b.ball(0,.55,-1.15,.24,.19,.23,snow);
        }));
        const beams=[3,4,6].map(n=>part(v,'Узор света на снегу',b=>{for(let j=0;j<n;j++){const ang=j*Math.PI*2/n;const dx=Math.sin(ang),dz=Math.cos(ang);
            b.quad([dx*.27-.045*dz,.021,-1.15+dz*.27+.045*dx],[dx*1.28-.11*dz,.021,-1.15+dz*1.28+.11*dx],[dx*1.28+.11*dz,.021,-1.15+dz*1.28-.11*dx],[dx*.27+.045*dz,.021,-1.15+dz*.27-.045*dx],'#f1d38e');}}));
        return a=>{const idx=[3,4,6].indexOf(a.s.count),on=a.day*1440+a.minutes<(a.s.expires??0);domes.forEach((m,j)=>m.visible=j===idx&&on);
            beams.forEach((m,j)=>m.visible=j===idx&&on&&(a.minutes>=990||a.minutes<360));};
    });

const tug=entry(79,'Буксир в масштабе','В модельном бассейне баржа повторяет предыдущий шаг буксира. Заведите её за мол к красному причалу.',
    [[-184,412,'Взять пульт буксира']],a=>{
        const x=a.s.x??0,z=a.s.z??0;
        const dirs=[['Носом к северу',0,-1],['К восточному борту',1,0],['К южному борту',0,1],['К западному борту',-1,0]];
        const controls=dirs.map(([label,dx,dz])=>option(label,()=>{
            const X=x+dx,Z=z+dz;
            if(X<0||X>3||Z<0||Z>2||(X===1&&Z===1))return a.change({},'Корпус упёрся в мол или борт. Баржа осталась на месте.');
            if((a.s.bx??0)===X&&(a.s.bz??0)===Z)return a.change({},'Корма упёрлась в баржу. Обойдите её носом.');
            const won=x===3&&z===1;
            result(a,won?{x:0,z:0,bx:0,bz:0,wins:(a.s.wins??0)+1}:{x:X,z:Z,bx:x,bz:z},won?'Баржа встала к красному причалу. Модели вернули на старт.':'Буксир в клетке '+(X+1)+'×'+(Z+1)+'. Баржа в '+(x+1)+'×'+(z+1)+'.',won?[392,523]:[]);
        }));
        controls.push(option('Вернуть модели на старт',()=>a.change({x:0,z:0,bx:0,bz:0},'Модели у старого слипа.')));
        a.menu('Гавань 4×3. Буксир '+(x+1)+'×'+(z+1)+', причал 4×2, мол 2×2. Подведите баржу на место.',controls);
    },v=>{
        bench(v,2.5,0,-1.23,.69);
        part(v,'Бассейн с молом',b=>{
            b.box(0,.76,-1.23,2.5,.08,1.35,'#7499a6');for(const side of [-1,1]){b.box(side*1.23,.83,-1.23,.065,.16,1.35,wood);b.box(0,.83,-1.23+side*.66,2.5,.16,.06,wood);}
            b.box(-.27,.83,-1.23,.31,.11,.19,steel);b.box(1.12,.84,-1.23,.14,.13,.32,red);});
        const little=part(v,'Буксир на радиоуправлении',b=>boat(b,0,0,0,.36));
        const barge=part(v,'Модель баржи',b=>{b.box(0,.025,0,.3,.065,.2,wood);b.box(0,.10,0,.24,.09,.13,green);});
        return a=>{little.position.set(-.83+(a.s.x??0)*.55,.8,-1.65+(a.s.z??0)*.42);barge.position.set(-.86+(a.s.bx??0)*.55,.8,-1.57+(a.s.bz??0)*.42);};
    });

const roll=entry(80,'Бесконечный рисунок на рулоне','Утро, вечер и ночная смена рисуют на одном рулоне. Дальше знакомых улиц начинается придуманный Канальск.',
    [[168,678,'Размотать бумажную панораму']],a=>{
        const n=a.s.panel??0, scenes=['Литейный проезд с двумя трубами','Лесная дорога за мостом','Дом на колёсах у канала','Бумажный поезд между облаками','Сад на спине огромной рыбы'];
        const options=[];
        if(n>0)options.push(option('Прокрутить назад',()=>a.change({panel:n-1},scenes[n-1]+'.')));
        if(n<4)options.push(option('Развернуть дальше',()=>a.change({panel:n+1},scenes[n+1]+'.')));
        if(n===4)options.push(option('Оставить следующий рисунок',()=>choices(a,'Чего здесь ещё не хватает?', ['Красного солнца','Синего месяца'],k=>a.change({sky:k+1},'Следующая смена увидит ваш рисунок на краю рулона.'))));
        a.menu('Лист '+(n+1)+' · '+scenes[n]+'.',options);
    },v=>{
        part(v,'Два ролика и бумага',b=>{b.box(0,1.32,-1.39,2,.98,.045,cream);for(const x of [-1,1])b.rod([x,.77,-1.38],[x,1.87,-1.38],.077,wood);});
        const drawings=Array.from({length:5},(_,j)=>part(v,'Рисунок смены',b=>{
            if(j<3){for(let k=0;k<4;k++) b.box(-.68+.36*k,1.18,-1.35,.25,.31+(k%3)*.1,.025,[red,steel,green][j]);}
            if(j===0)for(const x of [-.58,.52])b.box(x,1.48,-1.345,.07,.48,.028,red);
            if(j===1)for(let k=0;k<5;k++)b.tri([-.8+k*.31,1.59,-1.32],[-.94+k*.31,1.25,-1.32],[-.66+k*.31,1.25,-1.32],green);
            if(j===2)for(const x of [-.44,.31])b.ball(x,.96,-1.32,.16,.16,.03,steel);
            if(j===3){for(let k=0;k<4;k++){b.box(-.63+.37*k,1.51,-1.33,.31,.19,.05,blue);b.ball(-.62+.37*k,1.13,-1.33,.38,.12,.03,'#b7c9ce');}}
            if(j===4){b.ball(0,1.22,-1.34,1.16,.42,.03,blue);b.tri([-.51,1.21,-1.32],[-.8,1.43,-1.32],[-.8,1.04,-1.32],blue);for(const x of [-.23,.07,.31])b.tri([x,1.64,-1.32],[x-.14,1.40,-1.32],[x+.14,1.40,-1.32],green);}
        }));
        const skies=[red,blue].map(c=>part(v,'Рисунок игрока',b=>b.ball(.65,1.62,-1.3,.23,.23,.025,c)));
        return a=>{drawings.forEach((m,j)=>m.visible=j===(a.s.panel??0));skies.forEach((m,j)=>m.visible=a.s.panel===4&&a.s.sky===j+1);};
    });
module.exports=[shadow,press,tapestry,automaton,obscura,horns,wrapper,lantern,tug,roll];
