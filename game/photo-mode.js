"use strict";
exports.createPhotoMode=function(camera,canvas,hud,render,save){
    const pad=document.createElement('aside');
    pad.hidden=true;
    pad.className='k-photo';
    pad.setAttribute('aria-label','Свободная камера');
    pad.innerHTML='<div class="k-photo-turn"></div><div class="k-photo-pad">'+
        '<label>Угол <input type="range" min="22" max="95" value="58"></label>'+
        '<label>Свет <input type="range" min="60" max="160" value="100"></label>'+
        '<label>Цвет <input type="range" min="0" max="180" value="100"></label>'+
        [['KeyA','←'],['KeyW','↑'],['KeyS','↓'],['KeyD','→'],['KeyQ','Ниже'],['KeyE','Выше']].map(([code,text])=>'<button data-move="'+code+'">'+text+'</button>').join('')+
        '<button class="k-shutter">Снять</button><button class="k-photo-back">Выйти</button><output></output></div>';
    document.body.append(pad);
    const [fov,light,color]=pad.querySelectorAll('input'),label=pad.querySelector('output');
    const keys=new Set(),view=pad.firstChild;
    let shot,drag,take=false,originalFilter;
    function exit(){
        if(!shot)return;
        pad.hidden=true;
        shot=null;
        keys.clear();
        drag=null;
        canvas.style.filter=originalFilter;
        hud.hidden=false;
        take=false;
    }
    pad.querySelector('.k-photo-back').onclick=exit;
    pad.querySelector('.k-shutter').onclick=()=>{take=true;};
    view.onpointerdown=e=>{view.setPointerCapture(e.pointerId);drag=e;};
    view.onlostpointercapture=()=>drag=null;
    view.onpointermove=e=>{
        if(!drag||!shot)return;
        shot.rotation.y-=(e.clientX-drag.clientX)*.004;
        shot.rotation.x=Math.max(-1.52,Math.min(1.52,shot.rotation.x-(e.clientY-drag.clientY)*.004));
        drag=e;
    };
    for(const b of pad.querySelectorAll('[data-move]')){
        b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys.add(b.dataset.move);};
        b.onlostpointercapture=()=>keys.delete(b.dataset.move);
    }
    const handle=e=>{
        if(!shot)return;
        e.stopImmediatePropagation();
        if(e.code==='Tab'||e.target.tagName==='INPUT'&&e.code.startsWith('Arrow')||e.code==='Enter'&&e.target.tagName==='BUTTON')return;
        e.preventDefault();
        if(e.type==='keyup'){keys.delete(e.code);return;}
        if(e.code==='Escape')exit();
        else if(e.code==='Space')take=!e.repeat||take;
        else keys.add(e.code);
    };
    window.addEventListener('keydown',handle,true);
    window.addEventListener('keyup',handle,true);
    window.addEventListener('blur',()=>keys.clear());
    const down=(a,b)=>Number(keys.has(a)||keys.has(b));
    return {
        get active(){return !!shot;},
        start(){
            shot=camera.clone();
            shot.rotation.reorder('YXZ');
            originalFilter=canvas.style.filter;
            hud.hidden=true;
            pad.hidden=false;
            fov.value=String(camera.fov);
            label.textContent='';
            pad.querySelector('.k-shutter').focus();
        },
        draw(dt){
            const rate=(keys.has('ShiftLeft')?12:4)*Math.min(.1,dt);
            shot.translateZ(rate*(down('KeyS','ArrowDown')-down('KeyW','ArrowUp')));
            shot.translateX(rate*(down('KeyD','ArrowRight')-down('KeyA','ArrowLeft')));
            shot.position.y+=rate*(down('KeyE')-down('KeyQ'));
            if(shot.position.distanceTo(camera.position)>65)shot.position.sub(camera.position).setLength(65).add(camera.position);
            shot.aspect=camera.aspect;
            shot.fov=Number(fov.value);
            shot.updateProjectionMatrix();
            canvas.style.filter='brightness('+light.value+'%) saturate('+color.value+'%)';
            render(shot);
            if(!take)return;
            take=false;
            try{
                const frame=document.createElement('canvas'),scale=Math.min(1,800/Math.max(canvas.width,canvas.height));
                frame.width=Math.max(1,Math.round(canvas.width*scale));frame.height=Math.max(1,Math.round(canvas.height*scale));
                const ctx=frame.getContext('2d');
                ctx.filter=canvas.style.filter;
                ctx.drawImage(canvas,0,0,frame.width,frame.height);
                let src=frame.toDataURL('image/jpeg',.78);
                if(src.length>=180000)src=frame.toDataURL('image/jpeg',.48);
                if(src.length>=180000||!src.startsWith('data:image/jpeg'))throw Error();
                save(src);
                label.textContent='Снимок в альбоме';
            }catch{label.textContent='Не удалось снять кадр';}
        }
    };
};
