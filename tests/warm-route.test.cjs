const test=require('node:test');
const assert=require('node:assert/strict');
const {Simulation}=require('../game/sim');
const {CityCareer,stops}=require('../game/city-career');
const {isBlocked}=require('../game/world-layout');
const {warmRoute}=require('../game/warm-route');
const {execFileSync}=require('node:child_process');

test('Kanalnaya export follows the city and all serving windows are reachable',()=>{
    execFileSync(process.execPath,[require.resolve('../scripts/export-kontur.mjs'),'--check']);
    assert.equal(stops.length,5);
    for(const p of warmRoute.route)assert.ok(!isBlocked(p.x,p.z,.4));
});
test('restoring a checkpoint neither chills nor reheats a delivery',()=>{
    const sim=new Simulation();
    sim.home.avatar=null;
    const life=new CityCareer({},1065,sim.money);
    life.start('warm',sim);
    Object.assign(sim.hero,{...life.point,speed:0});
    life.step(sim,1110);
    life.updateDeliveryTime(1116);
    const saved=new CityCareer(life.save(),1116,sim.money);
    saved.updateDeliveryTime(1065);
    assert.equal(saved.hotMinutesLeft(1065),9);
    saved.updateDeliveryTime(1080);
    saved.updateDeliveryTime(1065);
    assert.equal(saved.hotMinutesLeft(1065),0);
    assert.equal(saved.hotMinutesLeft(1110),0);
});
for(const delay of [14,15,60]){
    test('warm delivery after '+delay+' minutes, including reload and midnight',()=>{
        const sim=new Simulation();
        sim.home.avatar=null;
        const base=sim.money, start=1436;
        let life=new CityCareer({},start,base);
        assert.ok(life.start('warm',sim));
        const arrive=()=>Object.assign(sim.hero,{...life.point,speed:0});
        arrive();
        sim.hero.x+=3;
        assert.equal(life.action(sim),null);
        arrive();
        sim.driven='fleet-mayak';
        assert.equal(life.action(sim),null);
        sim.driven=null;
        assert.ok(life.step(sim,start));
        assert.equal(life.step(sim,start),undefined);
        life=new CityCareer(life.save(),start+2,base);
        arrive();
        assert.ok(life.step(sim,start+3));
        arrive();
        const amount=delay<15?410:320;
        assert.equal(life.goal(sim,start+delay).reward,amount);
        assert.ok(life.step(sim,start+delay).done);
        assert.equal(life.step(sim,start+delay),undefined);
        assert.equal(sim.money,base+amount);
        assert.equal(life.counts.warm,1);
        assert.equal(life.trust('inna'),1);
    });
}
