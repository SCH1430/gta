"use strict";
const T = require('../engine/three.module.min.js');
const { apartments,groundHeight } = require('./world-layout.js');

function mask(kind) {
    const side=64, pixels=new Uint8Array(side*side*4);
    for(let i=0;i<side*side;i++){
        const x=((i%side)+.5)/32-1,y=(Math.floor(i/side)+.5)/32-1;
        const head=Math.hypot(x/.32,(y-.50)/.32);
        const shoulder=Math.hypot(x/.72,(y+.64)/.86);
        const a=kind==='resident' ? 1-T.MathUtils.smoothstep(Math.min(head,shoulder),.87,1.12) :
            Math.max(0,1-x*x-y*y)**2*(.82+.17*Math.sin(12*x+3*Math.sin(7*y)));
        pixels.set([255,255,255,Math.round(a*255)],4*i);
    }
    const m=new T.DataTexture(pixels,side,side);
    m.minFilter=m.magFilter=T.LinearFilter;
    m.needsUpdate=true;
    return m;
}
function instances(scene,name,geometry,material,size) {
    const mesh=new T.InstancedMesh(geometry,material,size);
    mesh.name=name;
    mesh.count=0; mesh.frustumCulled=false;
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    scene.add(mesh);
    return mesh;
}
function createCityAtmosphere(scene,flats,b) {
    const vapour=instances(scene,'Пар над дворами',new T.PlaneGeometry(1,1),
        new T.MeshBasicMaterial({map:mask('steam'),transparent:true,opacity:.32,color:'#d1e2ec',depthWrite:false}),96);
    const residents=instances(scene,'Силуэты за шторами',new T.PlaneGeometry(1,1),
        new T.MeshBasicMaterial({map:mask('resident'),color:'#351f24',transparent:true,depthWrite:false}),64);
    residents.renderOrder=3;
    const vents=[];
    const banks=instances(scene,'Снежные наносы',new T.SphereGeometry(1,10,6),
        new T.MeshLambertMaterial({color:'#dbe2e6'}),apartments.length*18);
    const pose=new T.Object3D(), tint=new T.Color();
    function add(mesh,x,y,z,w,h,d,yaw=0) {
        pose.position.set(x,y,z);
        pose.scale.set(w,h,d);
        pose.rotation.set(0,yaw,0);
        pose.updateMatrix();
        mesh.setMatrixAt(mesh.count++,pose.matrix);
    }
    for(const {x,z,h,d,w,id} of apartments) {
        vents.push({x:x-w*.28,y:h+.82,z:z-2});
        const vx=x-w*.36,vz=z-d*.5-.72;
        b.box(vx,.013,vz,.82,.024,.49,'#46505a');
        for(let i=-3;i<=3;i++)b.box(vx+i*.11,.031,vz,.04,.013,.47,'#79878e');
        if(id%2) vents.push({x:vx,z:vz,y:.04});
        // Spalled render and old repairs below the first row of windows.
        for(let k=0;k<8;k++) {
            const px=x+w*(.44*Math.sin(31*k+id));
            b.box(px,.34+.13*Math.sin(k),z-d*.5-.079,.27+.1*(k%5),.09+.08*(k%4),.019,
                ['#616975','#79808a','#8c8b87'][k%3]);
        }
        for(let side of [-1,1])for(let j=0;j<9;j++){
            const f=.5+.5*Math.sin(j*3.3+id*5+side);
            const bx=x+side*(w/2+.06),bz=z+d*(j-4)/9;
            add(banks,bx,groundHeight(bx,bz)-.07,bz,.29+f*.35,.17+f*.36,d/12,side*f*.19);
            banks.setColorAt(banks.count-1,tint.setScalar(.68+f*.25));
        }
    }
    banks.computeBoundingSphere();
    banks.frustumCulled=true;
    return function update(t,viewer,daylight,conditions={},tier=2) {
        banks.visible=conditions.season===undefined || conditions.season==='winter';
        residents.count=vapour.count=0;
        if(daylight<.9 && tier>0) {
            residents.material.opacity=.66*(1-daylight);
            for(const p of flats) {
                if(residents.count>=64 || (viewer.z-p.z)*p.face<0 || Math.hypot(viewer.x-p.x,viewer.z-p.z)>75) continue;
                const phase=(t*.065+p.seed)%1;
                if(phase>.44) continue;
                add(residents,p.x+p.w*.56*(phase/.44-.5),p.y-.12*p.h,p.z+.018*p.face,
                    p.h*.47,p.h*.69,1,p.face<0?Math.PI:0);
            }
        }
        const cold=1-T.MathUtils.smoothstep(conditions.temperature??0,1,13);
        vapour.material.opacity=.26*cold;
        for(let k=0;k<vents.length && cold>0 && tier>0 && vapour.count<88;k++){
            const v=vents[k];
            if(Math.hypot(v.x-viewer.x,v.z-viewer.z)>85) continue;
            for(let j=0;j<6;j++){
                const a=(t*.25+j/6+k*.13)%1, s=.16+1.35*a;
                const dx=v.x+(conditions.gustX??.2)*a*a*5+.14*Math.sin(t+k+j);
                const dz=v.z+(conditions.gustZ??.1)*a*a*4;
                add(vapour,dx,v.y+3.4*a,dz,s,s*1.48,1,Math.atan2(viewer.x-dx,viewer.z-dz));
                vapour.setColorAt(vapour.count-1,tint.setScalar(Math.sin(Math.PI*a)**.8));
            }
        }
        for(const mesh of [residents,vapour]){
            mesh.visible=mesh.count>0;
            if(mesh.visible) mesh.instanceMatrix.needsUpdate=true;
            if(mesh.instanceColor) mesh.instanceColor.needsUpdate=true;
        }
    };
}
module.exports={createCityAtmosphere,mask,instances};
