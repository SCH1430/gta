// Run on localhost from the project root. Use the exact same bundled models as the game.
const output = document.querySelector('#results');
try {
    const response = await fetch('../game.js');
    if (!response.ok) throw Error(String(response.status));
    const source = await response.text();
    const boot = 'KonturModules.load("game/main.js");';
    if (!source.trimEnd().endsWith(boot)) throw Error('Сначала пересоберите игру с --root');
    const script = document.createElement('script');
    script.textContent = source.slice(0, source.lastIndexOf(boot));
    document.head.append(script);
    const T = KonturModules.load('engine/three.module.min.js');
    const { createPerson } = KonturModules.load('game/model-people.js');
    const { createVehicle } = KonturModules.load('game/model-cars.js');
    const renderer = new T.WebGLRenderer({ antialias: false });
    let shaderError = '';
    renderer.debug.onShaderError = (gl, program, vertex, fragment) => {
        shaderError = [gl.getProgramInfoLog(program), gl.getShaderInfoLog(vertex), gl.getShaderInfoLog(fragment)].filter(Boolean).join('\n') || 'Ошибка компиляции шейдера';
    };
    renderer.setSize(640, 360);
    document.body.append(renderer.domElement);
    const scene = new T.Scene(), camera = new T.PerspectiveCamera(48, 16 / 9, .10, 400);
    scene.background = new T.Color('#8498a3');
    const sky = new T.HemisphereLight(0xffead3, 0x738993, 1.7);
    scene.add(sky);
    const sun = new T.DirectionalLight(0xffdfac, 2);
    sun.position.set(-12, 15, 10);
    scene.add(sun);
    const site = KonturModules.load('game/region-layout.js').regionBuildings.find(b => b.name === 'ДОМ РЫБАКОВ');
    const cull = KonturModules.load('game/region-architecture.js').addRegionalArchitecture(scene);
    const street = new T.Group();
    street.position.set(site.x, 0, site.z + site.d / 2 + 6);
    scene.add(street);
    const ground = new T.Mesh(new T.PlaneGeometry(800, 800), new T.MeshLambertMaterial({ color: '#beced0' }));
    ground.rotation.x = -Math.PI / 2;
    street.add(ground);
    const people = ['musician','home','teacher','electric','station','security','freight','arena'].map((uniform, i) => {
        const p = createPerson('resident', i, uniform);
        p.root.position.x = (i - 3.5) * 1.06;
        p.root.rotation.y = Math.PI;
        street.add(p.root);
        return p;
    });
    const cars = ['van','hatch','wagon','taxi','utility','suv'].map((kind,i) => {
        const car = createVehicle(kind, undefined, false, 'model-check-' + i);
        car.root.position.set((i - 2.5) * 4.5, 0, -4.7);
        car.root.rotation.y = -2.8;
        street.add(car.root);
        return car;
    });
    const results = [];
    const views = [
        { distance: 12, light: 'день' }, { distance: 36, light: 'день' }, { distance: 115, light: 'день' },
        { distance: 12, light: 'вечер' }, { distance: 36, light: 'ночь' }, { distance: 65, light: 'вечер', quality: 0 }
    ];
    for (const { distance, light, quality = 2 } of views) {
        const daylight = light === 'день' ? 1 : light === 'вечер' ? .42 : .12;
        sky.intensity = .32 + daylight * 1.38;
        sun.intensity = .21 + daylight * 1.79;
        sun.position.set(-12, 3 + daylight * 12, 10);
        scene.background.set(light === 'день' ? '#8498a3' : light === 'вечер' ? '#816d76' : '#303c51');
        camera.position.set(street.position.x + distance * .24, 2.2 + distance * .08, street.position.z + distance);
        camera.lookAt(street.position.x, distance > 50 ? 5 : 1.35, street.position.z - 1);
        camera.updateMatrixWorld();
        for (let i = 0; i < 20; i++) cull(camera, quality, daylight);
        const frame = () => new Promise(resolve => requestAnimationFrame(resolve));
        let start;
        for (let i = 0; i <= 42; i++) {
            const now = await frame();
            if (i === 12) start = now;
            for (const p of people) p.update(1/60, 0, false, { cold: true, snowfall: .6, wind: .5 });
            for (const car of cars) car.update(1/60, 0, 0, daylight < .5, false, 0,
                { cameraDistance: distance, snowfall: .7, wetness: .5, daylight, systems: { wipers: i > 15 } });
            renderer.render(scene, camera);
            if (shaderError || renderer.getContext().isContextLost()) throw Error(shaderError || 'Потерян контекст WebGL');
            if (i === 42) {
                results.push({ light, quality, metres: distance, fps: +(30000 / (now - start)).toFixed(1),
                    triangles: renderer.info.render.triangles, draws: renderer.info.render.calls });
            }
        }
        output.textContent = JSON.stringify(results, null, 2);
    }
    const subject = people[3], face = subject.root.getObjectByName('anatomical-face');
    const eye = face.localToWorld(new T.Vector3(0,.15,-.085));
    const lamp = new T.PointLight(0xffffff, 4.5, 4);
    scene.add(lamp);
    const gl = renderer.getContext(), pixels = new Uint8Array(64*64*4);
    for (const [view, angle, tint] of [['фонарь',.18,0xffd992],['светофор',-.35,0xff4d40],['профиль',1.48,0xfff1d0],['со спины',3.14,0xc6d9f0]]) {
        camera.position.set(eye.x+.85*Math.sin(angle),eye.y+.04,eye.z+.85*Math.cos(angle));
        camera.lookAt(eye);
        camera.updateMatrixWorld();
        lamp.position.copy(camera.position);
        lamp.position.x += .34;
        lamp.color.setHex(tint);
        cull(camera, 2, .22);
        subject.update(1/60,0,false,{ cold:true, conversation:true, closeFace:true });
        renderer.render(scene,camera);
        gl.readPixels(288,148,64,64,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
        const colors = new Set();
        for (let i=0; i<pixels.length; i+=4)
            colors.add((pixels[i]>>2)*4096+(pixels[i+1]>>2)*64+(pixels[i+2]>>2));
        if (shaderError || colors.size < 8) throw Error(shaderError || 'Крупный план пуст в ракурсе '+view);
        results.push({ view, colors:colors.size });
    }
    const house = KonturModules.load('game/house.js').createHouse();
    const { Simulation } = KonturModules.load('game/sim.js'), sample = new Simulation();
    const annexes = KonturModules.load('game/interior-layout.js').annexes;
    for (const room of ['house','river-station','metal-hall','locker']) {
        const start = annexes[room]?.entrance ?? { x:7.1, z:-.10 };
        sample.home.avatar = { ...start, y:annexes[room]?.floor ?? 3.06, yaw:0, speed:0 };
        if (sample.home.zone !== room) throw Error('Неверная точка входа в '+room);
        house.update(.016,0,sample.home,sample.cars);
        if (room === 'house') {
            camera.position.set(7.1,4.78,-.10);
            camera.lookAt(4.6,4.40,4.7);
        } else {
            const { x, z } = annexes[room].entrance;
            camera.position.set(x,1.69,z-.43);
            camera.lookAt(x,1.37,annexes[room].bounds.minZ+.2);
        }
        renderer.render(house.scene,camera);
        if (shaderError || renderer.info.render.triangles < 30) throw Error(shaderError || 'Пустая комната '+room);
        results.push({ room, triangles:renderer.info.render.triangles });
    }
    const carriage = new T.Scene();
    carriage.add(new T.HemisphereLight(0xffebcb,0x9ba9ae,1.7));
    const tram = KonturModules.load('game/tram-interior.js').tramInterior(carriage);
    tram.group.visible = true;
    tram.update(0,'07',12,false);
    camera.position.set(.58,2.01,2.73);
    camera.lookAt(-.32,2.02,4.08);
    renderer.render(carriage,camera);
    if (!carriage.getObjectByName('headwear-rail') || shaderError) throw Error(shaderError || 'Нет водителя в кабине');
    results.push({ room:'tram', triangles:renderer.info.render.triangles });
    const rider = tram.group.getObjectByName('tram-standing-passenger');
    const traveller = tram.group.getObjectByName('tram-seated-passenger');
    const bag = traveller.getObjectByName('carried-duffel');
    const elbow = rider.getObjectByName('right-elbow'), spine = rider.getObjectByName('spine');
    const holding = new T.Vector3(.49,2.17,-.79);
    let gripError = 0;
    for (let i = 0; i <= 20; i++) {
        tram.update(0,'07',13 + i * .05,false,3 - i * .12);
        const hand = elbow.localToWorld(new T.Vector3(0,-.261,-.033));
        gripError = Math.max(gripError,hand.distanceTo(holding));
    }
    const leaning = spine.rotation.x;
    for (let i = 0; i <= 20; i++) tram.update(0,'07',15 + i * .05,false,.6);
    if (gripError > .08 || Math.abs(leaning-spine.rotation.x) < .03 || !bag.visible)
        throw Error('Поза пассажира при торможении: '+JSON.stringify({ gripError, leaning, rest:spine.rotation.x, bag:bag.visible }));
    traveller.updateWorldMatrix(true,true);
    const coat=traveller.getObjectByName('winter-outerwear'), verts=coat.geometry.attributes.position, vertex=new T.Vector3();
    let nearest=Infinity;
    for(let i=0;i<verts.count;i++) {
        vertex.fromBufferAttribute(verts,i).applyMatrix4(coat.matrixWorld);
        if(vertex.y>1.43&&vertex.y<1.64&&Math.abs(vertex.x-.784)<.18) nearest=Math.min(nearest,vertex.z);
    }
    const backGap=nearest-(1.16-.253+.039);
    const sit=traveller.getObjectByName('pelvis').getWorldPosition(vertex).y-1.26;
    if(Math.abs(backGap)>.082||sit<-.015||sit>.075) throw Error('Посадка на трамвайном кресле '+JSON.stringify({backGap,sit}));
    results.push({seatBackCm:+(backGap*100).toFixed(1),seatCushionCm:+(sit*100).toFixed(1)});
    camera.position.set(-.34,2.24,2.61);
    camera.lookAt(.54,1.79,-.64);
    renderer.render(carriage,camera);
    if (shaderError) throw Error(shaderError);
    results.push({ room:'tram-aisle', gripErrorCm:+(gripError*100).toFixed(1), triangles:renderer.info.render.triangles });
    const cottage=KonturModules.load('game/region-layout.js').regionBuildings.find(b=>b.kind==='cottage');
    const cottageCell=scene.getObjectByName('Застройка · '+Math.floor(cottage.x/72)+'/'+Math.floor(cottage.z/72));
    for (const range of [12,460,12]) {
        camera.position.set(cottage.x,cottage.h+2,cottage.z+range);
        camera.lookAt(cottage.x,1.6,cottage.z);
        camera.updateMatrixWorld();
        for(let i=0;i<24;i++) cull(camera,0,.72);
        const frames=cottageCell.getObjectByName('cottage-window-frames');
        if (range===12 && (!frames?.isInstancedMesh || !frames.visible || frames.count<8))
            throw Error('Оконные рамы не появились при подходе к дому');
        if (range>400 && frames) throw Error('Дальний квартал удерживает ближние рамы');
        renderer.render(scene,camera);
        if(shaderError) throw Error(shaderError);
        results.push({ cottageRange:range,frames:frames?.count ?? 0 });
    }
    const portraitStage = new T.Scene(), actor=createPerson('hero'), coatLight=new T.DirectionalLight();
    const fill=new T.HemisphereLight(0xc7d8ed,0x80796f,.86);
    portraitStage.add(actor.root,coatLight,fill);
    const background=new Uint8Array(640*360*4), drawn=new Uint8Array(background.length);
    for(const [place,bg,color,intensity,range,snowing] of [
        ['светлый снег','#c1cbcd',0xe3ecfb,1.3,3.4,1],
        ['тёмная стена','#263439',0xdde5df,.70,3.4,0],
        ['рынок вечером','#453d35',0xffc17c,1.4,3.1,0],
        ['боковое освещение','#52606a',0xffe2bd,2.0,2.9,0],
        ['дальний силуэт','#afbabf',0xd7deea,1.1,64,1]]) {
        portraitStage.background=new T.Color(bg);
        coatLight.color.setHex(color);coatLight.intensity=intensity;
        coatLight.position.set(-3,4,place==='боковое освещение'?0:-2);
        camera.position.set(.34,1.62,-range);
        camera.lookAt(0,.99,0);
        camera.updateMatrixWorld();
        actor.update(.10,0,false,{cold:true,snowfall:snowing,ground:()=>0});
        actor.root.visible=false;
        renderer.render(portraitStage,camera);
        gl.readPixels(0,0,640,360,gl.RGBA,gl.UNSIGNED_BYTE,background);
        actor.root.visible=true;
        renderer.render(portraitStage,camera);
        gl.readPixels(0,0,640,360,gl.RGBA,gl.UNSIGNED_BYTE,drawn);
        let changed=0,minY=360,maxY=0;
        for(let i=0;i<drawn.length;i+=4) {
            const contrast=Math.max(Math.abs(drawn[i]-background[i]),Math.abs(drawn[i+1]-background[i+1]),Math.abs(drawn[i+2]-background[i+2]));
            if(contrast<14) continue;
            changed++;
            const y=Math.floor(i/2560);
            minY=Math.min(minY,y); maxY=Math.max(maxY,y);
        }
        if (shaderError || changed<(range>50?12:800) || maxY-minY<(range>50?6:100))
            throw Error(shaderError || 'Пропал контур героя: '+place);
        results.push({place, silhouettePixels:changed,heightPx:maxY-minY+1});
    }
    const width=320,height=180;
    renderer.setSize(width,height);
    function capture(stage) {
        renderer.render(stage,camera);
        const data=new Uint8Array(width*height*4);
        gl.readPixels(0,0,width,height,gl.RGBA,gl.UNSIGNED_BYTE,data);
        return data;
    }
    function difference(a,b,threshold=15) {
        const mask=new Uint8Array(width*height);
        for(let i=0;i<mask.length;i++)
            mask[i]=Math.max(...[0,1,2].map(k=>Math.abs(a[i*4+k]-b[i*4+k])))>=threshold?1:0;
        return mask;
    }
    const count=mask=>mask.reduce((sum,bit)=>sum+bit,0);
    function overlap(a,b) {
        let same=0,total=0;
        for(let i=0;i<a.length;i++) {same+=a[i]&b[i];total+=a[i]|b[i];}
        return total?same/total:0;
    }
    function view(x,y,z,tx,ty,tz) {
        camera.position.set(x,y,z);
        camera.lookAt(tx,ty,tz);
        camera.updateMatrixWorld();
    }
    const studio=new T.Scene(), ambient=new T.HemisphereLight(0xe1ebfa,0x99897b,.9);
    studio.background=new T.Color('#536576');
    studio.add(ambient);
    const inna=createPerson('vendor'), dispatcher=createPerson('dispatcher');
    studio.add(inna.root,dispatcher.root);
    view(.72,1.38,-3.65,0,.91,0);
    inna.root.visible=dispatcher.root.visible=false;
    const empty=capture(studio);
    const masks=[];
    for(const weather of ['ясно','снег','сумерки']) {
        ambient.intensity=weather==='сумерки'?.46:1.19;
        inna.root.visible=true;
        for(let i=0;i<32;i++) inna.update(.1,0,false,{cold:true,wind:weather==='снег'?1:0,snowfall:weather==='снег'?1:0,ground:()=>0});
        masks.push(difference(capture(studio),empty));
    }
    inna.root.visible=false; dispatcher.root.visible=true;
    dispatcher.update(.1,0,false,{ground:()=>0});
    const other=difference(capture(studio),empty), same=Math.min(overlap(masks[0],masks[1]),overlap(masks[0],masks[2]));
    const different=overlap(masks[0],other);
    if(count(masks[0])<900||same<.79||same-different<.057) throw Error('Силуэт Инны '+JSON.stringify({same,different}));
    results.push({innaWeatherOverlap:+same.toFixed(3),dispatcherOverlap:+different.toFixed(3)});
    dispatcher.root.visible=false; inna.root.visible=true;
    const snowShader={uniforms:{},vertexShader:'',fragmentShader:''};
    inna.root.getObjectByName('winter-outerwear').material.onBeforeCompile(snowShader);
    snowShader.uniforms.coatSnow.value=0;const dry=capture(studio);
    snowShader.uniforms.coatSnow.value=.92;const powder=count(difference(capture(studio),dry,4));
    if(powder<20) throw Error('Снег исчез на низком разрешении: '+powder);
    const gpuInfo=gl.getExtension('WEBGL_debug_renderer_info');
    const snowScene=new T.Scene();snowScene.background=new T.Color('#344650');
    const lowBudget=KonturModules.load('game/winter-light.js').winterBudget(0);
    const snowfall=KonturModules.load('game/airborne-snow.js').createSnowfall(snowScene,lowBudget.flakes);
    view(46,3,74,46,3,84);
    const forecast={snow:0,gustX:.27,gustZ:.10,wetSnow:.30};
    snowfall(0,0,camera,forecast,lowBudget,.46,[],[]);
    const clear=capture(snowScene);
    forecast.snow=1;
    let flakes=0;
    for(let i=0;i<9;i++) {
        snowfall(.11,i*.11,camera,forecast,lowBudget,.46,[],[]);
        flakes=Math.max(flakes,count(difference(capture(snowScene),clear,5)));
    }
    if(flakes<6) throw Error('Снегопад исчез на минимальном качестве: '+flakes);
    results.push({lowResSnowPixels:powder,airborneSnowPixels:flakes,flakeBudget:lowBudget.flakes,
        adapter:gpuInfo?gl.getParameter(gpuInfo.UNMASKED_RENDERER_WEBGL):'WebGL2'});
    inna.root.visible=false;
    const car=createVehicle('sedan','#77958f',false,'visual-diagnostics');
    studio.add(car.root);
    studio.background.set('#141f29');ambient.intensity=.48;
    const frame={daylight:.1,cameraDistance:4,npcDriver:true};
    view(-.14,1.58,-4.4,-.10,1.12,0);
    car.update(.08,0,0,false,false,0,frame);
    const driver=car.root.getObjectByName('driver-head'), withDriver=capture(studio);
    driver.visible=false;
    const facePixels=count(difference(withDriver,capture(studio),5));
    driver.visible=true;
    car.update(.08,0,0,true,false,0,frame);
    const headlampPixels=count(difference(withDriver,capture(studio),35));
    if(facePixels<5||headlampPixels<15) throw Error('Водитель или фары теряются '+JSON.stringify({facePixels,headlampPixels}));
    results.push({driverPixels:facePixels,nightHeadlampPixels:headlampPixels});
    studio.background.set('#9bafb8');ambient.intensity=1.65;
    view(15,7,-26,0,.88,0);
    const lod=car.root.children.find(c=>c.isLOD);
    car.root.visible=false;const streetColor=capture(studio);car.root.visible=true;
    lod.autoUpdate=false;
    lod.levels[0].object.visible=true;lod.levels[1].object.visible=false;
    const detailed=difference(capture(studio),streetColor);
    lod.levels[0].object.visible=false;lod.levels[1].object.visible=true;
    const reduced=difference(capture(studio),streetColor),silhouette=overlap(detailed,reduced);
    if(silhouette<.75) throw Error('Скачок контура машины '+silhouette);
    let last=-1,changes=0;
    for(const distance of [26,31.8,32.3,31.7,32.3,31.8,32.2]) {
        view(0,.85,distance,0,.85,0);lod.update(camera);
        const level=Number(lod.levels[1].object.visible);
        if(last>=0&&level!==last)changes++;
        last=level;
    }
    if(changes!==1) throw Error('Нарушен переход между уровнями детализации: '+changes);
    results.push({vehicleOutlineOverlap:+silhouette.toFixed(3),switches:changes});
    view(cottage.x+3,cottage.h+1,cottage.z+17,cottage.x,cottage.h*.69,cottage.z);
    for(let i=0;i<24;i++) cull(camera,0,.82);
    const cellDetail=cottageCell.children.find(child=>child.userData.dynamicScenery);
    cottageCell.visible=false;const withoutHouse=capture(scene);cottageCell.visible=true;
    cellDetail.visible=true;const houseDetail=difference(capture(scene),withoutHouse);
    cellDetail.visible=false;const houseBase=difference(capture(scene),withoutHouse);
    const roofOutline=overlap(houseDetail,houseBase);
    if(count(houseBase)<200||roofOutline<.88) throw Error('При переключении пропал силуэт дома: '+roofOutline);
    results.push({houseOutlineOverlap:+roofOutline.toFixed(3)});
    const places=KonturModules.load('game/region-layout.js').regionSites;
    for(const [id,ox,oz,y] of [['water',0,-1,26],['radio',-7,-2.8,34]]) {
        const lot=places.find(p=>p.id===id),tx=lot.x+ox,tz=lot.z+oz;
        const cell=scene.getObjectByName('Застройка · '+Math.floor(lot.x/72)+'/'+Math.floor(lot.z/72));
        let seen=0;
        for(const [dx,dz] of [[0,175],[165,0],[0,-177],[-168,0]]) {
            view(tx+dx,2.3,tz+dz,tx,y,tz);
            cull(camera,0,.66);
            scene.updateMatrixWorld(true);
            const ray=new T.Raycaster(camera.position,camera.getWorldDirection(new T.Vector3()),0,225);
            const bodies=scene.children.filter(node=>node.visible&&node.userData.regionalCell).flatMap(node=>node.children.filter(child=>child.isMesh&&child.visible));
            const hit=ray.intersectObjects(bodies,false)[0];
            if(cell.visible&&hit&&Math.hypot(hit.point.x-tx,hit.point.z-tz)<13) seen++;
        }
        if(!seen) throw Error('Ориентир закрыт со всех дальних подходов: '+id);
        results.push({landmark:id,visibleApproaches:seen});
    }
    if(shaderError||gl.isContextLost()) throw Error(shaderError||'Потерян контекст WebGL');
    output.textContent = JSON.stringify(results, null, 2);
    document.body.dataset.state = 'complete';
} catch (error) {
    output.textContent = String(error.stack ?? error);
    document.body.dataset.state = 'error';
}
