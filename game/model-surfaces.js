"use strict";
const T = require("../engine/three.module.min.js");

// Preserve the exact outside dimensions. The inner two rings keep the broad faces flat.
function roundedBlock(w, h, d, radius, segments = 3) {
    const geom = new T.BoxGeometry(1,1,1,segments,segments,segments);
    const {position, normal} = geom.attributes;
    const p = new T.Vector3(), axis = new T.Vector3(), inner = new T.Vector3();
    const half = new T.Vector3(w/2,h/2,d/2);
    const r = Math.min(radius,half.x*.96,half.y*.96,half.z*.96);
    const edge = v => Math.sign(v)*Math.max(0,(2*Math.abs(v)*segments-1.00001)/(segments-1));
    for (let j=0; j<position.count; j++) {
        p.fromBufferAttribute(position,j);
        axis.set(edge(p.x),edge(p.y),edge(p.z)).normalize();
        inner.set(Math.sign(p.x)*(half.x-r),Math.sign(p.y)*(half.y-r),Math.sign(p.z)*(half.z-r));
        p.copy(inner).addScaledVector(axis,r);
        position.setXYZ(j,p.x,p.y,p.z);
        normal.setXYZ(j,axis.x,axis.y,axis.z);
    }
    return geom;
}

// Each panel is a triangle soup with separate paint colours. Share illumination only
// along shallow bends. Repeated triangle corners must not bias the direction.
function blendFacets(batch, degrees) {
    const groups = new Map(), cutoff = Math.cos(degrees*Math.PI/180);
    const {pos, norm} = batch;
    for (let i=0; i<pos.length; i+=3) {
        const key = Math.round(pos[i]*1e5)+','+Math.round(pos[i+1]*1e5)+','+Math.round(pos[i+2]*1e5);
        let group = groups.get(key);
        if (!group) groups.set(key,group=[]);
        const direction = new T.Vector3().fromArray(norm,i);
        let plane = group.find(f=>f.direction.dot(direction)>.999995);
        if (!plane) group.push(plane={direction, corners:[]});
        plane.corners.push(i);
    }
    const sum = new T.Vector3();
    for (const group of groups.values()) {
        if (group.length<2) continue;
        for (const {direction,corners} of group) {
            sum.copy(direction);
            for (const other of group) {
                if (other.direction!==direction && direction.dot(other.direction)>cutoff)
                    sum.add(other.direction);
            }
            sum.normalize();
            for (const i of corners) sum.toArray(norm,i);
        }
    }
    return batch;
}

let footprint, shade;
const contactGeometry=new WeakMap();
function tyreContact(spec,width,length,center) {
    if(contactGeometry.has(spec))return contactGeometry.get(spec);
    // All contact patches use the same feathered texture in one transparent draw.
    const geometry=new T.BufferGeometry(),pos=[],uv=[],ix=[];
    function patch(x,z,w,d){
        const base=pos.length/3;
        pos.push(x-w,0,z-d,x-w,0,z+d,x+w,0,z+d,x+w,0,z-d);
        uv.push(0,1,0,0,1,0,1,1);
        ix.push(base,base+1,base+2,base,base+2,base+3);
    }
    patch(0,0,.5,.5);
    const bike=spec.w<.5;
    for(const z of [spec.fw,spec.rw])for(const x of bike?[0]:[-spec.w+.073,spec.w-.073])
        patch(x/width,(z-center)/length,(bike?.154:.254)/width,spec.r*1.06/length);
    geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    geometry.setIndex(ix);
    contactGeometry.set(spec,geometry);
    return geometry;
}
function groundShade(width,length,center=0,spec) {
    if (!footprint) {
        footprint = new T.PlaneGeometry(1,1).rotateX(-Math.PI/2);
        const size=64, data=new Uint8Array(size*size*4);
        for (let i=0; i<size*size; i++) {
            const x=(i%size+.5)*2/size-1, z=(Math.floor(i/size)+.5)*2/size-1;
            const dist=(x**4+z**4)**.25;
            data.set([255,255,255,Math.round(255*(1-T.MathUtils.smoothstep(dist,.32,1)))],i*4);
        }
        const map=new T.DataTexture(data,size,size);
        map.magFilter=map.minFilter=T.LinearFilter;
        map.needsUpdate=true;
        shade=new T.MeshBasicMaterial({map, color:0x11191d,transparent:true,opacity:.61,
            polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,depthWrite:false});
    }
    const shape=spec ? tyreContact(spec,width*1.48,length*1.26,center) : footprint;
    const mesh=new T.Mesh(shape,shade);
    mesh.name='underbody-shadow';
    mesh.position.set(0,.019,center);
    mesh.scale.set(width*1.48,1,length*1.26);
    return mesh;
}
exports.roundedBlock=roundedBlock;
exports.blendFacets=blendFacets;
exports.groundShade=groundShade;
