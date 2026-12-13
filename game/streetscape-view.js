"use strict";
const T=require('../engine/three.module.min.js');
const {stores,shopAtlas,spruceMap}=require('./streetscape-textures.js');
const {streetscape}=require('./world-layout.js');
const boxShape=new T.BoxGeometry(),faceShape=new T.PlaneGeometry();
const brass='#ffca77',iron='#25383f',cream='#f9e4c5',wood='#ad6840';

// Merge the components of each reusable street model into one indexed mesh.
function model(draw){
    const positions=[],colors=[],uv=[],indices=[];
    const transform=new T.Object3D(),pt=new T.Vector3(),color=new T.Color();
    function piece(shape,x,y,z,w,h,d,tint,yaw,pitch,tile){
        const start=positions.length/3;
        transform.position.set(x,y,z);
        transform.rotation.set(pitch,yaw,0,'YXZ');
        transform.scale.set(w,h,d);
        transform.updateMatrix();
        color.set(tint);
        const [left,top,width,height]=tile||[2016,2016,0,0];
        const a=shape.attributes;
        for(let i=0;i<a.position.count;i++){
            pt.fromBufferAttribute(a.position,i).applyMatrix4(transform.matrix);
            positions.push(pt.x,pt.y,pt.z);
            const ao=.74+Math.min(.26,Math.max(0,pt.y)*.26);
            colors.push(color.r*ao,color.g*ao,color.b*ao);
            uv.push((left+width*a.uv.getX(i))/2048,1-(top+height*(1-a.uv.getY(i)))/2048);
        }
        for(const id of shape.index.array)indices.push(start+id);
    }
    draw((x,y,z,w,h,d,c,rx=0)=>piece(boxShape,x,y,z,w,h,d,c,0,rx),
        (x,y,z,w,h,angle,tile)=>piece(faceShape,x,y,z,w,h,1,'white',angle,0,tile));
    const g=new T.BufferGeometry();
    for(const [name,data,n] of [['position',positions,3],['color',colors,3],['uv',uv,2]])
        g.setAttribute(name,new T.Float32BufferAttribute(data,n));
    g.setIndex(indices);g.computeVertexNormals();
    return g;
}
function kiosk(i) {
    const [,,base,trim]=stores[i];
    const canopy=i===0||i===3, kioskCafe=i===2;
    return model((box,face)=>{
        box(0,.055,0,8.02,.15,4.85,'#7b8183');
        box(0,-.03,1.04,9.88,.071,6.85,'#7f8180');
        for(let k=-4;k<=4;k++)box(k,.007,3.4,.018,.005,2.05,'#484d50');
        for(const v of [3.25,4.26])box(0,.007,v,9.85,.005,.018,'#484d50');
        box(0,1.91,0,7.8,3.58,4.6,base);
        box(0,.26,0,7.85,.25,4.7,iron);
        face(0,1.96,2.31,7.66,3.39,0,[i%2*1024+3,Math.floor(i/2)*480+3,1018,474]);
        box(0,3.72,0,8.18,.22,4.96,iron);
        box(0,3.85,0,8.04,.092,4.83,'#aabbbf');
        for(const side of [-1,1]){
            box(side*3.83,1.94,2.34,.115,3.57,.1,cream);
            for(let k=0;k<9;k++)box(side*3.914,1.95,-2+k*.5,.07,3.43,.06,iron);
            box(side*3.976,2.9,0,.06,.32,4.68,trim);
            box(side*3.91,2.5,2.25,.17,.13,1.25,iron);
            box(side*3.9,3.08,2.71,.16,1.10,.12,iron);
        }
        if(!canopy){
            box(0,2.84,2.84,8.1,.18,1.22,base);
            box(0,2.85,3.462,8.1,.098,.04,trim);
            for(const x of [-3.6,-2.5,-1.4,-.3,.8,1.9,3])box(x,2.735,3.36,.14,.05,.14,brass);
            if(kioskCafe){
                for(let n=0;n<2;n++)box(0,4.11,n?-.94:.94,8.22,.14,2.64,iron,n?-.27:.27);
                box(2.53,4.27,-.4,.51,1.22,.54,'#8c5346');
                box(2.53,4.94,-.4,.62,.14,.65,iron);
            }
        }else for(let k=0;k<19;k++){
            const x=(k-9)*.407,c=k%2?cream:base;
            box(x,2.81,2.77,.408,.072,1.11,c,.31);
            box(x,2.57,3.288,.408,.185,.056,c);
        }
        box(-1.05,.73,2.41,5.36,.092,.28,wood);
        box(-1.02,2.65,2.45,5.24,.045,.085,brass);
        box(2.92,.13,2.56,1.64,.078,.68,iron);
        for(const x of [-2.55,.5])box(x,3.59,2.42,.84,.07,.19,'#ffe7b3');
    });
}
function housing(i) {
    const h=i%2?16.1:12.9,base=['#ac694b','#628187','#b99a73'][i%3];
    const tile=[(i%3)*656+3,1459+(i%2?0:112),650,i%2?554:442];
    return model((box,face)=>{
        box(0,h/2,0,19,h,11,base);
        for(const s of [-1,1]){
            face(0,h/2+.23,5.515*s,18.98,h-.65,s===1?0:Math.PI,tile);
            face(9.515*s,h/2+.23,0,10.98,h-.65,s*Math.PI/2,[...tile.slice(0,2),324,tile[3]]);
            box(s*7,h+.65,.45,1.12,1.31,1.34,iron);
            box(s*7,h+1.34,.45,1.32,.16,1.55,cream);
            box(s*3.15,h*.5,5.57,.14,h,.15,iron);
            for(let k=1;k<4+i%2;k++){
                box(s*4.76,3.08*k+.92,5.96,3.23,.19,1.01,'#666769');
                box(s*4.76,3.08*k+1.46,6.41,3.16,.92,.095,i%2?'#597782':'#975341');
                box(s*4.76,3.08*k+1.96,6.41,3.25,.09,.12,cream);
            }
        }
        box(0,.29,0,19.23,.58,11.22,'#6e7377');
        box(0,h+.14,0,19.52,.34,11.53,iron);
        box(0,h+.36,0,19.48,.13,11.51,'#aab4bb');
        box(-2,h+.95,0,4.07,1.64,3.42,base);
        box(-2,h+1.77,0,4.38,.19,3.75,iron);
        box(0,1.3,5.62,2.7,2.6,.18,iron);
        box(0,2.65,5.97,3.33,.23,1.3,base);
        box(0,2.43,5.74,1.65,.19,.073,brass);
    });
}
function furniture(kind){
    return model(box=>{
        if(kind==='bench'){
            for(const s of [-1,1]){
                box(.87*s,.23,0,.10,.48,.63,iron);
                box(.87*s,.67,-.29,.068,.66,.07,iron,-.13);
            }
            for(let i=0;i<3;i++){
                box(0,.486,i*.18-.09,2.4,.083,.152,wood);
                box(0,.662+i*.145,-.215-i*.019,2.4,.119,.075,wood,-.13);
            }
        }else{
            box(0,.245,0,2.14,.49,1.24,'#7a6a5d');
            box(0,.485,0,2.24,.11,1.3,cream);
            box(0,.546,0,2.07,.053,1.17,'#524543');
            for(let i=-2;i<=2;i++)box(i*.384,.657,0,.392,.27+Math.cos(i)*.12,.92,i%2?'#395a4f':'#456554');
        }
    });
}
function trees(){
    return model((box,face)=>{
        for(let i=0;i<4;i++)face(0,3.94,0,4.25,7.98,Math.PI*i/4,[0,0,2048,2048]);
    });
}
function contactMap(){
    const c=document.createElement('canvas');c.width=c.height=96;
    const ctx=c.getContext('2d'),g=ctx.createRadialGradient(48,48,0,48,48,48);
    g.addColorStop(0,'rgba(17,31,48,.72)');g.addColorStop(.57,'rgba(22,29,41,.34)');g.addColorStop(1,'rgba(32,39,54,0)');
    ctx.fillStyle=g;ctx.fillRect(0,0,96,96);
    return new T.CanvasTexture(c);
}
function addStreetscape(scene) {
    const atlas=shopAtlas(),models=new Map(),cells=new Map(),m=new T.Object3D();
    const solid=new T.MeshLambertMaterial({map:atlas,vertexColors:true});
    const twilight={value:0};
    solid.onBeforeCompile=shader=>{
        shader.uniforms.shopNight=twilight;
        shader.fragmentShader='uniform float shopNight;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>',
            '#include <emissivemap_fragment>\n'+
            'float warmGlass = smoothstep(.18,.67,diffuseColor.r) * (1.-step(.963,vMapUv.x)*step(vMapUv.y,.034));\n'+
            'totalEmissiveRadiance += shopNight * warmGlass * diffuseColor.rgb * vec3(.88,.65,.39);');
    };
    const summer=spruceMap(false),winter=spruceMap(true);
    const needles=new T.MeshLambertMaterial({map:winter,alphaTest:.38,side:T.DoubleSide});
    const shade=new T.MeshBasicMaterial({map:contactMap(),transparent:true,depthWrite:false});
    function add(name,geometry,mat,n){
        const mesh=new T.InstancedMesh(geometry,mat,n);
        mesh.name='Улицы · '+name;
        mesh.userData.dynamicScenery=true;
        mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
        mesh.frustumCulled=false;
        mesh.castShadow=mesh.receiveShadow=mat===solid;
        mesh.count=0;
        scene.add(mesh);
        models.set(name,mesh);
        return mesh;
    }
    const contact=add('Тени',new T.PlaneGeometry().rotateX(-Math.PI/2),shade,512);
    const pine=add('Ели',trees(),needles,512);
    pine.castShadow=true;
    const trunk=add('Стволы',model(box=>box(0,1.9,0,.32,3.88,.32,'#654332')),solid,512);
    const benches=add('Скамейки',furniture('bench'),solid,128);
    const planters=add('Цветники',furniture('planter'),solid,128);
    const shops=stores.map(([name],i)=>add(name,kiosk(i),solid,64));
    const blocks=stores.map((_,i)=>add('Дом '+i,housing(i),solid,64));
    for(const o of streetscape){
        const key=Math.floor(o.x/96)*100+Math.floor(o.z/96);
        if(!cells.has(key))cells.set(key,[]);
        const mesh=o.kind==='pine'?pine:o.kind==='block'?blocks[o.style]:o.kind==='shop'?shops[o.style]:o.kind==='bench'?benches:planters;
        m.position.set(o.x,0,o.z);m.rotation.y=o.yaw+o.style*(mesh===pine?.91:0);m.scale.setScalar(o.scale);m.updateMatrix();
        const object=m.matrix.clone();
        m.rotation.y=0;m.position.y=.013;
        m.scale.set(mesh===pine?6*o.scale:o.w*1.91+1,1,mesh===pine?5.4*o.scale:o.d*1.89+1);m.updateMatrix();
        cells.get(key).push({o,mesh,object,shadow:m.matrix.clone()});
    }
    const frustum=new T.Frustum(),pv=new T.Matrix4(),sphere=new T.Sphere();
    function emit(mesh,matrix) {
        if(mesh.count<mesh.instanceMatrix.count)mesh.setMatrixAt(mesh.count++,matrix);
    }
    return function cull(camera,quality,season,daylight) {
        twilight.value=1-T.MathUtils.smoothstep(daylight??1,.04,.89);
        needles.map=season==='winter'||!season?winter:summer;
        for(const mesh of models.values())mesh.count=0;
        frustum.setFromProjectionMatrix(pv.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
        const {x,z}=camera.position,range=quality===0?142:quality===1?191:247;
        for(let i=Math.floor((x-range)/96);i<=Math.floor((x+range)/96);i++)
            for(let j=Math.floor((z-range)/96);j<=Math.floor((z+range)/96);j++){
                const entries=cells.get(i*100+j);
                if(!entries)continue;
                for(const {o,mesh,object,shadow} of entries){
                    const d=(x-o.x)**2+(z-o.z)**2;
                    if(d>range*range||d>102**2&&o.h<2||d>175**2&&o.kind==='shop')continue;
                    sphere.center.set(o.x,o.h*.5,o.z);
                    sphere.radius=o.h*.71+Math.max(o.w,o.d)*.5+1;
                    if(d>38*38&&!frustum.intersectsSphere(sphere))continue;
                    emit(mesh,object);
                    if(mesh===pine)emit(trunk,object);
                    if(d<117*117)emit(contact,shadow);
                }
            }
        for(const mesh of models.values()){
            mesh.visible=mesh.count>0;
            if(!mesh.visible)continue;
            mesh.instanceMatrix.clearUpdateRanges();
            mesh.instanceMatrix.addUpdateRange(0,mesh.count*16);
            mesh.instanceMatrix.needsUpdate=true;
        }
    };
}
exports.addStreetscape=addStreetscape;
