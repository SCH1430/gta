"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.cabinAppearance = cabinAppearance;
exports.heroCabinAppearance = heroCabinAppearance;
exports.createPerson = createPerson;
const T = require("../engine/three.module.min.js");
const model_motion_js_1 = require("./model-motion.js");
const model_expression_js_1 = require("./model-expression.js");
const model_distance_js_1 = require("./model-distance.js");
const human_head_js_1 = require("./human-head.js");
const human_wardrobe_js_1 = require("./human-wardrobe.js");
const human_cloth_js_1 = require("./human-cloth.js");
const carry_crate_js_1 = require("./carry-crate.js");
const model_geometry_js_1 = require("./model-geometry.js");
const { handGrip } = require('./human-extremities.js');
const { civilians } = require('./human-kits.js');
const contactShape = new T.PlaneGeometry(.295,.45).rotateX(-Math.PI/2);
let contactMaterial;
function soleContact() {
    if (!contactMaterial) {
        const rgba=new Uint8Array(32*32*4);
        for(let y=0;y<32;y++) for(let x=0;x<32;x++) {
            const r=Math.hypot((x-15.5)/15.5,(y-15.5)/15.5);
            rgba.set([40,41,43,Math.round(161*Math.max(0,1-r*r)**2)],(y*32+x)*4);
        }
        const map=new T.DataTexture(rgba,32,32);
        map.magFilter=T.LinearFilter;
        map.needsUpdate=true;
        contactMaterial=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});
    }
    const shade=new T.Mesh(contactShape,contactMaterial);
    shade.name='boot-contact-shadow';
    return shade;
}
function makeWardrobe(role, variant, uniform) {
    const t = (0, human_wardrobe_js_1.garments)(role, variant, uniform);
    const head = (0, human_head_js_1.humanHead)(role, variant, t.look.skin, t.look.hair, t.style.indoor, t.style.headKit);
    head.position.set(0, -.034, -.008);
    if (t.style.scarf) {
        const scarf=new human_cloth_js_1.Surface('knit');
        const wrap=(p,a)=>{p[1]+=.009*Math.cos(2*a+.3)-.008*Math.sin(a);};
        scarf.loft([[-.025,.073,.080,.064],[-.012,.080,.092,.073],[.024,.088,.100,.077],
            [.051,.090,.109,.080],[.068,.087,.110,.077]],t.style.scarf,0,28,.93,wrap);
        for (const y of [.020,.040,.060])
            scarf.loft([[y,.091,.111,.082],[y+.003,.091,.111,.082]],human_cloth_js_1.tint(t.style.scarf,.87),0,28,.93,wrap);
        const wrapMesh=scarf.mesh('raised-winter-scarf');
        wrapMesh.visible=false;
        wrapMesh.position.y=-.070;
        head.add(wrapMesh);
    }
    let commuterPack;
    if (t.style.kit === 'transit' || t.style.backpack) {
        const pack = new model_geometry_js_1.Batch();
        const load = t.style.openKnit ? t.variant % 2 : 2;
        const thickness = [.048, .104, .142][load], front = .117 + thickness;
        const rows = load === 0 ? [[.109, .084, .119, .293, .355], [.137, .109, .106, .320, .377], [front, .098, .118, .286, .332]]
            : [[.103, .084, .114, .312, .354], [.138, .119, .097, .345, .390], [front - .025, .116, .103, .328, .374], [front, .093, .130, .280, .338]];
        (0, model_geometry_js_1.shell)(pack, rows, t.look.shade);
        if (load === 0) {
            pack.rod([-.084, .269, front], [.004, .233, front + .006], .004, t.look.main);
            pack.rod([.004, .233, front + .006], [.089, .256, front], .004, t.look.main);
        }
        else {
            pack.box(0, .207, front - .005, .181, .133, load === 2 ? .049 : .027, t.look.main);
            pack.box(0, .260, front + .017, .168, .011, .008, t.look.accent);
        }
        pack.rod([-.04, .376, .153], [.04, .376, .153], .009, t.look.shade, true);
        for (const side of [-1, 1]) {
            pack.rod([side * .084, .362, .159], [side * .105, .416, .037], .013, t.look.shade, true);
            pack.rod([side * .105, .416, .037], [side * .108, .409, -.119], .013, t.look.shade, true);
            pack.rod([side * .108, .409, -.119], [side * .104, .282, -.143], .014, t.look.shade, true);
            pack.rod([side * .104, .282, -.143], [side * .112, .127, -.101], .014, t.look.shade, true);
        }
        if (role === 'resident' && variant % 4 === 3) {
            pack.rod([.103,.098,.19],[.104,.37,.225],.024,'#485564',true);
            pack.rod([.104,.37,.225],[.104,.385,.228],.013,'#8e7862',true);
            pack.rod([.104,.385,.228],[.087,.397,.23],.009,'#8e7862',true);
            pack.rod([.087,.397,.23],[.074,.386,.23],.008,'#8e7862',true);
            pack.box(.105,.221,.208,.053,.018,.051,t.look.shade);
        }
        commuterPack = pack.mesh();
        if (t.style.backpack)
            commuterPack.position.z = .046;
        commuterPack.name = 'commuter-backpack';
    }
    return { ...t, skin: t.look.skin, head, commuterPack,
        far: (0, model_distance_js_1.distantAppearance)(role, variant, uniform) };
}
const wardrobe = new Map();
const workTools = new Map();
const clothProfiles = {
    wool: { shine: 7, reflection: .012, relief: .75 }, waxed: { shine: 38, reflection: .066, relief: .42 },
    quilted: { shine: 22, reflection: .033, relief: .59 }, windbreaker: { shine: 27, reflection: .039, relief: .47 }
};
const workCotton = { shine: 12, reflection: .019, relief: .65 };
function roleTool(role) {
    if (role !== 'dispatcher' && role !== 'mechanic' && role !== 'vendor')
        return undefined;
    let item = workTools.get(role);
    if (!item) {
        const pieces = new model_geometry_js_1.Batch();
        if (role === 'dispatcher') {
            pieces.box(0, 0, 0, .152, .194, .023, '#4d5e62');
            pieces.box(0, .005, .013, .138, .169, .005, '#dbd6b9');
            pieces.box(0,.087,.018,.079,.018,.006,'#818b84');
            for (let row = 0; row < 4; row++)
                pieces.box(-.011, .052 - row * .028, .017, .072 - .008 * (row % 2), .004, .002, row === 0 ? '#706958' : '#989688');
            pieces.box(0, -.082, .015, .035, .006, .006, '#9ba991');
            pieces.add(model_geometry_js_1.ring, [.092, -.059, -.010], [.026, .026, .024], '#acaa8f');
            for (const x of [.088, .106])
                pieces.box(x, -.089, -.009, .014, .047, .004, '#b6aa83', [0, 0, .14]);
        }
        else if (role === 'mechanic') {
            pieces.box(0, 0, 0, .067, .127, .040, '#796148');
            pieces.box(0, .052, 0, .088, .068, .052, '#a98254');
            pieces.box(0, .054, .027, .055, .029, .006, '#688d83');
            pieces.box(.006, .009, .023, .035, .014, .006, '#453c36');
        }
        else {
            pieces.box(0, 0, 0, .081, .049, .010, '#365953');
            pieces.box(.014, -.001, .006, .039, .027, .006, '#29393c');
            pieces.box(.014, -.001, .010, .022, .014, .006, '#56666a');
            for (const x of [-.029, -.020, -.011])
                pieces.box(x, .008, .007, .004, .015, .003, '#bfa979');
            for (const y of [-.014, .014])
                pieces.box(.020, y, .007, .048, .003, .003, '#8da68c');
            pieces.box(-.029, -.009, .009, .016, .011, .006, '#775344');
        }
        item = pieces.mesh();
        workTools.set(role, item);
    }
    const tool = item.clone();
    tool.visible = false;
    tool.name = role === 'dispatcher' ? 'dispatch-clipboard' : role === 'mechanic' ? 'garage-diagnostic-reader' : 'inna-calibration-board';
    return tool;
}
let ragTemplate;
function greaseRag() {
    if (!ragTemplate) {
        const rag = new model_geometry_js_1.Batch();
        const a = [-.038, .021, -.017], b = [.040, .014, -.021], c = [.026, -.045, .012], d = [-.029, -.047, .009];
        rag.quad([...a], [...b], [...c], [...d], '#af9a76', [0, 0, -1]);
        rag.quad([...b], [.052, -.037, .003], [.023, -.064, .018], [...c], '#796a54', [0, 0, -1]);
        rag.quad([...a], [-.009, .014, -.027], [.004, -.035, -.024], [...d], '#c9b18c', [0, 0, -1]);
        rag.rod([-.031, -.043, .007], [.024, -.045, .008], .002, '#9d835f');
        ragTemplate = rag.mesh();
        ragTemplate.name = 'mechanic-cleaning-cloth';
        ragTemplate.visible = false;
        const cloth = ragTemplate.material.clone();
        cloth.side = T.DoubleSide;
        ragTemplate.material = cloth;
    }
    return ragTemplate.clone();
}
function cabinAppearance(role, variant = 0, uniform = '') {
    const n = role === 'resident' ? Math.abs(variant) % civilians.length : 0, key = role + ':' + n + ':' + uniform;
    let result = wardrobe.get(key);
    if (!result) {
        result = makeWardrobe(role, n, uniform);
        wardrobe.set(key, result);
    }
    return result;
}
function heroCabinAppearance() { return cabinAppearance('hero'); }
class PersonLOD extends T.LOD {
    update(camera) {
        super.update(camera);
        if (this.levels[1].object.visible)
            this.prepareFarPose();
    }
}
function createPerson(role = 'resident', variant = 0, uniform) {
    const t = cabinAppearance(role, variant, uniform);
    const root = new T.Group(), lod = new PersonLOD(), near = new T.Group();
    // Each actor owns its joints. Only the rest meshes and wardrobe are shared.
    // The main joints drive the distant skin as well as the fitted near clothes.
    const pelvis = new T.Bone(), spine = new T.Bone(), neck = new T.Bone(), head = new T.Bone();
    const far = t.far.rest.clone(), torso = t.torso.clone(), seat = t.seat.clone(), hem = t.tail.clone(), strap = t.strap?.clone();
    const commuterPack = t.commuterPack?.clone();
    if (commuterPack)
        torso.add(commuterPack);
    if (t.reflectors)
        torso.add(t.reflectors.clone());
    const bag = torso.getObjectByName('courier-canvas-bag') ?? commuterPack;
    root.name = role;
    pelvis.name = 'pelvis';
    spine.name = 'spine';
    neck.name = 'neck';
    root.add(lod);
    lod.addLevel(near, 0);
    lod.addLevel(far, role === 'hero' ? 55 : 24, .12);
    far.visible = false;
    near.add(pelvis);
    pelvis.position.y = .915;
    pelvis.add(seat, spine);
    spine.add(torso, neck);
    neck.position.y = .547 + t.neckLift * .74;
    head.name = 'head';
    head.position.set(0,.064,.008);
    neck.add(head);
    const portrait=t.head.clone();
    portrait.position.sub(head.position);
    head.add(portrait);
    const faceSurface=neck.getObjectByName('anatomical-face');
    const winterScarf=neck.getObjectByName('raised-winter-scarf');
    faceSurface.material=faceSurface.material.clone();
    const contacts=[soleContact(),soleContact()];
    near.add(...contacts);
    const face = (0, model_expression_js_1.expression)(role, t.skin, neck, variant);
    hem.name = 'coat-tail';
    hem.position.y = .008;
    spine.add(hem);
    if (strap) {
        strap.name = 'shoulder-belt';
        strap.position.set(0, .39, 0);
        spine.add(strap);
    }
    const props = { parcel: t.goods.clone(), tape: t.tape.clone(), cup: t.cup.clone(), thermos: t.thermos.clone(), crate: (0, carry_crate_js_1.createCarryCrate)() };
    if (role === 'hero' || uniform === 'security') props.breakfast = t.breakfast.clone();
    if (role === 'resident') {
        props.shopping = t.shoppingBags[t.variant%2].clone();
        props.duffel = t.duffel.clone();
    }
    for (const [name, prop] of Object.entries(props)) {
        prop.name = 'carried-' + name;
        prop.visible = false;
        spine.add(prop);
    }
    const tool = roleTool(role);
    if (tool)
        spine.add(tool);
    const cloth = role === 'mechanic' ? greaseRag() : undefined;
    if (cloth)
        spine.add(cloth);
    const clothes = [torso, hem], bases = [t.torso.geometry, t.tail.geometry];
    const clothMaterial = torso.material.clone();
    const snowDust = { value: 0 };
    const hemMoisture = { value:0 };
    clothMaterial.onBeforeCompile = shader => {
        shader.uniforms.coatSnow = snowDust;
        shader.uniforms.hemMoisture = hemMoisture;
        shader.vertexShader = 'varying float powderMask; varying float hemSplash;\n' + shader.vertexShader.replace('#include <begin_vertex>',
            `#include <begin_vertex>
            float fleck = fract(dot(position, vec3(321.7, 179.3, 273.9)));
            powderMask = smoothstep(0.20, 0.93, normal.y) * (0.17 + 0.83 * fleck * fleck);
            hemSplash = 1.0 - smoothstep(-0.24,-0.11,position.y + 0.012*sin(position.x*72.0+position.z*19.0));`);
        shader.fragmentShader = 'varying float powderMask; varying float hemSplash; uniform float hemMoisture; uniform float coatSnow;\n' + shader.fragmentShader.replace('#include <color_fragment>',
            `#include <color_fragment>
            float textileDistance=length(vViewPosition);
            #ifdef USE_MAP
            vec2 thread=vMapUv*vec2(432.,2730.);
            float lint=fract(52.982*fract(dot(floor(thread),vec2(.06711,.00584))));
            float weave=sin(thread.x*2.4+sin(thread.y*.63))*cos(thread.y*1.75);
            float fabricMask=(1.-smoothstep(1.1,3.9,textileDistance))*(1.-smoothstep(.65,1.5,length(fwidth(thread))));
            diffuseColor.rgb*=1.+fabricMask*(.11*weave+.17*(lint-.5));
            #endif
            float splashContrast=mix(.25,.065,smoothstep(6.,23.,length(vViewPosition)));
            diffuseColor.rgb *= 1.0 - hemSplash * hemMoisture * splashContrast;
            diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.71, 0.79, 0.81), coatSnow * powderMask);`);
    };
    const outdoorItems = [commuterPack];
    if (!t.style.indoor) {
        neck.traverse(node => {
            if (node.isMesh && node.name.startsWith('headwear-')) outdoorItems.push(node);
        });
    }
    for (const mesh of outdoorItems) {
        if (!mesh) continue;
        mesh.material = mesh.material.clone();
        mesh.material.onBeforeCompile = shader => {
            clothMaterial.onBeforeCompile(shader);
            shader.uniforms.hemMoisture = { value:0 };
        };
    }
    const profile = clothProfiles[t.cut] ?? workCotton;
    clothMaterial.normalScale.setScalar(profile.relief*1.12);
    let coatIndex = 0, wet = -1;
    const shoulders = [], elbows = [], wrists = [], hips = [], knees = [], ankles = [], hands = [], frost = [];
    const flap = t.flap?.clone() ?? null, parcel = role === 'hero' || role === 'vendor' || role === 'dispatcher' ? t.parcel.clone() : null;
    if (flap) {
        flap.name = 'satchel-flap';
        spine.add(flap);
    }
    if (parcel) {
        parcel.name = 'switch-controller';
        parcel.visible = false;
        near.add(parcel);
    }
    const bends = [];
    for (let i = 0; i < 2; i++) {
        const side = i === 0 ? -1 : 1, prefix = i === 0 ? 'left' : 'right';
        const shoulder = new T.Bone(), elbow = new T.Bone(), wrist = new T.Bone(), hip = new T.Bone(), knee = new T.Bone(), ankle = new T.Bone();
        shoulder.name = prefix + '-shoulder';
        elbow.name = prefix + '-elbow';
        wrist.name = prefix + '-wrist';
        hip.name = prefix + '-hip';
        knee.name = prefix + '-knee';
        ankle.name = prefix + '-ankle';
        const upper = t.aUpper[i].clone(), forearm = t.aLower[i].clone();
        spine.add(shoulder);
        shoulder.position.set(side * t.shoulderWidth, .420, 0);
        shoulder.add(upper, elbow);
        elbow.position.y = -.251;
        elbow.add(forearm, wrist);
        // The old hand vertices are in elbow space. Offset the mesh so the
        // wrist turns at its cuff without displacing the palm in a fixed grip.
        const hand = forearm.getObjectByName('winter-glove');
        wrist.position.set(0,-.204,-.010);
        hand.position.sub(wrist.position);
        wrist.add(hand);
        hands.push(hand);
        wrists.push(wrist);
        pelvis.add(hip);
        hip.position.set(side * t.hipWidth, .006, 0);
        hip.rotation.order = 'ZXY';
        hip.add(t.lUpper[i].clone(), knee);
        knee.position.y = -.41;
        knee.add(t.lLower[i].clone(), ankle);
        ankle.position.y = -.425;
        const boot = t.feet[i].clone();
        boot.name = prefix + '-boot';
        boot.position.y = -.09;
        ankle.add(boot);
        frost.push(boot.getObjectByName('snow-packed-sole'));
        const sleeve = (0, human_cloth_js_1.attachBend)(t.armBends[i], shoulder, elbow), denim = (0, human_cloth_js_1.attachBend)(t.legBends[i], hip, knee);
        bends.push((0, human_cloth_js_1.fitShoulder)(upper, spine, shoulder, side * t.shoulderWidth), sleeve.update, denim.update);
        clothes.push(upper, forearm, sleeve.mesh);
        bases.push(t.aUpper[i].geometry, t.aLower[i].geometry, t.armBends[i].geometry);
        shoulders.push(shoulder);
        elbows.push(elbow);
        hips.push(hip);
        knees.push(knee);
        ankles.push(ankle);
    }
    for(const mesh of [torso,hem,faceSurface,...clothes])mesh.castShadow=true;
    for(const limb of hips)limb.traverse(o=>{if(o.isMesh&&!o.material.transparent)o.castShadow=true;});
    near.traverse(o=>{if(o.isMesh&&!o.material.transparent)o.receiveShadow=true;});
    const waist = (0, human_cloth_js_1.fitWaist)(torso, spine, t.cut);
    bends.push((0, human_cloth_js_1.drapeCoat)(hem, hips, spine, t.lUpper));
    root.scale.setScalar(t.scale);
    for (const m of clothes)
        m.material = clothMaterial;
    function fabric(coat, moisture, snowfall, dt, wind) {
        if (winterScarf) {
            const lift=T.MathUtils.smoothstep(Math.max(snowfall,wind??0),.25,.80);
            winterScarf.position.y=T.MathUtils.damp(winterScarf.position.y,-.070+.094*lift,5,dt);
            winterScarf.visible=winterScarf.position.y>-.045;
        }
        snowDust.value = T.MathUtils.damp(snowDust.value, snowfall, snowfall > snowDust.value ? .25 : .095, dt);
        if (role === 'hero' && coat !== coatIndex) {
            clothes.forEach((m, i) => (0, human_cloth_js_1.paintCloth)(m, bases[i], coat));
            coatIndex = coat;
        }
        if (Math.abs(moisture - wet) > .01) {
            wet = moisture;
            hemMoisture.value = t.long ? wet : 0;
            clothMaterial.color.setRGB(1 - wet * .29, 1 - wet * .24, 1 - wet * .18);
            clothMaterial.shininess = profile.shine + wet * 13;
            clothMaterial.specular.setScalar(profile.reflection*.79 + wet * .011);
            faceSurface.material.specular.setRGB(.009+wet*.037,.007+wet*.032,.006+wet*.029);
            faceSurface.material.shininess=15+wet*11;
        }
    }
    root.updateMatrixWorld(true);
    const skeleton = new T.Skeleton([pelvis, spine, neck, head, ...shoulders, ...elbows, ...wrists, ...hips, ...knees, ...ankles]);
    const scarfTail=torso.getObjectByName('loose-scarf-end');
    return (0, model_motion_js_1.animatePerson)(role, variant, { root, lod, near, far, face, hem, strap, bag, tool, cloth, props, fabric, style: t.style, farPose: t.far.rigAnimator({ pelvis, spine, neck, shoulders, elbows, hips, knees, ankles }), pelvis, spine, neck, shoulders, elbows, hips, knees, ankles, flap, parcel,
        skeleton, head, wrists, scarfTail,
        grip(i, mode) { handGrip(hands[i], mode); },
        footShade(i,shown,x,y,z,rotation) {
            const shade=contacts[i];
            shade.visible=shown;
            if (shown) {
                shade.position.set(x,y+.005,z);
                shade.rotation.y=rotation;
            }
        },
        snowBoots(visible) { for (const mesh of frost) mesh.visible = visible; },
        deform(seat) {
            waist(seat);
            for (const update of bends)
                update();
        } });
}
