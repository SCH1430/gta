"use strict";
const T = require('../engine/three.module.min.js');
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
    if(fit.style.headKit||fit.style.shearling||fit.style.reflective||fit.style.kit==='sport')return;
    if(fit.style.scarf)return [fit.style.scarf,fit.look.accent];
    if(fit.variant%3===0 || fit.variant%5===4)return;
    return yarn[fit.variant%yarn.length];
}
exports.colors=colors;
function layers(role,fit){
    const palette=colors(role,fit);
    if(!palette)return;
    const [base,stripe]=palette,hero=role==='hero';
    const fabric=new Surface('wool');
    let lining;
    const underCoat=role==='mechanic'||role==='dispatcher'||fit.style.kit==='commuter';
    const loose=hero||role==='vendor';
    const looseness=underCoat?.71:loose?.87:.78;
    // Folded hood with a lined inner rim. Each row drops over the shoulder blades.
    if(hero){
        const hood=new Surface('waxed');
        const drop=(p,a)=>{
            const rear=Math.max(0,Math.sin(a));
            p[1]-=.048*Math.max(0,-Math.sin(a))**2+.133*rear**2+.006*Math.cos(4*a)+.004*Math.sin(7*a);
            p[2]+=.055*rear*rear+.048*Math.max(0,-Math.sin(a));
            p[0]*=.96+.023*Math.sin(a*6);
        };
        const outer='#244960';
        hood.loft([[.435,.122,.052,.097,0,.048],[.451,.162,.089,.135,0,.042],
            [.465,.177,.121,.144,0,.036],[.487,.18,.135,.152,0,.031],
            [.504,.166,.126,.135,0,.034],[.51,.156,.113,.128,0,.034]],outer,0,36,.9,drop);
        hood.loft([[.471,.174,.122,.148,0,.036],[.476,.183,.136,.151,0,.035],
            [.502,.185,.142,.154,0,.033],[.521,.175,.125,.148,0,.031],
            [.529,.151,.114,.133,0,.027],[.517,.124,.109,.117,0,.03]],
            '#183447',0,40,.86,(p,a)=>{
                drop(p,a);p[1]+=.0015*Math.sin(19*a);p[2]+=.0015*Math.cos(23*a);
            });
        hood.loft([[.516,.15,.108,.127,0,.027],[.511,.133,.092,.105,0,.025],[.492,.102,.067,.082,0,.021]],
            '#38596b',0,36,.9,drop);
        hood.loft([[.511,.184,.141,.156,0,.032],[.517,.18,.138,.154,0,.032]],'#dca555',0,40,.86,drop);
        // Two knotted drawstrings terminate on the lapels.
        for(const side of [-1,1]){
            const path = [[side*.115,.439,-.123],[side*.109,.403,-.153],[side*.091,.367,-.182],[side*.092,.325,-.18]];
            hood.stroke(path,.005,'#cfb98b');
            hood.loft([[.312,.004,.004,.004,side*.092,-.18],[.335,.005,.005,.005,side*.092,-.18]],'#bc8040',0,7);
        }
        lining=hood.mesh('lined-draped-hood');
    }
    // A low bias fold on the work uniforms, a looser crossed wrap on parkas.
    function wrap(y,rx,rz,dy,offset,color,tilt){
        const rows=[[0,.84],[.18,.968],[.52,1],[.8,.976],[1,.86],[.93,.68]]
            .map(([h,r])=>[y+h*dy,rx*r*looseness,rz*r*looseness,(rz-.003)*r*looseness,offset,.005]);
        fabric.loft(rows,color,0,32,.91,(p,a)=>{
            const front=Math.max(0,-Math.sin(a));
            p[1]+=tilt*Math.cos(a)+.005*Math.sin(3*a+.3)-(underCoat?.012:.026)*front**2;
            p[0]+=.003*Math.cos(3*a);
            p[2]+=.003*Math.sin(5*a+6*p[1]);
            p[2]-=(underCoat?.009:.024)*front;
            p[0]+=.003*Math.cos(5*a);
        },false,undefined,(p,a)=>.93+.075*Math.sin(4*a)+.055*Math.cos(17*a));
    }
    if(underCoat) {
        wrap(.480,.130,.133,.052,-.002,tint(base,.80),-.014);
        wrap(.505,.122,.13,.033,.003,base,.009);
        wrap(.522,.124,.132,.005,.003,stripe,.009);
    } else {
        const tilt=role==='vendor'||fit.variant%2===0?-.017:.017;
        wrap(.474,.133,.14,.042,.003,tint(base,.73),-tilt*.73);
        wrap(.486,.133,.132,.046,-.003,base,tilt);
        wrap(.498,.136,.136,.005,-.003,stripe,tilt);
        wrap(.512,.112,.12,loose?.036:.027,.003,tint(base,1.13),-tilt*.34);
    }
    const result=fabric.mesh('woven-crossed-scarf');
    if(loose){
        const tail=new Surface('wool');
        const sign=role==='vendor'?1:-1;
        const end=hero?.204:.235;
        const rows=[[end,.036,.009,.012,sign*.076,-.184],[end+.026,.037,.012,.013,sign*.078,-.184],
            [.302,.038,.011,.012,sign*.074,-.199],[.353,.04,.011,.013,sign*.072,-.201],
            [.397,.039,.012,.013,sign*.057,-.19],[.436,.041,.014,.017,sign*.034,-.162],[.486,.033,.013,.011,sign*.019,-.119]];
        const fold=(p,a)=>{p[1]+=.094*p[0];p[2]+=.004*Math.sin(133*p[0]+p[1]*7);};
        tail.loft(rows,base,0,20,.65,fold,true);
        for(const [height,h] of [[.006,.005],[.018,.009],[.041,.004]]){
            tail.loft([height,height+h].map(t=>[end+t,.038,.015,.016,sign*.077,-.184]),stripe,0,20,.63,fold);
        }
        for(let j=-4;j<=4;j++){
            const x=sign*.076+j*.008;
            tail.loft([[end-.028-.004*Math.cos(j*4),.003,.003,.003,x+.004,-.184],
                [end+.003,.004,.004,.004,x,-.184]],j%3?base:stripe,0,5,1,fold);
        }
        const anchor = new T.Bone(), fringe=tail.mesh('knotted-wool-fringe');
        anchor.name='loose-scarf-end';
        anchor.position.set(sign*.019,.486,-.119);
        fringe.position.sub(anchor.position);
        anchor.add(fringe);
        result.add(anchor);
    }
    if(lining)result.add(lining);
    return result;
}
exports.layers=layers;
