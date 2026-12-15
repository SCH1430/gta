const { test } = require('node:test');
const assert = require('node:assert/strict');
const { createPerson, cabinAppearance } = require('../game/model-people.js');
const { groundHeight, surfaceAt } = require('../game/world-layout.js');
const { seatedJacketGeometry } = require('../game/human-cloth.js');
const { civilians, streetWardrobe } = require('../game/human-kits.js');

test('UV wrap seams on the coat receive matching normals under a horizontal light',()=>{
    const T=require('../engine/three.module.min.js'), light=new T.Vector3(1,.06,.20).normalize();
    for(const role of ['hero','vendor','mechanic','resident']) {
        const g=cabinAppearance(role).torso.geometry,{position,normal,uv}=g.attributes;
        let pairs=0;
        for(let i=1;i<position.count;i++) {
            if(Math.abs(uv.getX(i)-1)>1e-6) continue;
            let start=i-1;
            while(start>=0 && uv.getX(start)>1e-6) start--;
            if(start<0) continue;
            const a=new T.Vector3().fromBufferAttribute(position,start),b=new T.Vector3().fromBufferAttribute(position,i);
            if(a.distanceTo(b)>.00001) continue;
            const n=a.fromBufferAttribute(normal,start).dot(light), m=b.fromBufferAttribute(normal,i).dot(light);
            assert.ok(Math.abs(n-m)<.001,role+' seam');
            pairs++;
        }
        assert.ok(pairs>=5,role+' inspected '+pairs+' seams');
    }
});

test('turning beside the wall keeps both boots outside the solid and leaves a foot planted',()=>{
    const {Box3}=require('../engine/three.module.min.js');
    const wall=require('../game/world-layout.js').apartments.find(a=>a.id===19);
    const plane=wall.x+wall.w/2;
    const p=createPerson('hero');
    p.root.position.set(plane+.39,0,wall.z);
    for (let i=0;i<94;i++) {
        p.root.rotation.y=Math.PI*2*i/93;
        p.update(1/30,0,false,{ground:()=>0});
        p.root.updateMatrixWorld(true);
        assert.ok(p.getFootContacts().some(f=>f.planted));
        for(const side of ['left','right']) {
            const boot=p.root.getObjectByName(side+'-boot');
            assert.ok(new Box3().setFromObject(boot,true).min.x>plane-.008);
        }
    }
});

test('the outer face of worn backpacks stays behind the jacket through moving and seated poses',()=>{
    const T=require('../engine/three.module.min.js'), cast=new T.Raycaster();
    for(const variant of [2,4,7]) {
        const actor=createPerson('resident',variant), coat=actor.root.getObjectByName('winter-outerwear');
        const bag=actor.root.getObjectByName('commuter-backpack');
        for(const seated of [0,1]) {
            actor.update(.1,seated?0:1.4,false,{seated,seatHeight:.43,ground:()=>0});
            actor.root.updateMatrixWorld(true);
            for(const x of [-.052,0,.052]) {
                const origin=coat.localToWorld(new T.Vector3(x,.23,.70));
                const ray=coat.localToWorld(new T.Vector3(x,.23,0)).sub(origin).normalize();
                cast.set(origin,ray);
                const front=cast.intersectObject(coat,false)[0], outer=cast.intersectObject(bag,false)[0];
                assert.ok(front && outer && front.distance-outer.distance>.030,variant+' backpack');
            }
        }
    }
});

test('the raised scarf covers the mouth and leaves expressive brows visible above its upper edge',()=>{
    const T=require('../engine/three.module.min.js'), actor=createPerson('resident',1);
    const face=actor.root.getObjectByName('anatomical-face'), scarf=face.getObjectByName('raised-winter-scarf');
    const pose={cold:true,wind:1,snowfall:1,closeFace:true,ground:()=>0};
    for(let i=0;i<24;i++) actor.update(.08,0,false,pose);
    assert.ok(scarf.visible);
    scarf.geometry.computeBoundingBox();
    const top=scarf.position.y+scarf.geometry.boundingBox.max.y;
    assert.ok(top>.095 && top<.149,'scarf height '+top);
    const rest=face.geometry.attributes.position.array.slice();
    for(let i=0;i<12;i++) actor.update(.08,0,false,{...pose,speech:1});
    const live=face.geometry.attributes.position;
    let moved=0;
    for(let i=0;i<live.count;i++) {
        if (live.getY(i)>top && live.getZ(i)<-.049 && Math.abs(live.getY(i)-rest[i*3+1])>.0005) moved++;
    }
    assert.ok(moved>=8,'exposed brow vertices '+moved);
    assert.ok(new T.Box3().setFromObject(scarf).isEmpty()===false);
});

