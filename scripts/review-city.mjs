// Deterministic views through the real world renderer without the interface.
import {createRequire} from 'node:module';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import path from 'node:path';
import assert from 'node:assert/strict';
const {chromium}=createRequire(import.meta.url)('playwright');
const out=process.argv[2]||'dist/street-review';
await mkdir(out,{recursive:true});
const browser=await chromium.launch({channel:process.env.K77_BROWSER||undefined,args:['--enable-unsafe-swiftshader']});
const server=spawn(process.execPath,['scripts/serve.mjs','0','/k77/'],{stdio:['ignore','pipe','inherit']});
try {
    const [line]=await once(server.stdout,'data'),url=line.toString().trim();
    const page=await browser.newPage({viewport:{width:1200,height:720}});
    const errors=[];
    page.on('pageerror',error=>errors.push(error.message));
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,680));});
    const bundle=(await readFile('dist/game.js','utf8')).replace('KonturModules.load("game/main.js");','');
    await page.route(url,r=>r.fulfill({body:'<!doctype html><link rel="icon" href="data:,"><script src="runtime.js"></script><script src="engine.js"></script><meta charset="utf-8">',contentType:'text/html'}));
    await page.goto(url);
    await page.addScriptTag({content:bundle});
    assert.deepEqual(errors,[]);
    const sheets=await page.evaluate(async()=>{
        const load=id=>KonturModules.load(id),T=load('engine/three.module.min.js');
        const {createPerson}=load('game/model-people.js'),layout=load('game/world-layout.js');
        const scene=new T.Scene(),camera=new T.PerspectiveCamera(57,1200/720,.06,365);
        const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
        renderer.setSize(1200,720);
        const atmosphere=load('game/atmosphere.js');
        atmosphere.configureShadows?.(renderer);
        const sky=atmosphere.createAtmosphere(scene);
        const world=load('game/world.js').createWorld(scene);
        const actors=[createPerson('hero'),createPerson('vendor'),createPerson('resident',7),createPerson('courier')];
        for(const p of actors)scene.add(p.root);
        await new Promise(resolve=>{if(scene.environment)return resolve();T.DefaultLoadingManager.onLoad=resolve;setTimeout(resolve,4400)});
        const result={};
        function street(name,x,z,angle,clock=1065,season='winter',distance=3.9,height=2.25,crowd=false,view) {
            const c=load('game/weather.js').weatherAt(80,clock,0,season),co=Math.cos(angle),si=Math.sin(angle);
            const focus={x,z,y:0,yaw:angle,speed:0},people=[];
            for(const [i,p] of actors.entries()){
                const [dx,dz]=[[0,0],[1.35,1.8],[2.36,2.08],[-1.8,4.5]][i];
                p.root.visible=!view&&(!i||crowd);
                if(!p.root.visible)continue;
                const px=x+dx*co-dz*si,pz=z-dx*si-dz*co;
                p.root.position.set(px,layout.groundHeight(px,pz),pz);
                p.root.rotation.y=angle+[0,3.7,1.68,2.9][i];
                p.update(.016,0,false,{ground:layout.groundHeight,closeFace:true,cold:season==='winter',coat:0});
                if(i)people.push({x:px,z:pz,yaw:p.root.rotation.y});
            }
            camera.position.set(x+distance*si+.53*co,height,z+distance*co-.53*si);
            camera.lookAt(x-3*si+.53*co,1.01,z-3*co-.53*si);
            if(view){
                camera.position.set(x,height,z);
                camera.lookAt(...view);
            }
            camera.updateMatrixWorld();
            world.update(80,-1,focus,undefined,'normal',c.daylight,clock,c.wet,c,2,0);
            sky(.016,focus,false,[],people,80,camera,undefined,2,()=>false,{weather:c,clock});
            world.cull(camera,2);
            renderer.render(scene,camera);
            result[name]=renderer.domElement.toDataURL('image/jpeg',.95);
        }
        street('school',-234,19.8,Math.PI,1065,'winter',3.7,2.3,true);
        street('avenue',-268,30,1.33,825,'winter');
        street('north',-177,-360,-1.27,795,'summer');
        street('quarry',-444,-160,.24,930);
        street('center',-32,28,1.46,820,'winter',3.3,2.04,true);
        street('river',46,216,-.35,1040,'autumn');
        street('radio',198.62,-370.71,0,810,'spring',0,5,false,[193.61,7,-392.13]);
        street('mill',-700.88,757.91,0,1065,'winter',0,6,false,[-707.03,8.3,731.67]);
        street('cargo',-940.73,-496.52,0,1000,'autumn',0,5,false,[-919.31,7,-501.54]);
        const {CityCareer}=load('game/city-career.js');
        const {createPickup}=load('game/career-view.js');
        const job=new CityCareer(), stops=createPickup(scene);
        const player={x:-239.32,z:38.61}, sim={hero:player,elapsed:9};
        job.start('warm',sim);
        job.active.step=1;
        stops.update(.05,sim,job,true);
        const hero=createPerson('hero');
        scene.add(hero.root);
        hero.root.position.set(player.x,0,player.z);
        hero.root.rotation.y=-2.04;
        hero.update(.05,0,false,{carry:'thermos',ground:layout.groundHeight});
        street('bakery',-238.79,35.35,0,1030,'winter',0,1.56,false,[-238.3,1.77,39.83]);
        return result;
    });
    assert.deepEqual(errors,[]);
    for(const [name,url] of Object.entries(sheets))await writeFile(path.join(out,name+'.jpg'),Buffer.from(url.split(',')[1],'base64'));
} finally {await browser.close();server.kill();}
