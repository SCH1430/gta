// Render the same poses, lenses and lighting for visual comparisons between builds.
import {createRequire} from 'node:module';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
const {chromium}=createRequire(import.meta.url)('playwright');
const out=process.argv[2]||'dist/model-review';
await mkdir(out,{recursive:true});
const browser=await chromium.launch({channel:process.env.K77_BROWSER||undefined,args:['--enable-unsafe-swiftshader']});
try {
    const page=await browser.newPage({viewport:{width:1200,height:740}});
    const errors=[];
    page.on('pageerror',error=>errors.push(error.message));
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,340));});
    const scripts=await Promise.all(['runtime.js','engine.js','game.js'].map(f=>readFile('dist/'+f,'utf8')));
    await page.addScriptTag({content:scripts.join('\n').replace('KonturModules.load("game/main.js");','')});
    const sheets=await page.evaluate(()=>{
        const load=id=>KonturModules.load(id);
        const T=load('engine/three.module.min.js');
        const {createPerson}=load('game/model-people.js'),{createVehicle}=load('game/model-cars.js');
        const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
        const canvas=document.createElement('canvas');
        canvas.width=1200;canvas.height=720;
        const ctx=canvas.getContext('2d');
        const scene=new T.Scene(),camera=new T.PerspectiveCamera(26,1,.015,60);
        scene.background=new T.Color(0x738292);
        scene.add(new T.HemisphereLight(0xe6f3ff,0xb19385,1.64));
        for(const [x,y,z,color,power] of [[3,4,-4,0xffecd6,2.25],[-4,2,4,0xb9e3ff,1.97]]){
            const light=new T.DirectionalLight(color,power);light.position.set(x,y,z);scene.add(light);
        }
        const ground=new T.Mesh(new T.PlaneGeometry(50,50),new T.MeshLambertMaterial({color:0x626971}));
        ground.rotation.x=-Math.PI/2;
        scene.add(ground);
        function shot(root,col,row,cols,h,y,az,tilt=.04) {
            const width=canvas.width/cols,height=360,range=h/(2*Math.tan(camera.fov*Math.PI/360));
            scene.add(root);
            renderer.setSize(width*1.5,height*1.5);
            camera.aspect=width/height;
            camera.updateProjectionMatrix();
            camera.position.set(range*Math.sin(az),y+tilt*range,-range*Math.cos(az));
            camera.lookAt(0,y,0);
            renderer.render(scene,camera);
            ctx.drawImage(renderer.domElement,col*width,row*height,width,height);
            root.removeFromParent();
        }
        for(const [i,role] of ['hero','hero','mechanic','vendor','dispatcher','courier','resident','resident'].entries()){
            const person=createPerson(role,i===6?7:i===7?11:0);
            person.update(.016,0,false,{ground:()=>0,closeFace:true,wetness:.14});
            const h=new T.Vector3();
            person.root.updateMatrixWorld();
            person.root.getObjectByName('anatomical-face').getWorldPosition(h);
            shot(person.root,i%4,i>>2,4,i===7?2.1:i<2?.57:.72,i===7?.92:h.y+.038,[.36,3.38,.05,-.46,.77,-.28,.4,-.2][i],.015);
        }
        const people=canvas.toDataURL('image/jpeg',.94);
        for(const [i,[variant,uniform,carry]] of [
            [15,'barista','cup'],[16,'baker'],[22,'security','breakfast'],[29,'road'],
            [19,undefined,'shopping'],[27,'arena','duffel'],[0,undefined,'thermos'],[0,undefined,'breakfast']
        ].entries()){
            const person=createPerson(i>=6?'hero':'resident',variant,uniform);
            for(let frame=0;frame<13;frame++)person.update(1/30,i>=4?1.4:0,false,{
                ground:()=>0,closeFace:true,carry,conversation:i<4,pointing:i===3
            });
            shot(person.root,i%4,i>>2,4,i<4?1.43:2.13,i<4?1.22:.91,i%2?-.45:.44,.035);
        }
        const shift=canvas.toDataURL('image/jpeg',.94);
        for(const [i,kind] of ['hatch','sedan','taxi','coupe','suv','van'].entries()){
            const car=createVehicle(kind,['#a54d33','#2f7675','#efb040','#7f9cba','#788a61','#cec5aa'][i],false,'fleet-review');
            car.update(.016,0,0,false,false,0,{cameraPosition:camera.position,cameraDistance:4,daylight:.6,wetness:.18});
            shot(car.root,i%3,Math.floor(i/3),3,[4.25,4.7,4.4,4.6,4.6,5.4][i],.69,i===1||i===4?2.44:-.72,.30);
            car.dispose();
        }
        const vehicles=canvas.toDataURL('image/jpeg',.94);
        for (const [i,kind] of ['pickup','wagon','patrol','towtruck','utility','van'].entries()) {
            const car=createVehicle(kind,['#91453a','#bcbeb7','#e6e1d7','#d29333','#e08a38','#f6b446'][i],false,i===5?'fleet-shuttle':'fleet-review');
            car.update(.016,0,0,false,false,0,{cameraPosition:camera.position,cameraDistance:4,daylight:.6,wetness:.18});
            shot(car.root,i%3,Math.floor(i/3),3,[4.95,5,4.6,6.4,6.2,5.45][i],.81,i===1||i===3?2.44:-.72,.31);
            car.dispose();
        }
        const service=canvas.toDataURL('image/jpeg',.94);
        const depot=new T.Group(), {Batches}=load('game/world-batch.js');
        load('game/world-tram.js').addTram(depot,new Batches(depot));
        const tram=depot.children.find(o=>o.userData.dynamicScenery && o.isGroup && o.children.some(c=>c.isGroup));
        shot(tram,0,0,2,7.95,2.39,-.76,.21);
        load('game/cargo-rail-view.js').createCargoRailView(depot);
        const {cargoWagons}=load('game/cargo-rail.js');
        for (const [i,style] of ['engine','box','tank'].entries()) {
            const wagon=depot.getObjectByName('Грузовой вагон '+cargoWagons.find(m=>m.style===style).id);
            wagon.visible=true;
            shot(wagon,(i+1)%2,Math.floor((i+1)/2),2,7.90,1.81,2.28,.26);
        }
        const rail=canvas.toDataURL('image/jpeg',.94);
        const bike=createVehicle('motorcycle');
        for (const [i,az] of [-1.28,2.22,-.46,-1.54].entries()) {
            bike.update(.1,i>=2?6:0,i===2?.47:0,true,false,0,{occupied:i>=2,cameraDistance:3});
            shot(bike.root,i%2,i>>1,2,i<2?1.82:2.05,i<2?.612:.827,az,i===3?.05:.19);
        }
        const motorcycle=canvas.toDataURL('image/jpeg',.95);
        bike.dispose();
        return {people,shift,vehicles,service,rail,motorcycle};
    });
    assert.deepEqual(errors,[]);
    for(const [name,url] of Object.entries(sheets))await writeFile(path.join(out,name+'.jpg'),Buffer.from(url.split(',')[1],'base64'));
} finally {await browser.close();}
