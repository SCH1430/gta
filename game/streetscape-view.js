"use strict";
const T=require('../engine/three.module.min.js');
const {shopAtlas}=require('./streetscape-textures.js');
const {model,buildingMesh}=require('./streetscape-buildings.js');
const {designFor}=require('./streetscape-design.js');
const {streetscape}=require('./world-layout.js');
const {streetTrees}=require('./avenue-trees.js');
const iron='#25383f',cream='#f9e4c5',wood='#ad6840';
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
    const twilight={value:0},frost={value:0};
    solid.onBeforeCompile=shader=>{
        shader.uniforms.shopNight=twilight;
        shader.uniforms.roofSnow=frost;
        shader.vertexShader='attribute vec2 surface; varying vec2 vSurface;\n'+shader.vertexShader.replace('#include <begin_vertex>',
            '#include <begin_vertex>\n vSurface=surface;');
        shader.fragmentShader='uniform float shopNight; uniform float roofSnow; varying vec2 vSurface;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>',`
            #include <emissivemap_fragment>
            float warmGlass = smoothstep(.12,.56,diffuseColor.r) * vSurface.x + 1.8*(1.-diffuseColor.a);
            totalEmissiveRadiance += shopNight * warmGlass * diffuseColor.rgb * vec3(.93,.81,.62);
            diffuseColor.rgb=mix(diffuseColor.rgb, vec3(.73,.80,.86), roofSnow * vSurface.y);`);
    };
    const trees=streetTrees();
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
    const treeMeshes=trees.types.map(({geometry,material},i)=>{
        const mesh=add('Деревья '+i,geometry,material,512);
        mesh.castShadow=true;
        return mesh;
    });
    const benches=add('Скамейки',furniture('bench'),solid,128);
    const planters=add('Цветники',furniture('planter'),solid,128);
    // Only build templates that have a real address. A visible template costs one draw.
    function instance(o) {
        if(o.kind==='pine')return treeMeshes[trees.index(o)];
        if(o.kind==='bench')return benches;
        if(o.kind==='planter')return planters;
        const design=designFor(o);
        return models.get(design.key)||add(design.key,buildingMesh(design),solid,64);
    }
    for(const o of streetscape){
        const key=Math.floor(o.x/96)*100+Math.floor(o.z/96);
        if(!cells.has(key))cells.set(key,[]);
        const mesh=instance(o),isTree=o.kind==='pine';
        m.position.set(o.x,0,o.z);m.rotation.y=o.yaw+o.style*(isTree?.91:0);m.scale.setScalar(o.scale);m.updateMatrix();
        const object=m.matrix.clone();
        m.rotation.y=0;m.position.y=.013;
        m.scale.set(isTree?6*o.scale:o.w*1.91+1,1,isTree?5.4*o.scale:o.d*1.89+1);m.updateMatrix();
        cells.get(key).push({o,mesh,object,shadow:m.matrix.clone()});
    }
    const frustum=new T.Frustum(),pv=new T.Matrix4(),sphere=new T.Sphere();
    function emit(mesh,matrix) {
        if(mesh.count<mesh.instanceMatrix.count)mesh.setMatrixAt(mesh.count++,matrix);
    }
    return function cull(camera,quality,season,daylight) {
        twilight.value=1-T.MathUtils.smoothstep(daylight??1,.04,.89);
        frost.value=season==='winter'||!season?1:0;
        trees.season(season||'winter');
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