test('a small market crowd contains different haircuts and coat identities',()=>{
    const {AmbientWalkers}=require('../game/population-walkers.js'), {streetWardrobe,residentCuts}=require('../game/human-kits.js');
    const crowd=new AmbientWalkers(), actors=[];
    const frame={x:30,z:25,yaw:0,radius:100,pedestrians:3,wanted:0,pressure:0,district:'Рынок «Спектр»'};
    for(let i=0;i<8;i++) crowd.update({...frame,elapsed:i*2},actors,[],{},()=>false);
    assert.equal(actors.length,3);
    const variants=actors.map(a=>streetWardrobe(a.id,-1));
    assert.equal(new Set(variants).size,3);
    assert.ok(new Set(variants.map(v=>residentCuts[v])).size>=2);
});

test('all resident builds fit through the entrance and under the tram shelter, standing and seated', () => {
    const { Box3 } = require('../engine/three.module.min.js');
    const { houseEntry } = require('../game/house-layout.js');
    const { marketShelter } = require('../game/world-railway.js');
    const flat = () => 0;
    for (let id = 0; id < civilians.length; id++) {
        const person = createPerson('resident', id);
        const headTop = () => {
            const head = person.root.getObjectByName('anatomical-face');
            head.updateWorldMatrix(true,true);
            return new Box3().setFromObject(head).max.y;
        };
        for (let i = 0; i < 8; i++) person.update(.1, 0, false, { ground: flat });
        const height = headTop();
        assert.ok(height > 1.50 && height < 1.98);
        assert.ok(height + .15 < houseEntry.height && height + .28 < marketShelter.clearHeight);
        const seat = .44;
        for (let i = 0; i < 24; i++) person.update(.1, 0, false, { ground: flat, seated: 1, seatHeight: seat / person.root.scale.y });
        const seated = headTop();
        assert.ok(seated < height - .24 && seated > seat + .65, id + ' seated head ' + seated);
        person.dispose?.();
    }
});

test('hand geometry fits the cup and the handle, then switches back to the cached resting shape', () => {
    const person = createPerson('hero');
    const left = person.root.getObjectByName('left-elbow').getObjectByName('winter-glove');
    const right = person.root.getObjectByName('right-elbow').getObjectByName('winter-glove');
    const rest = right.geometry, leftRest = left.geometry;
    person.update(.04, 0, false, { carry: 'cup' });
    const cup = right.geometry;
    assert.notEqual(cup, rest);
    assert.equal(left.geometry, leftRest);
    person.update(.04, 0, false, { carry: 'crate' });
    assert.notEqual(right.geometry, cup);
    assert.notEqual(left.geometry, leftRest);
    person.update(.04, 0);
    assert.equal(right.geometry, rest);
    person.update(.04, 0, false, { carry: 'cup' });
    assert.equal(right.geometry, cup);
});

test('winter layers stay on the base model while seat folds and packed snow change with the pose', () => {
    const person = createPerson('hero'), jacket = cabinAppearance('hero').torso;
    assert.ok(jacket.getObjectByName('rib-knit-inner-collar'));
    assert.ok(jacket.getObjectByName('personal-kit-with-fastener'));
    assert.ok(person.root.getObjectByName('rib-knit-cuff'));
    const position = jacket.geometry.getAttribute('position');
    const seated = seatedJacketGeometry(jacket.geometry).getAttribute('position');
    assert.notDeepEqual(seated.array, position.array);
    assert.ok(seated.array.every(Number.isFinite));

    const x = -40, z = 55;
    assert.equal(surfaceAt(x, z), 'snow');
    person.root.position.set(x, groundHeight(x, z), z);
    for (let i = 0; i < 3; i++)
        person.update(.12, 0, false, { wetness: .8 });
    const frost = person.root.getObjectByName('snow-packed-sole');
    assert.equal(frost.visible, true);
    for (let i = 0; i < 30; i++)
        person.update(.12, 0);
    assert.equal(frost.visible, false);
});

test('street outerwear and loaded backpacks vary by wardrobe identity', () => {
    const wool = createPerson('resident', 1), waxed = createPerson('resident', 0);
    wool.update(.04, 0);
    waxed.update(.04, 0);
    assert.ok(waxed.root.getObjectByName('winter-outerwear').material.shininess > wool.root.getObjectByName('winter-outerwear').material.shininess);
    const pack = variant => createPerson('resident', variant).root.getObjectByName('commuter-backpack').geometry.boundingSphere.radius;
    const folded = pack(4), folder = pack(11), full = pack(7);
    assert.ok(folded < folder && folder < full);
});

test('an indoor outfit has its own near and distant models and stays free of falling snow', () => {
    const worker = cabinAppearance('resident', 0, 'electric'), teacher = cabinAppearance('resident', 0, 'teacher');
    assert.notEqual(worker.torso.geometry, teacher.torso.geometry);
    assert.notEqual(worker.far, teacher.far);
    assert.equal(cabinAppearance('resident', 0, 'teacher'), teacher);
    assert.ok(worker.head.getObjectByName('headwear-shell'));
    assert.equal(teacher.head.getObjectByName('headwear-shell'), undefined);
    assert.ok(createPerson('resident', 9).root.getObjectByName('winter-plait'));
    function coatPowder(role) {
        const person = createPerson('resident', 0, role);
        const shader = { uniforms: {}, vertexShader: '', fragmentShader: '' };
        person.root.getObjectByName('winter-outerwear').material.onBeforeCompile(shader);
        for (let i = 0; i < 30; i++) person.update(.10, 0, false, { cold: true, snowfall: .9 });
        return shader.uniforms.coatSnow.value;
    }
    assert.ok(coatPowder('electric') > .25);
    assert.equal(coatPowder('teacher'), 0);
});

