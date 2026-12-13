const test=require('node:test');
const assert=require('node:assert/strict');
const {clusters,createIndex,placeKey}=require('../game/atlas-index.js');
test('atlas groups at distance, filters Cyrillic names and keeps original indices',()=>{
    const places=[{x:1,z:2,label:'Депо'},{x:4,z:5,label:'Лёд'},{x:401,z:400,label:'Дом'}];
    assert.deepEqual(clusters(places,1).map(g=>g.items.length),[2,1]);
    const state={x:0,z:0,favourites:[placeKey(places[1])]};
    const index=createIndex(String);
    index.change({dataset:{atlas:'category'},value:'fav'});
    index.change({dataset:{atlas:'query'},value:'ЛЕД'});
    assert.match(index.rows(places,state),/focus="1"/);
    assert.doesNotMatch(index.rows(places,state),/Дом|Депо/);
});
