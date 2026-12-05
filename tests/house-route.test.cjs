const { test } = require('node:test');
const assert = require('node:assert/strict');
const { houseFloor, housePlan, houseRoom, houseSpawn, houseSteps, houseUpper, moveInHouse } = require('../game/house-layout.js');

test('the apartment route clears the stair rails, door frames and furniture in both directions', () => {
    let p = { ...houseSpawn };
    const route = [[p.x,p.z], [p.x,housePlan.apartment.z], [4.45,housePlan.apartment.z],
        [4.45,-1.6], [6.10,-1.6], [6.10,.05], [8.60,.05], [9.10,2.30]];
    function walkTo([x,z]) {
        const count = Math.ceil(Math.hypot(x-p.x,z-p.z)/.09);
        for (let step=count; step>0; step--) {
            const level = houseFloor(p.x,p.z);
            p = moveInHouse(p.x,p.z,(x-p.x)/step,(z-p.z)/step,.31,level);
            assert.ok(Math.abs(houseFloor(p.x,p.z)-level) <= houseUpper/houseSteps.count+1e-6);
        }
        assert.ok(Math.hypot(p.x-x,p.z-z)<.005, 'clear approach to '+x+', '+z);
    }
    route.slice(1).forEach(walkTo);
    assert.equal(houseFloor(p.x,p.z), houseUpper);
    assert.match(houseRoom(p.x,p.z), /Кухня/);
    route.slice(0,-1).reverse().forEach(walkTo);
    assert.equal(houseFloor(p.x,p.z), 0);
});