test('a waiting passenger holds the flask with both hands and releases it when the task ends', () => {
    const actor = createPerson('resident', 9), flask = actor.root.getObjectByName('carried-thermos');
    const gloves = ['left-elbow','right-elbow'].map(name => actor.root.getObjectByName(name).getObjectByName('winter-glove'));
    const before = gloves.map(hand => hand.geometry);
    actor.update(.12, 0, false, { carry: 'thermos' });
    assert.ok(flask.visible);
    gloves.forEach((hand, i) => assert.notEqual(hand.geometry, before[i]));
    actor.update(.12, 0);
    assert.equal(flask.visible, false);
    gloves.forEach((hand, i) => assert.equal(hand.geometry, before[i]));
});

test('a headlight only causes a squint while the eyes are in its beam and face the car', () => {
    const { headlightGlare } = require('../game/character-performance.js');
    const beam = { x: 0, ground: 0, z: 0, sin: 0, cos: 1, left: true, right: false };
    const walker = { x: -.64, y: 0, z: -10, yaw: Math.PI };
    assert.ok(headlightGlare(walker, [beam]) > 0);
    assert.equal(headlightGlare({ ...walker, yaw: 0 }, [beam]), 0);
    assert.equal(headlightGlare(walker, [{ ...beam, left: false }]), 0);
});

test('all 30 street identities have corresponding finite faces and distinct distance models', () => {
    const ids = new Set(), faces = new Set(), distant = new Set();
    for (let i=0;i<civilians.length;i++) {
        const id = streetWardrobe('ambient-walker-'+i, -1);
        ids.add(id);
        const model = cabinAppearance('resident', id);
        assert.equal(model.variant, id);
        for (const mesh of [model.head,model.far.rest]) {
            for (const attribute of ['position','normal','color'])
                assert.ok(mesh.geometry.attributes[attribute].array.every(Number.isFinite),id+' '+attribute);
        }
        faces.add(model.head.geometry);
        distant.add(model.far.rest.geometry);
    }
    assert.equal(ids.size,30);
    assert.equal(faces.size,ids.size);
    assert.equal(distant.size,ids.size);
    assert.equal(cabinAppearance('resident',30),cabinAppearance('resident',0));
});

test('each pedestrian has a separate articulated skeleton, pointing palm and head tilt', () => {
    const person=createPerson('resident',29,'road'), other=createPerson('resident',29,'road');
    const joint = name=>person.skeleton.getBoneByName(name);
    assert.equal(person.skeleton.bones.length,16);
    assert.equal(joint('head').parent,joint('neck'));
    const wrist=joint('right-wrist'), palm=wrist.getObjectByName('winter-glove');
    assert.ok(wrist.isBone && wrist.parent===joint('right-elbow'));
    assert.notEqual(wrist,other.skeleton.getBoneByName('right-wrist'));
    const original=palm.geometry, tilt=joint('head').quaternion.clone();
    for(let i=0;i<12;i++) person.update(.04,0,false,{conversation:true,pointing:true,ground:()=>0});
    assert.notEqual(palm.geometry,original);
    assert.equal(other.skeleton.getBoneByName('right-wrist').getObjectByName('winter-glove').geometry, original);
    assert.ok(tilt.angleTo(joint('head').quaternion)>.01);
    person.update(.05,0,false,{carry:'thermos',ground:()=>0});
    assert.equal(wrist.quaternion.w,1);
    person.resetMotion();
    person.update(.05,0,false,{ground:()=>0});
    assert.equal(palm.geometry,original);
});

test('breakfast is carried in both hands, stowed in a seat and received by the school caretaker', () => {
    const baker=createPerson('resident',16,'baker');
    assert.ok(baker.root.getObjectByName('headwear-toque'));
    for(const person of [createPerson('hero'),createPerson('resident',22,'security')]) {
        const flask = person.root.getObjectByName('carried-thermos');
        const bag = person.root.getObjectByName('carried-breakfast');
        person.update(.08,0,false,{carry:'thermos'});
        assert.ok(flask.visible && !bag.visible);
        person.update(.08,0,false,{carry:'breakfast'});
        assert.ok(flask.visible && bag.visible);
        assert.ok(flask.position.x<-.10 && bag.position.x>.15);
        person.update(.08,0,false,{carry:'breakfast',seated:1});
        assert.ok(!flask.visible && !bag.visible);
        person.update(.08,0);
        assert.ok(!flask.visible && !bag.visible);
    }
});
