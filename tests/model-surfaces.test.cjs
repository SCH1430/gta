const {test}=require('node:test');
const assert=require('node:assert/strict');
const T=require('../engine/three.module.min.js');
const {Batch}=require('../game/model-geometry.js');
const {roundedBlock,groundShade}=require('../game/model-surfaces.js');
const {Batches}=require('../game/world-batch.js');
const {specs}=require('../game/vehicle-cabin.js');
const {createVehicle}=require('../game/model-cars.js');

test('fillets keep nominal vehicle dimensions and unit normals for small and large parts',()=>{
    for (const [w,h,d,r,n] of [[.199,.127,.19,.042,5],[2.4,1.1,10.45,.17,3],[.014,.32,.088,.023,5]]) {
        const geometry=roundedBlock(w,h,d,r,n);
        geometry.computeBoundingBox();
        const size=geometry.boundingBox.getSize(new T.Vector3());
        assert.ok(size.distanceTo(new T.Vector3(w,h,d))<1e-6);
        const {normal}=geometry.attributes;
        for(let i=0;i<normal.count;i++)
            assert.ok(Math.abs(new T.Vector3().fromBufferAttribute(normal,i).length()-1)<1e-6);
    }
});

test('panel smoothing preserves hard seams and separate face colours',()=>{
    const batch=new Batch(),a=[0,0,0],b=[1,0,0];
    batch.tri(a,b,[1,1,0],'#ffffff');
    batch.tri(a,b,[1,1,.4],'#ff0000');
    batch.tri(a,b,[1,0,1],'#000000');
    const before=batch.cols.slice();
    batch.smooth(42);
    assert.deepEqual(batch.norm.slice(0,3),batch.norm.slice(9,12));
    assert.ok(batch.norm[1]<-.1);
    assert.equal(batch.norm[19],-1);
    assert.equal(batch.norm[20],0);
    assert.deepEqual(batch.cols,before);
});

test('rail body profiles are centered, instanced and do not change the footprint',()=>{
    const root=new T.Group(),b=new Batches(root);
    for (const shape of ['coach','panel','casing','dome','tank'])
        for(let i=0;i<3;i++) b.piece(shape,i,1,2,2,1,10,'#384854');
    b.flush();
    assert.equal(root.children.length,5);
    for (const mesh of root.children) {
        assert.equal(mesh.count,3);
        mesh.computeBoundingBox();
        assert.ok(mesh.boundingBox.getSize(new T.Vector3()).distanceTo(new T.Vector3(4,1,10))<1e-5);
    }
});

test('every car shares a feathered ground contact outside the suspension',()=>{
    const shared=groundShade(1,2);
    for (const [kind,s] of Object.entries(specs)) {
        const vehicle=createVehicle(kind);
        const shade=vehicle.root.getObjectByName('underbody-shadow');
        assert.equal(shade.material,shared.material,kind);
        const expected=kind==='motorcycle'?3:5;
        assert.equal(shade.geometry.attributes.position.count,expected*4,kind);
        const duplicate=createVehicle(kind);
        assert.equal(shade.geometry,duplicate.root.getObjectByName('underbody-shadow').geometry,kind);
        duplicate.dispose();
        assert.equal(shade.position.z,(s.front+s.rear)/2);
        assert.ok(shade.scale.z>s.rear-s.front);
        assert.ok(!vehicle.root.getObjectByName('sprung-chassis').getObjectByName(shade.name));
        assert.equal(shade.material.depthWrite,false);
        vehicle.dispose();
    }
});

test('route 77 has separate van trim on the moving door at both LODs',()=>{
    const shuttle=createVehicle('van','#f1c347',false,'fleet-shuttle');
    const freight=createVehicle('van','#f1c347',false,'service-van');
    for(const prefix of ['','low-']) {
        const door=shuttle.root.getObjectByName(prefix+'cargo-sliding-door');
        assert.ok(door.getObjectByName(prefix+'shuttle-door-window'));
        assert.ok(shuttle.root.getObjectByName(prefix+'shuttle-route-77'));
        assert.ok(!freight.root.getObjectByName(prefix+'shuttle-route-77'));
    }
    shuttle.dispose();
    freight.dispose();
});
