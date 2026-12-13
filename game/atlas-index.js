"use strict";

const norm = s => s.toLowerCase().replace(/ё/g,'е').replace(/[^а-яa-z0-9]+/g,' ').trim();
const types = {all:'Все места', fav:'★ Избранное', nearby:'Рядом · 150 м', transit:'Транспорт', jobs:'Занятия', pins:'Мои метки'};
const placeKey = p => p.x + ',' + p.z + '/' + p.label;
function clean(values) {
    return Array.isArray(values) ? [...new Set(values.filter(v => typeof v === 'string' && v.length <= 200))].slice(-128) : [];
}

function category(p, id, state) {
    switch(id) {
        case 'nearby': return Math.hypot(state.x-p.x,state.z-p.z)<=150;
        case 'fav': return state.favourites.includes(placeKey(p));
        case 'transit': return /гараж|депо|авто|вокзал|остановк|трамвай|станци|паром|причал|транспорт/i.test(p.area+' '+p.label);
        case 'pins': return !!p.id && state.marks.some(m=>m.id===p.id);
        case 'jobs': return state.districtDestinations?.includes(p) || p.walk;
        default: return true;
    }
}
function createIndex(escape) {
    let query='', type='all';
    function rows(places,state) {
        const terms = norm(query).split(' ');
        let matches = places.map((p,i)=>({p,i})).filter(({p})=>category(p,type,state) &&
            terms.every(q=>norm([p.label,p.area,p.approach].join(' ')).includes(q)));
        if (type==='nearby') matches.sort((a,b)=>Math.hypot(a.p.x-state.x,a.p.z-state.z)-Math.hypot(b.p.x-state.x,b.p.z-state.z));
        return (!query && type==='all' ? '<button type="button" data-map-focus="-1">Весь город</button>' : '') +
            (matches.map(({p,i})=>'<button type="button" data-map-focus="'+i+'">'+
            (p.area?'<small>'+escape(p.area)+'</small>':'')+(state.favourites.includes(placeKey(p))?'★ ':'')+
            escape(p.label)+(type==='nearby'?' · '+Math.round(Math.hypot(p.x-state.x,p.z-state.z))+' м':'')+'</button>').join('') ||
            '<p role="status">Нет совпадений. Измените запрос или категорию.</p>');
    }
    return {
        reset(){query='';type='all';},
        change(el){ if (el.dataset.atlas==='query') query=el.value; else type=el.value; },
        rows,
        controls(){return '<div class="k-atlas-filter"><input data-atlas="query" type="search" placeholder="Место или район" aria-label="Поиск по карте" maxlength="80" value="'+escape(query)+'">'+
            '<select data-atlas="category" aria-label="Категория">'+Object.entries(types).map(([k,v])=>'<option value="'+k+'"'+(k===type?' selected':'')+'>'+v+'</option>').join('')+'</select></div>';},
        star(p,state){return p ? '<button type="button" data-action="nav-star" aria-pressed="'+state.favourites.includes(placeKey(p))+'">'+(state.favourites.includes(placeKey(p))?'★ В избранном':'☆ В избранное')+'</button>' : '';}
    };
}

// Points are in city metres, while the minimum gap is specified in screen pixels.
function clusters(list, unit) {
    const groups = [];
    for(const p of list){
        let g=groups.find(a=>Math.hypot(a.x-p.x,a.z-p.z)<unit*23);
        if(!g) { g={x:p.x,z:p.z,items:[]}; groups.push(g); }
        g.items.push(p);
    }
    return groups;
}
module.exports={createIndex,placeKey,clean,clusters};
