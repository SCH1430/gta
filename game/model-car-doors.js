"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildDoor = buildDoor;
exports.glazedMesh = glazedMesh;
const T = require("../engine/three.module.min.js");
const model_geometry_js_1 = require("./model-geometry.js");
const vehicle_cabin_js_1 = require("./vehicle-cabin.js");
const { glassEdge } = require("./model-car-exterior.js");
const { paintFleetDoor } = require("./model-fleet-identity.js");
const glazing = model_geometry_js_1.glass.clone();
glazing.vertexColors = true;
glazing.color.setHex(0xffffff);
glazing.opacity = .51;
const glassBase = new T.Color('#425964'), glassSky = new T.Color('#a2bfcd');
function glazedMesh(batch, low, high) {
    const mesh = batch.smooth(32).mesh(glazing), pos = mesh.geometry.attributes.position, ink = mesh.geometry.attributes.color;
    const shade = new T.Color();
    for (let i = 0; i < pos.count; i++) {
        const t = T.MathUtils.clamp((pos.getY(i) - low) / (high - low), 0, 1);
        shade.copy(glassBase).lerp(glassSky, t);
        ink.setXYZ(i, shade.r, shade.g, shade.b);
    }
    return mesh;
}
// Shared shader program; each vehicle owns its weather uniforms and glass finish.
function vehicleGlass(kind, identity) {
    const s = vehicle_cabin_js_1.specs[kind], material = glazing.clone();
    const rearTint={value:new T.Vector2(vehicle_cabin_js_1.carCabin(kind).handleZ+.16,
        kind==='coupe'?.38:kind==='suv'||kind==='wagon'?.29:kind==='sedan'?.22:.08)};
    const weather = { value: new T.Vector4() }, daylightMix={value:.7};
    const bounds = { value: new T.Vector4(s.w, s.belt, s.roof, s.a) };
    const slope = { value: new T.Vector2(s.b - s.a, Math.hypot(s.b - s.a, s.roof - s.belt)) };
    const chipSpot = { value: new T.Vector2((identity & 1 ? -.51 : .53) * s.w,.17 + ((identity >>> 1) % 9) * .057) };
    const parkingPass = { value:new T.Vector2(s.c,identity && ['sedan','taxi','wagon','coupe'].includes(kind) ? identity%5 : 0) };
    material.onBeforeCompile = shader => {
        shader.uniforms.fleetWeather = weather;
        shader.uniforms.paneDay=daylightMix;
        shader.uniforms.windowSize = bounds;
        shader.uniforms.windowSlope = slope;
        shader.uniforms.chipSpot = chipSpot;
        shader.uniforms.parkingPass = parkingPass;
        shader.uniforms.rearTint = rearTint;
        shader.vertexShader = 'varying vec3 panePoint;\n' + shader.vertexShader.replace('#include <begin_vertex>',
            '#include <begin_vertex>\npanePoint = position;');
        shader.fragmentShader = `varying vec3 panePoint; uniform float paneDay; uniform vec4 fleetWeather; uniform vec4 windowSize; uniform vec2 windowSlope; uniform vec2 chipSpot, parkingPass, rearTint;
            float wiperArc(vec2 p) {
                float r = length(p), a = atan(p.y, p.x);
                return smoothstep(.065,.096,r)*(1.-smoothstep(.42,.47,r))*smoothstep(-.04,.06,a)*(1.-smoothstep(1.12,1.23,a));
            }
        ` +
            shader.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
            float v = clamp((panePoint.y-windowSize.y)/(windowSize.z-windowSize.y),0.,1.);
            float u = abs(panePoint.x)/windowSize.x;
            float margin = min(v,1.-v);
            float rim = 1.-smoothstep(.012,.11,margin);
            float grain = .6+.4*sin(66.*panePoint.x+14.*sin(13.*panePoint.z)+33.*panePoint.y);
            float corner = smoothstep(.65,.90,u) * (1.-smoothstep(.02,.31,v));
            float frost = clamp((rim*.68+corner*.44)*grain*fleetWeather.x,0.,.64);
            float film = .09 * fleetWeather.x * grain;
            float chip = 0.;
            if (abs(panePoint.z-windowSize.w-v*windowSlope.x)<.050) {
                float height = v * windowSlope.y - .022;
                float swept = max(wiperArc(vec2(panePoint.x+.53,height)),wiperArc(vec2(panePoint.x-.13,height)));
                frost = (frost + film) * (1.-swept*fleetWeather.w);
                frost += (1.-smoothstep(.018,.088+.023*grain,v)) * (.32+.27*grain) * fleetWeather.x;
                vec2 p = vec2(panePoint.x-chipSpot.x,(v-chipSpot.y)*windowSlope.y);
                float angle = atan(p.y,p.x), radius = length(p);
                chip = (1.-smoothstep(.002,.008,radius))+
                    (1.-smoothstep(.006,.022,radius))*pow(.5+.5*cos(angle*5.+radius*60.),9.);
            } else if (u>.65) {
                diffuseColor.rgb *= vec3(.89,.97,.99);
            }
            float fog = fleetWeather.y * (1.-smoothstep(.08,.46,margin)) * .23;
            float privacy=rearTint.y*smoothstep(rearTint.x-.025,rearTint.x+.06,panePoint.z);
            diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.026,.055,.074),privacy*1.84);
            diffuseColor.a+=privacy*.72;
            diffuseColor.rgb = mix(diffuseColor.rgb,vec3(.74,.82,.82),frost+fog);
            diffuseColor.a = min(.82,diffuseColor.a+frost*.27+fog);
            diffuseColor.rgb = mix(diffuseColor.rgb,vec3(.66,.72,.73),min(.67,chip*fleetWeather.z));
            if (panePoint.z>parkingPass.x && parkingPass.y>2.5 && u<.71) {
                vec2 passUV=(vec2(panePoint.x/windowSize.x,v)-vec2(.56,.20))/vec2(.15,.12);
                float card=1.-smoothstep(.42,.50,max(abs(passUV.x),abs(passUV.y)));
                if (parkingPass.y>3.5) {
                    float stripe=max(step(.14,passUV.y),step(abs(passUV.y+.17),.052)*step(abs(passUV.x),.32));
                    diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.66,.62,.45),vec3(.21,.33,.31),stripe),card*.82);
                    diffuseColor.a=max(diffuseColor.a,.78*card);
                } else {
                    float border=smoothstep(.33,.44,max(abs(passUV.x),abs(passUV.y)));
                    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.66,.63,.55),card*(.06+.20*border));
                }
            }
            diffuseColor.rgb *= 1.-.21*smoothstep(.81,1.,v);
            float distanceBlend=smoothstep(22.,30.5,length(vViewPosition));
            float sidePane=smoothstep(.79,.92,u);
            vec3 distantTint=mix(vec3(.0976,.1529,.1812),vec3(.0612,.1046,.1274),sidePane);
            diffuseColor.rgb=mix(diffuseColor.rgb,distantTint,distanceBlend*.94);
            diffuseColor.a=mix(diffuseColor.a,.96,distanceBlend);
            diffuseColor.a+=.115*(1.-distanceBlend)*max(sidePane,smoothstep(.68,1.,v));
            `).replace('#include <opaque_fragment>',`
                vec3 eye=normalize(vViewPosition);
                vec3 ray=inverseTransformDirection(reflect(-eye,normal),viewMatrix);
                float fresnel=1.-clamp(abs(dot(eye,normal)),0.,1.);
                float horizon=smoothstep(-.06,.13,ray.y)*(1.-smoothstep(.16,.74,ray.y));
                float band=1.-smoothstep(.015,.084,abs(ray.y-.19+.034*ray.x));
                vec3 skyTint=vec3(.62,.81,.97);
                outgoingLight+=skyTint*(.051*horizon+.055*band+.092*fresnel*fresnel)*(1.-distanceBlend)*(.36+paneDay);
                #include <opaque_fragment>
            `);
    };
    let cleared = 0;
    return { material, update(snow, damp, daylight, wipers, dt, damage) {
        cleared = T.MathUtils.damp(cleared, wipers ? 1 : 0, wipers ? 4.5 : snow * .12, dt);
        weather.value.set(snow, damp, T.MathUtils.smoothstep(damage,.22,.77), cleared);
        daylightMix.value=daylight;
        material.envMapIntensity = .47 + .61 * daylight;
    } };
}
exports.vehicleGlass = vehicleGlass;
const checkStrapMaterial = new T.MeshLambertMaterial({ color: '#7b8176' });
function buildDoor(kind, side, series = 0) {
    const s = vehicle_cabin_js_1.specs[kind], c = (0, vehicle_cabin_js_1.carCabin)(kind), van = kind === 'van';
    const paint = new model_geometry_js_1.Batch(), trim = new model_geometry_js_1.Batch(), panes = new model_geometry_js_1.Batch();
    const w = s.w, h = s.belt, H = s.roof, topW = (0, vehicle_cabin_js_1.roofWidth)(kind), sideW = w * .94;
    const z0 = c.hingeZ + .012, z1 = c.hingeZ + c.doorLength - .012;
    const lower = c.sillY + .055;
    const out = [side, 0, 0];
    const point = (x, y, z) => [side * x, y, z];
    const arch = s.r + (van ? .078 : .055), cuts = [z0, z1, ...[.12,.30,.50,.70,.88].map(t=>z0+(z1-z0)*t)];
    const foot = z => {
        const d = Math.abs(z - s.fw);
        return d < arch ? Math.max(lower, s.r + Math.sqrt(arch * arch - d * d)) : lower;
    };
    for (let i = 0; i <= 10; i++) {
        const z = s.fw + arch * Math.cos(i * Math.PI / 10);
        if (z > z0 && z < z1)
            cuts.push(z);
    }
    cuts.sort((a, b) => a - b);
    const innerX = w - .095;
    const skin = z => {
        const base = foot(z);
        const t = (z - z0) / (z1 - z0), bow = Math.sin(Math.PI * t) * .014;
        return [point(w * .909, base, z), point(w * .984 + bow, base + (h - .14 - base) * .62, z),
            point(w * .995 + bow * .4, h - .143, z), point(sideW, h + .009, z)];
    };
    const sections = cuts.map(skin);
    function surfaceWidth(y, z) {
        let j = 1;
        while (j < cuts.length - 1 && z > cuts[j]) j++;
        const between = T.MathUtils.clamp((z - cuts[j - 1]) / (cuts[j] - cuts[j - 1]), 0, 1);
        const from = sections[j - 1], to = sections[j];
        const sample = (i, axis) => T.MathUtils.lerp(from[i][axis], to[i][axis], between);
        let row = 1;
        while (row < from.length - 1 && y > sample(row, 1)) row++;
        const low = sample(row - 1, 1), fraction = T.MathUtils.clamp((y - low) / (sample(row, 1) - low), 0, 1);
        return side * T.MathUtils.lerp(sample(row - 1, 0), sample(row, 0), fraction);
    }
    for (let j = 1; j < cuts.length; j++) {
        const a = cuts[j - 1], b = cuts[j], u = sections[j - 1], v = sections[j];
        for (let i = 0; i < 3; i++)
            paint.quad(u[i], v[i], v[i + 1], u[i + 1], ['#d8dee0', '#f3f4f2', '#ffffff'][i], out);
        const floorA = point(innerX, foot(a) + .013, a), floorB = point(innerX, foot(b) + .013, b);
        trim.quad(u[0], v[0], floorB, floorA, '#38424c', [0, -1, 0]);
        trim.quad(floorA, floorB, point(innerX, h, b), point(innerX, h, a), '#353d43', [-side, 0, 0]);
    }
    for (const [z, sgn] of [[z0, -1], [z1, 1]]) {
        trim.quad(point(innerX, foot(z) + .013, z), point(w * .909, foot(z), z), point(sideW, h, z), point(innerX, h, z), '#536069', [0, 0, sgn]);
        trim.rod(point(innerX-.003,foot(z)+.023,z),point(innerX-.003,h-.008,z),.009,kind==='hatch'&&!series?'#272c29':'#39443e');
    }
    for (let j=1; j<cuts.length; j++)
        trim.rod(point(innerX-.003,foot(cuts[j-1])+.020,cuts[j-1]),point(innerX-.003,foot(cuts[j])+.020,cuts[j]),.009,'#323c37');
    trim.box(side * (innerX - .045), h - .17, (z0 + z1) / 2, .018, .17, (z1 - z0) * .81, van ? '#526061' : '#596165');
    trim.box(side * (innerX - .071), h - .267, (z0 + z1) / 2 + .04, .091, .077, .49, '#242d35');
    if (kind === 'wagon') {
        trim.rod(point(w+.009,h-.23,z0+.031),point(w+.009,h-.23,z1-.025),.023,'#343736',true);
    }
    const pull = (0, vehicle_cabin_js_1.doorPullLocal)(kind, side);
    for (const dz of [-.092, .092]) {
        trim.rod([side * innerX, pull.y - .016, pull.z + dz], [pull.x, pull.y, pull.z + dz], .018, '#697877');
    }
    trim.rod([pull.x, pull.y, pull.z - .099], [pull.x, pull.y, pull.z + .099], .017, '#303d41');
    trim.box(side * (innerX - .120), h - .237, (z0 + z1) / 2 - .085, .018, .017, .13, '#889796');
    trim.box(side * (innerX - .045), lower + .077, z1 - .071, .014, .065, .062, '#bf5139');
    for (let i = 0; i < 5; i++)
        trim.box(side * (innerX - .047), foot(z0 + .19) + .056 + i * .018, z0 + .19, .016, .010, .15, '#232d35');
    trim.add(model_geometry_js_1.tube, point(innerX, lower + .16, z1), [.068, .03, .068], '#b6b5a9', [Math.PI / 2, 0, 0]);
    const latchY = h - .255, pocketBack = z1 - .124, pocketFront = Math.max(z0 + .24, z1 - .61);
    const pocketX = side * (innerX - .079), pocketY = Math.max(lower + .124, h - .352);
    const pocketD = pocketBack - pocketFront;
    trim.rod(point(innerX - .017, h + .006, z0 + .023), point(innerX - .017, h + .006, z1 - .023), .014, '#252e32', true);
    if (van) {
        for (const at of [z0 + .21, (z0 + z1) * .5, z1 - .18]) {
            const base = foot(at) + .035;
            trim.rod([side * (innerX - .024), base + .083, at], [side * (innerX - .024), h - .185, at], .018, '#737f75', true);
            trim.box(side * (innerX - .037), h - .22, at, .016, .038, .034, '#394947');
        }
    }
    else {
        trim.box(pocketX, pocketY - .063, (pocketBack + pocketFront) * .5, .135, .024, pocketD, '#263137');
        trim.box(pocketX - side * .056, pocketY, (pocketBack + pocketFront) * .5, .026, .119, pocketD, kind === 'taxi' ? '#786f60' : '#414e51');
        for (const at of [pocketBack, pocketFront])
            trim.box(pocketX, pocketY, at, .116, .116, .024, '#344246');
        trim.rod([pocketX - side * .062, pocketY + .058, pocketFront], [pocketX - side * .062, pocketY + .058, pocketBack], .008, '#727e77');
    }
    trim.box(side * (w * .933), latchY, z1 + .011, .106, .089, .036, '#41494b');
    trim.box(side * (w * .933), latchY, z1 + .032, .069, .039, .012, '#acb2a6');
    trim.box(side * (w * .935), latchY, z1 + .039, .026, .024, .010, '#343d41');
    for (const y of [lower + .15, h - .113]) {
        if (y > foot(z0) + .051) {
            trim.box(side * (innerX + .022), y, z0 - .011, .111, .065, .067, '#7f8983');
            trim.rod([side * innerX, y - .043, z0 - .036], [side * innerX, y + .043, z0 - .036], .016, '#4a5d5c');
        }
    }
    const lb = point(sideW, h + .028, z0), rb = point(sideW, h + .028, z1);
    const end = (0, vehicle_cabin_js_1.doorRoofEdge)(kind, z1 - .047);
    const lt = point(topW, H - .027, s.b + .061), rt = point(end.x, end.y - .027, z1 - .047);
    panes.quad(lb, rb, rt, lt, '#ffffff', out);
    if (van || (kind==='hatch' && !series)) {
        const fraction=van ? .43 : .29;
        const split=lb.map((v,i)=>v+(rb[i]-v)*fraction);
        const cap=lt.map((v,i)=>v+(rt[i]-v)*(van?.35:.13));
        trim.rod(split,cap,van?.018:.013,'#303b3e',true);
        if (!van) {
            const y=split[1]+.079;
            trim.box(split[0]-side*.015,y,split[2]-.033,.029,.039,.069,'#888e83');
        }
    }
    trim.rod(lb, lt, .019, '#26333b', true);
    trim.rod(rt, rb, .022, '#293339', true);
    trim.rod(lb, rb, .020, '#202c33', true);
    trim.rod(lt, rt, .019, '#253139', true);
    paint.rod(lt, rt, .012, '#eef2f1', true);
    trim.rod(point(sideW, h + .027, z0 + .29), point(topW * .84 + sideW * .16, H - .119, s.b + .16), .010, '#415057', true);
    trim.rod(point(w + .005, lower + .015, z1), point(w + .005, h - .052, z1), .006, '#38454a', true);
    const recessed=kind==='coupe'||(kind==='hatch' && series);
    trim.box(side * (w + .021), c.handleY, c.handleZ, .034, .045, .173, '#222c33');
    trim.box(side * (w + vehicle_cabin_js_1.outsidePull(kind,series)), c.handleY + .010, c.handleZ - .006, recessed?.010:.025, .017, .126, recessed?'#89918d':'#c3cbc4');
    if (side < 0 && (kind === 'hatch' || kind === 'van' || kind === 'pickup')) {
        trim.box(side*(w+.046),c.handleY+.013,c.handleZ-.019,.004,.005,.051,'#9e9d88');
        trim.add(model_geometry_js_1.tube, point(w + .042, c.handleY, c.handleZ + .067),
            [.022, .009, .022], '#a8ada2', [0, 0, Math.PI / 2]);
        trim.box(side * (w + .048), c.handleY, c.handleZ + .067, .004, .011, .003, '#414643');
        for (const offset of [.021, .033])
            trim.rod(point(w + .041, c.handleY - .006, c.handleZ + offset),
                point(w + .041, c.handleY - .012, c.handleZ + offset + .011), .0016, '#938e7c', true);
    }
    if (!van) {
        const length = (z1 - z0) * .62;
        for (let i = 0; i < 9; i++)
            trim.box(side * (innerX - .057), h - .103, (z0 + z1 - length) * .5 + i * length / 8,
                .006, .0035, .026, kind === 'coupe' ? '#ad8174' : '#87938d');
    }
    if (!paintFleetDoor(trim, kind, side, series, surfaceWidth)) {
        const stripe = kind === 'pickup' ? '#a8a182' : kind === 'coupe' ? '#d4aa75' : '#394750';
        trim.box(side * (w + .012), h - .249, (z0 + z1) / 2, .021, .032, z1 - z0 - .035, stripe);
    }
    const mirrorSkin = new model_geometry_js_1.Batch(), mirrorTrim = new model_geometry_js_1.Batch(), mx = side * sideW, my = h + .03, mz = z0 + .11;
    const late = kind === 'hatch' && series, early = kind === 'hatch' && !series;
    const mirrorX = side * (w + (van ? .23 : early ? .106 : .131) - sideW);
    const mirrorY = van ? .23 : late ? .145 : .11, mirrorH = van ? .32 : late ? .121 : .127;
    let repeater;
    if (late || kind==='coupe') {
        const stripe=new model_geometry_js_1.Batch();
        stripe.box(mirrorX+side*.025,mirrorY-.014,-.052,.123,.018,.017,'#ffba57');
        mirrorTrim.box(mirrorX+side*.025,mirrorY-.014,-.045,.133,.026,.019,'#ac9671');
        repeater=stripe.mesh(model_geometry_js_1.lit);
        repeater.name='mirror-repeater';
        repeater.visible=false;
    }
    mirrorTrim.rod([0, 0, 0], [mirrorX, mirrorY - .02, .05], van ? .032 : .027, '#26333b');
    if (early && side < 0) {
        for (const t of [.38,.48])
            mirrorTrim.rod([mirrorX*t,mirrorY*t-.012,.05*t],[mirrorX*(t+.05),mirrorY*(t+.05)-.012,.05*(t+.05)],.031,'#747972',true);
    }
    if (van)
        mirrorTrim.rod([0, .39, .03], [mirrorX, mirrorY + .087, .05], .023, '#26333b');
    if (late || kind==='coupe'||kind==='sedan') {
        mirrorSkin.ball(mirrorX, mirrorY, .059, .111, .064, .111, '#ffffff');
        mirrorTrim.rounded(mirrorX, mirrorY, .139, .184, mirrorH - .029, .025, .012, '#354349');
        mirrorTrim.ball(mirrorX, mirrorY, .152, .088, .047, .012, '#acc4c7');
    }
    else {
        const width = early ? .149 : .199, z = early ? .130 : .155;
        (early ? mirrorTrim : mirrorSkin).rounded(mirrorX, mirrorY, .056, width, mirrorH, early ? .13 : .19, van ? .045 : .042, early ? '#31454c' : '#ffffff');
        mirrorTrim.rounded(mirrorX, mirrorY, z - .018, width - .009, mirrorH - .009, .04, .019, '#2b383e');
        mirrorTrim.rounded(mirrorX, mirrorY, z - .006, width - .029, mirrorH - .03, .018, .009, '#a2bac1');
    }
    const mirrorBody = mirrorSkin.mesh(), mirrorFrame = mirrorTrim.mesh();
    const beads = new model_geometry_js_1.Batch(), mirrorZ = late ? .165 : early ? .141 : .168;
    for (const [dx,dy,r] of [[-.041,.017,.0038],[.022,-.016,.0047],[.039,.013,.0032],[-.016,-.025,.0028]])
        beads.ball(mirrorX+dx,mirrorY+dy,mirrorZ,r,r*1.44,r*.54,'#cad6d2');
    const drops = beads.mesh();
    drops.name = 'mirror-water-drops';
    drops.visible = false;
    const hingeX = side * (w - vehicle_cabin_js_1.doorHingeInset), hingeZ = c.hingeZ;
    const external = paint.smooth(52).mesh(), surrounding = trim.mesh(), window = glazedMesh(panes, h, H);
    window.name = 'side-window';
    window.add(glassEdge([lb, rb, rt, lt], side));
    for (const m of [external, surrounding, window])
        m.position.set(-hingeX, 0, -hingeZ);
    return {
        create(coat) {
            const pivot = new T.Group();
            pivot.name = side < 0 ? 'driver-door' : 'passenger-door';
            pivot.position.set(hingeX, 0, hingeZ);
            const skin = external.clone();
            skin.material = coat;
            const mirror = new T.Group();
            mirror.name = 'folding-mirror';
            mirror.position.set(mx - hingeX, my, mz - hingeZ);
            const cover = mirrorBody.clone();
            cover.material = coat;
            if (!early)
                mirror.add(cover);
            mirror.add(mirrorFrame.clone());
            mirror.add(drops.clone());
            if (repeater) mirror.add(repeater.clone());
            pivot.add(skin, surrounding.clone(), window.clone(), mirror);
            const strap = new T.Mesh(model_geometry_js_1.box,checkStrapMaterial);
            strap.name = 'door-check-strap';
            strap.position.y = c.sillY + .23;
            strap.visible = false;
            pivot.add(strap);
            return pivot;
        }
    };
}
