'use strict';
const {regionIdAt}=require('./region-layout.js');
// A shop's style is its business, also used for jobs and pedestrian destinations.
// Its building belongs to the neighbourhood, independent of that business.
const districts={
    canal:     {wall:0,skin:'#f1c4a0',ink:'#603e39',band:'#f1d2a6',roof:'gable'},
    quarry:    {wall:0,skin:'#dcab94',ink:'#74453c',band:'#ecc393',roof:'steps'},
    cargo:     {wall:0,skin:'#cb9b8e',ink:'#343d47',band:'#d99c52',roof:'loft'},
    mill:      {wall:2,skin:'#e8c6a0',ink:'#4f4843',band:'#dda05a',roof:'gable'},
    water:     {wall:2,skin:'#d1ece7',ink:'#395b63',band:'#c7e0d6',roof:'gable'},
    dock:      {wall:0,skin:'#cec3b6',ink:'#2d4959',band:'#cd6845',roof:'loft'},
    northpark: {wall:1,skin:'#d5e1e5',ink:'#33485e',band:'#6ba689',roof:'slab'},
    dam:       {wall:1,skin:'#e2ecec',ink:'#294f6e',band:'#52bcc4',roof:'glass'},
    radio:     {wall:1,skin:'#b4c2d0',ink:'#23394c',band:'#e79444',roof:'glass'}
};
function designFor(o){
    const district=o.kind==='shop'&&o.z===43&&o.x>=-295&&o.x<=-203?'canal':regionIdAt(o.x,o.z);
    const style=o.kind==='block'?o.style%2:o.style;
    const profile=districts[district];
    const roof=district==='canal'?['steps','arcade','gable','glass','loft','slab'][style]:profile.roof;
    return {key:district+'-'+o.kind+'-'+style,kind:o.kind,district,style,...profile,roof};
}

// The collision footprint is unchanged. Protect the raised roof from the
// camera and snowfall using the height of its ridge or parapet.
const tops={arcade:4.46,steps:4.83,gable:5.54,glass:4.54,loft:4.77,slab:4.87};
exports.designFor=designFor;
exports.shopHeight=lot=>tops[designFor(lot).roof];
