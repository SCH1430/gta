"use strict";
const T=require('../engine/three.module.min.js');
const {streetTrees,groundHeight}=require('./world-layout.js');
const {instances}=require('./city-atmosphere.js');
const {stops}=require('./city-career.js');
const palette={
    winter:['#ffffff','#ffffff'],
    spring:['#95ad64','#b4cb73'],
    summer:['#526f39','#62884a'],
    autumn:['#a98853','#d28638']
};
function addSeasonalGround(material,tint,verge){
    const previous=material.onBeforeCompile;
    material.onBeforeCompile=function(shader,renderer){
        previous.call(this,shader,renderer);
        shader.uniforms.seasonTint=tint;
        if(verge){
            shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',
                '#include <map_fragment>\n'+
                'vec2 soil = vMapUv*vec2(2176.,1792.);\n'+
                'float variation=.04*sin(soil.x*2.6+sin(soil.y*3.))+.06*sin(soil.y*9.7+sin(soil.x*13.));\n'+
                'diffuseColor.rgb*=1.+variation;');
        }
        shader.fragmentShader='uniform vec3 seasonTint;\n'+shader.fragmentShader.replace('#include <color_fragment>',
            '#include <color_fragment>\n float seasonSnow='+ (verge?'smoothstep(.043,.19,min(diffuseColor.r,diffuseColor.b))':'smoothstep(.13,.38,min(diffuseColor.r,diffuseColor.b))')+'; diffuseColor.rgb*=mix(vec3(1.),seasonTint,seasonSnow);');
    };
    material.customProgramCacheKey=()=> 'season-ground-v2-'+Number(verge)+'-'+previous.toString().length;
}
function seasonView(parent,ground){
    const tint={value:new T.Color(0xffffff)},done=new Set();
    parent.traverse(m=>{
        if(!m.isMesh||!m.material?.map||done.has(m.material))return;
        if(m===ground||m.userData.groundSurface||m.name==='Промышленный район — покрытие и лёд'){
            done.add(m.material);addSeasonalGround(m.material,tint,m.name==='Снежное покрытие округа');
        }
    });
    const crowns=instances(parent,'Кроны вдоль улиц',new T.IcosahedronGeometry(1,1),
        new T.MeshLambertMaterial({flatShading:true}),streetTrees.length*13);
    const leaves=instances(parent,'Листопад',new T.PlaneGeometry(.14,.084),new T.MeshLambertMaterial({color:0xe49947,side:T.DoubleSide}),96);
    const pose=new T.Object3D(),c=new T.Color();
    function add(m,x,y,z,w,h,d,a,color){
        pose.position.set(x,y,z);pose.scale.set(w,h,d);pose.rotation.set(a*.17,a,a*.29);
        pose.updateMatrix();m.setMatrixAt(m.count,pose.matrix);
        if(color)m.setColorAt(m.count,color);
        m.count++;
    }
    const improvements=[1,2,3].map(n=>instances(parent,'Остановки №77 · '+n,new T.BoxGeometry(),new T.MeshLambertMaterial(),70));
    // Offset the shelters from the carriageway.
    stops.forEach(({x,z},i)=>{
        const a=i===2||i===4;
        x+=a?(i===2?6:-6):0;
        z+=a?0:i===3?-6:6;
        const y=groundHeight(x,z);
        function box(stage,dx,dy,dz,w,h,d,color){
            add(improvements[stage-1],x+(a?dz:dx),y+dy,z+(a?dx:dz),a?d:w,h,a?w:d,0,c.set(color));
        }
        box(1,-1.3,1.42,0,.08,2.84,.08,'#627379');
        box(1,-1.3,2.53,0,.65,.62,.12,'#2d708f');
        for(const t of [-.12,.12]){
            box(1,-1.3+t,2.69,0,.16,.042,.136,'#e5f4ff');
            box(1,-1.26+t,2.53,0,.045,.32,.136,'#e5f4ff');
        }
        box(2,1.27,1.28,0,.08,2.56,.08,'#536975');
        box(2,0,2.85,0,3.68,.10,1.54,'#478585');
        box(2,0,2.77,0,1.98,.055,.15,'#ffebbb');
        box(2,1.27,2.61,0,.08,.42,.08,'#536975');
        box(3,2.38,.24,0,1.07,.47,.59,'#a0694f');
        for(let j=0;j<6;j++)box(3,2.0+.15*j,.52+.08*Math.sin(j),0,.12,.28,.43,j%2?'#778d58':'#52865e');
    });
    const lamps=instances(parent,'Свет остановок',new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({color:0xffdeb0,transparent:true,depthWrite:false,opacity:.13}),5);
    const foliage=Array.from({length:streetTrees.length*13},(_,i)=>{
        const [x,z]=streetTrees[Math.floor(i/13)],a=i*2.4,r=.25+1.14*(i%13)/13;
        return [x+r*Math.cos(a),groundHeight(x,z)+4.94-.82*r+Math.sin(i*6.8)*.44,z+r*Math.sin(a)];
    });
    let last;
    return (time,weather={},stage=0,quality=2)=>{
        const name=weather.season??'winter';
        const [soil,leaf]=palette[name]??palette.winter;
        if(last!==name){
            last=name;tint.value.set(soil);
            crowns.count=0;
            const scale=name==='spring'?.78:name==='summer'?1:.88;
            foliage.forEach(([x,y,z],i)=>{
                const size=scale*(1+.17*Math.sin(i*16.31));
                add(crowns,x,y,z,size*.93,size,size*.88,i*.58,c.set(leaf).offsetHSL(Math.sin(i)*.037,0,Math.cos(i*4)*.054));
            });
            crowns.instanceMatrix.needsUpdate=true;
            if(crowns.instanceColor)crowns.instanceColor.needsUpdate=true;
        }
        crowns.visible=name!=='winter';
        leaves.visible=name==='autumn'&&quality>0;
        if(leaves.visible){
            leaves.count=0;
            for(let i=0;i<96;i++){
                const [x,z]=streetTrees[i%streetTrees.length],p=(time*.137+i*.729)%1;
                add(leaves,x+Math.sin(time+i)+p*(weather.gustX??0)*4,groundHeight(x,z)+4.12*(1-p),z+.9*Math.cos(i+time*.44),1,1,1,i+time*1.8);
            }
            leaves.instanceMatrix.needsUpdate=true;
        }
        improvements.forEach((m,i)=>m.visible=stage>i);
        lamps.visible=stage>=2&&weather.daylight<.65;
        if(lamps.visible){
            lamps.count=0;
            stops.forEach(({x,z},i)=>{
                x+=i===2?6:i===4?-6:0;z+=i===2||i===4?0:i===3?-6:6;
                pose.position.set(x,groundHeight(x,z)+.034,z);
                pose.scale.set(2.52,1.54,1);pose.rotation.set(-Math.PI/2,0,0);
                pose.updateMatrix();lamps.setMatrixAt(lamps.count++,pose.matrix);
            });
            lamps.instanceMatrix.needsUpdate=true;
        }
    };
}
module.exports={seasonView};
