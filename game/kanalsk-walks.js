'use strict';

const T = require('../engine/three.module.min.js');
const { Batch } = require('./model-geometry.js');
const { createPerson } = require('./model-people.js');
const { groundHeight } = require('./world-layout.js');
const { houseFloor } = require('./house-layout.js');
const { entrances } = require('./exploration-layout.js');

const chapters = [
    ['За заводскими воротами', require('./kanalsk-production.js')],
    ['Город в мороз', require('./kanalsk-utilities.js')],
    ['Грузы и дороги', require('./kanalsk-transit.js')],
    ['Жилые дома', require('./kanalsk-homes.js')],
    ['Районные учреждения', require('./kanalsk-institutions.js')],
    ['Зимние наблюдения', require('./kanalsk-nature.js')],
    ['Игры и соревнования', require('./kanalsk-games.js')],
    ['Городское искусство', require('./kanalsk-arts.js')],
    ['Местные загадки', require('./kanalsk-mysteries.js')],
    ['События и встречи', require('./kanalsk-returns.js')]
];
const stories = chapters.flatMap(([, list]) => list);
function streetDoor(zone) {
    if(!zone || zone==='street') return null;
    if(['basement','stairs','roof','lift'].includes(zone)) return entrances.house;
    if(zone.startsWith('school')) return entrances.school1;
    return entrances[zone];
}
const points = stories.flatMap(story => story.points.map(([x,z,label,zone='street'], i) =>
    ({story,i,x,z,label,zone,id:story.id+'-'+i, y:zone === 'street' ? groundHeight(x,z) : houseFloor(x,z)})));
const guides = stories.map(story => {
    const [x,z,,zone] = story.points[0];
    const door = streetDoor(zone);
    return [story.title,door?.x ?? x,door?.z ?? z,story.note];
});
const grid = new Map(), cell = 64;
const tile = (zone,x,z) => zone+'|'+x+'|'+z;
for (const p of points) {
    const key = tile(p.zone,Math.floor(p.x/cell),Math.floor(p.z/cell));
    if (!grid.has(key)) grid.set(key,[]);
    grid.get(key).push(p);
}
const stable = value => (typeof value === 'string' && value.length <= 512) || typeof value === 'boolean' || Number.isFinite(value);
const isPhoto=value=>typeof value==='string' && value.length<=90000 && /^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(value);
function clean(raw) {
    return Object.fromEntries(Object.entries(raw && typeof raw === 'object' ? raw : {}).filter(
        ([k,v]) => /^[a-zA-Z][a-zA-Z0-9_]{0,45}$/.test(k) && !['constructor','prototype'].includes(k) && (stable(v) || (k==='photo' && isPhoto(v)))));
}

function makeView(parent, p) {
    const root = new T.Group(), resources = [];
    root.name = p.story.title+' · '+p.label;
    root.position.set(p.x,p.y,p.z);
    parent.add(root);
    const view = {
        root,T,
        resource(item) { resources.push(item); return item; },
        group(name='') {
            const child = new T.Group();
            child.name=name; root.add(child); return child;
        },
        mesh(draw,name='') {
            const batch=new Batch();
            draw(batch);
            const m=batch.mesh();
            m.name=name; root.add(m); resources.push(m.geometry); return m;
        },
        person(variant,x,z,yaw=0,role='resident',uniform) {
            const actor=createPerson(role,variant,uniform);
            actor.root.position.set(x,0,z); actor.root.rotation.y=yaw;
            root.add(actor.root); return actor;
        },
        sign(text,x,y,z,w=1,h=.35,yaw=0) {
            const canvas = typeof document === 'undefined' ? null : document.createElement('canvas');
            let map;
            if (canvas) {
                canvas.width=320; canvas.height=Math.max(48,Math.min(240,Math.round(320*h/w)));
                const g=canvas.getContext('2d');
                g.fillStyle='#e4dfcb'; g.fillRect(0,0,canvas.width,canvas.height);
                g.strokeStyle='#526255'; g.lineWidth=4; g.strokeRect(4,4,canvas.width-8,canvas.height-8);
                g.fillStyle='#333a34'; g.textAlign='center'; g.textBaseline='middle';
                const lines=String(text).split('\n');
                const lineHeight=(canvas.height-12)/lines.length;
                g.font='bold '+Math.max(12,lineHeight*.63)+'px sans-serif';
                lines.forEach((line,n)=>g.fillText(line,160,6+(n+.5)*lineHeight,298));
                map=new T.CanvasTexture(canvas); map.colorSpace=T.SRGBColorSpace; resources.push(map);
            }
            const material = new T.MeshLambertMaterial({color:map?'#ffffff':'#dbd3b9',map:map??null,side:T.DoubleSide});
            const m=new T.Mesh(new T.PlaneGeometry(w,h),material);
            m.name=text; m.position.set(x,y,z); m.rotation.y=yaw; root.add(m);
            resources.push(m.geometry,material);
            return m;
        }
    };
    const draw=p.story.build(view,p.i);
    return { root, draw, dispose() { root.removeFromParent(); resources.forEach(r=>r.dispose()); } };
}

