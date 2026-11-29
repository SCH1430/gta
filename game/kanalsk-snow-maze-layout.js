'use strict';

const mazeOrigin={x:-78,z:-625};
const walls=[
    [-8.8,-14.4,6.7,-14.4],[-8.8,-14.4,-8.8,-7.65],[-8.8,-4.35,-8.8,-1],
    [6.7,-14.4,6.7,-2],[-5.8,-9,2.15,-9],[-5.8,-9,-5.8,-5],[-2,-6.35,.7,-6.35],
    [-2,-6.35,-2,-2.1],[-6.3,.4,-3.15,.4]
];
const mazeSolids=walls.map(([x,z,X,Z])=>({
    x:mazeOrigin.x+(x+X)/2,z:mazeOrigin.z+(z+Z)/2,w:Math.abs(x-X)+.46,d:Math.abs(z-Z)+.46,h:1.85
}));
module.exports={mazeOrigin,mazeSolids};
