"use strict";
const {Surface,tint}=require('./human-cloth.js');
const yarn = [
    ['#992d32','#ffcb85'],['#b97a23','#f6d594'],['#377275','#d2e7db'],['#92526a','#e3b3a4'],
    ['#aa4437','#ffd394'],['#334357','#9caea9'],['#265a54','#bfbd87'],['#cb6a38','#ffdd89']
];
function colors(role,fit){
    if(fit.style.indoor||fit.style.openKnit)return;
    if(role==='hero')return ['#bc4726','#f8bd64'];
    if(role==='vendor')return ['#437d72','#b2e4c8'];
    if(role==='dispatcher')return ['#b6813d','#eac484'];
    if(role==='mechanic')return ['#244659','#c7d6d0'];
    if(role==='courier')return ['#ad3628','#efd2a0'];
    if(fit.style.headKit||fit.variant%3===0)return;
    return yarn[fit.variant%yarn.length];
}
exports.colors=colors;
function layers(role,fit){
    const palette=colors(role,fit);
    if(!palette)return;
    const [base,stripe]=palette,hero=role==='hero';
    const fabric=new Surface('wool');
    let lining;
    const thick=hero||role==='vendor'||fit.parka;
    const looseness=thick?1.01:.89;
    // Folded hood with a lined inner rim. Each row drops over the shoulder blades.
    if(hero){
        const hood=new Surface('waxed');
        const drop=(p,a)=>{
            const rear=Math.max(0,Math.sin(a));
            p[1]-=.064*Math.max(0,-Math.sin(a))**2+.118*rear**2+.009*Math.cos(4*a)+.006*Math.sin(7*a);
            p[2]+=.046*rear*rear+.048*Math.max(0,-Math.sin(a));
        };
        const outer='#25465b';
        hood.loft([[.435,.122,.052,.097,0,.048],[.451,.162,.089,.135,0,.042],
            [.465,.177,.121,.144,0,.036],[.487,.18,.135,.152,0,.031],
            [.504,.166,.126,.135,0,.034],[.51,.156,.113,.128,0,.034]],outer,0,36,.9,drop);
        hood.loft([[.471,.174,.122,.148,0,.036],[.476,.183,.136,.151,0,.035],
            [.502,.185,.142,.154,0,.033],[.521,.175,.125,.148,0,.031],
            [.529,.151,.114,.133,0,.027],[.517,.124,.109,.117,0,.03]],
            '#dec7a0',0,40,.86,(p,a)=>{
                drop(p,a);p[1]+=.003*Math.sin(19*a);p[2]+=.003*Math.cos(23*a);
            });
        hood.loft([[.516,.15,.108,.127,0,.027],[.511,.133,.092,.105,0,.025],[.492,.102,.067,.082,0,.021]],
            '#192d38',0,36,.9,drop);
        lining=hood.mesh('lined-draped-hood');
    }
    // Three overlapping turns, sunk at the front and pushed out by the lapels.
    function wrap(y,rx,rz,dy,offset,color,tilt){
        const rows=[[0,.84],[.18,.968],[.52,1],[.8,.976],[1,.86],[.93,.68]]
            .map(([h,r])=>[y+h*dy,rx*r*looseness,rz*r*looseness,(rz-.018)*r*looseness,offset,.005]);
        fabric.loft(rows,color,0,32,.91,(p,a)=>{
            const front=Math.max(0,-Math.sin(a));
            p[1]+=tilt*Math.cos(a)+.005*Math.sin(3*a+.3)-.031*front**2;
            p[0]+=.006*Math.cos(3*a+y*46);
            p[2]+=.004*Math.sin(5*a+6*p[1]);
            p[2]-=.014*front;
            p[0]+=.003*Math.cos(5*a);
        },false,undefined,(p,a)=>.93+.075*Math.sin(4*a)+.055*Math.cos(17*a));
    }
    if(role!=='dispatcher'&&role!=='mechanic')
        wrap(.445,.141,.139,.058,.002,tint(base,.72),.023);
    wrap(.468,.137,.138,.057,-.005,base,-.019);
    wrap(.493,.125,.13,.046,.005,tint(base,1.24),.014);
    wrap(.506,.128,.133,.016,.005,stripe,.014);
    wrap(.518,.111,.113,thick?.042:.031,0,base,.009);
    if(hero||role==='vendor'||(role==='resident'&&!fit.packStraps&&fit.variant%4===1)){
        const sign=role==='vendor'?1:-1;
        const end=hero?.215:.168;
        const rows=[[end,.044,.009,.012,sign*.076,-.179],[end+.026,.045,.012,.013,sign*.078,-.174],
            [.302,.047,.013,.015,sign*.074,-.198],[.353,.049,.014,.014,sign*.072,-.207],
            [.397,.048,.016,.016,sign*.057,-.196],[.436,.053,.019,.021,sign*.034,-.178],[.469,.042,.014,.011,sign*.019,-.133]];
        const fold=(p,a)=>{p[1]+=.111*p[0];p[2]+=.004*Math.sin(133*p[0]+p[1]*7);};
        fabric.loft(rows,base,0,20,.65,fold,true);
        for(const [height,h] of [[.006,.005],[.018,.009],[.041,.004]]){
            fabric.loft([height,height+h].map(t=>[end+t,.046,.015,.016,sign*.077,-.178]),stripe,0,20,.63,fold);
        }
        for(let j=-4;j<=4;j++){
            const x=sign*.076+j*.009;
            fabric.loft([[end-.028-.004*Math.cos(j*4),.003,.003,.003,x+.004,-.182],
                [end+.003,.004,.004,.004,x,-.18]],j%3?base:stripe,0,5,1,fold);
        }
    }
    const result=fabric.mesh('woven-crossed-scarf');
    if(lining)result.add(lining);
    return result;
}
exports.layers=layers;