function createWalks(scene) {
    const states=new Map(), visited=new Set(), live=new Map();
    let tileKey, local=[], frame=0;
    function surroundings(c) {
        const x=Math.floor(c.player.x/cell), z=Math.floor(c.player.z/cell), key=tile(c.zone,x,z);
        if (key!==tileKey) {
            local=[]; tileKey=key;
            for(let dx=-1;dx<=1;dx++) for(let dz=-1;dz<=1;dz++)
                local.push(...(grid.get(tile(c.zone,x+dx,z+dz)) ?? []));
        }
        return local;
    }
    const distance=(c,p)=>(c.player.x-p.x)**2+(c.player.z-p.z)**2;
    const onFoot=c=>!c.car && !c.sim.tramRider?.onboard && !c.sim.transition && !c.sim.home?.door;
    const within=(c,p)=>c.zone===p.zone && distance(c,p)<=(p.story.radius??3.5)**2 &&
        (p.zone==='street' || Math.abs((c.player.y??p.y)-p.y)<1.65);
    function frameData(c,p) {
        return {i:p.i,s:states.get(p.story.id)??{},c,day:Math.floor(c.calendarMinutes/1440),
            minutes:c.minutes,elapsed:c.sim.elapsed,
            sound:(hz,seconds=.25,delay=0)=>c.audio?.tone?.(hz,hz,seconds,.055,'sine',delay)};
    }
    function interact(c,p) {
        const a=frameData(c,p);
        if (!states.has(p.story.id)) states.set(p.story.id,a.s);
        visited.add(p.story.id);
        a.menu=(body,options=[])=>c.choose(p.story.title,[...options.map(([label,run])=>({label,run})),{label:'Закрыть',run(){}}],body);
        a.photo=(src,caption)=>{ if(isPhoto(src)) c.choose(p.story.title,[{label:'Закрыть',run(){}}],caption,{src,caption}); };
        a.change=(patch,msg)=>{
            Object.assign(a.s,clean(patch));
            if (msg) { c.record(msg); c.notify(msg); }
            c.persist();
        };
        a.pin=index=>{
            const target=p.story.points[index];
            if(!target) return;
            const [x,z,label,zone]=target, door=streetDoor(zone);
            c.addMapPin(door?.x??x,door?.z??z,door?door.label+' · '+label:label);
        };
        a.wait=(minute,extraDays=0)=>{
            const ok=c.waitUntil(minute,extraDays);
            if(!ok) c.notify('Чтобы подождать, остановитесь в безопасном месте.');
            else c.persist();
            return ok;
        };
        p.story.interact(a);
    }
    return {
        visited:id=>visited.has(id),
        actions(c) {
            if(!onFoot(c)) return [];
            return surroundings(c).filter(p=>within(c,p)).sort((a,b)=>distance(c,a)-distance(c,b))
                .map(p=>({id:p.id,label:p.label}));
        },
        act(id,c) {
            const p=surroundings(c).find(p=>p.id===id);
            if(p && onFoot(c) && within(c,p)) interact(c,p);
        },
        update(c) {
            if(!scene) return;
            frame++;
            const near=surroundings(c).filter(p=>distance(c,p)<(p.story.viewDistance??42)**2);
            const visible=new Set(near);
            for(const [p,v] of live) {
                if(!visible.has(p)) v.root.visible=false;
                if(!visible.has(p) && frame-v.last>90 && live.size>28) { v.dispose(); live.delete(p); }
            }
            const missing=[];
            for(const p of near) {
                const v=live.get(p);
                if(v) { v.last=frame; v.root.visible=true; v.draw?.(frameData(c,p)); }
                else missing.push(p);
            }
            if(!missing.length) return;
            missing.sort((a,b)=>distance(c,a)-distance(c,b));
            const p=missing[0], parent=p.zone==='street'?scene:c.indoorScene;
            if(parent) {
                const v=makeView(parent,p); live.set(p,v); v.last=frame; v.draw?.(frameData(c,p));
            }
        },
        restore(data) {
            visited.clear(); states.clear();
            for(const v of live.values()) v.dispose();
            live.clear(); tileKey=undefined;
            for(const story of stories) {
                if(Array.isArray(data?.visited)&&data.visited.includes(story.id)) visited.add(story.id);
                const saved=clean(data?.states?.[story.id]);
                if(Object.keys(saved).length) states.set(story.id,saved);
            }
        },
        save() {
            return {visited:[...visited],states:Object.fromEntries([...states].filter(([,s])=>Object.keys(s).length).map(([id,s])=>[id,{...s}]))};
        }
    };
}
module.exports={chapters,stories,points,guides,createWalks,makeView};
