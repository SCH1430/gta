'use strict';
const T=require('../engine/three.module.min.js');
const {stores}=require('./streetscape-textures.js');

const iron='#25383f',cream='#f6ead3',brass='#ffca77',plate='#687379';
// All components, including pitched roofs and the glass/sign layer, share one
// indexed mesh and atlas. Surface channels select emission and seasonal snow.
const cube=new T.BoxGeometry(),plane=new T.PlaneGeometry(),disk=new T.CircleGeometry(.5,20);
const triangle=new T.BufferGeometry();
triangle.setAttribute('position',new T.Float32BufferAttribute([-.5,0,0,.5,0,0,0,1,0],3));
triangle.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,.5,1],2));
triangle.setIndex([0,1,2]);
const plain=[2016,2016,0,0];
function model(draw){
    const positions=[],colors=[],uv=[],surface=[],indices=[];
    const transform=new T.Object3D(),pt=new T.Vector3(),color=new T.Color();
    function piece(shape,x,y,z,w,h,d,tint,pitch=0,yaw=0,roll=0,tile=plain,lit=0,snow=false){
        const start=positions.length/3;
        transform.position.set(x,y,z);
        transform.rotation.set(pitch,yaw,roll,'YXZ');
        transform.scale.set(w,h,d);
        transform.updateMatrix();
        color.set(tint);
        const [left,top,width,height]=tile,a=shape.attributes;
        for(let i=0;i<a.position.count;i++){
            pt.fromBufferAttribute(a.position,i).applyMatrix4(transform.matrix);
            positions.push(pt.x,pt.y,pt.z);
            const ao=.74+Math.min(.26,Math.max(0,pt.y)*.26);
            colors.push(color.r*ao,color.g*ao,color.b*ao);
            uv.push((left+width*a.uv.getX(i))/2048,1-(top+height*(1-a.uv.getY(i)))/2048);
            surface.push(lit,snow&&a.normal.getY(i)>.9?1:0);
        }
        for(const id of shape.index.array)indices.push(start+id);
    }
    draw((x,y,z,w,h,d,c,rx=0,rz=0,snow=false)=>piece(cube,x,y,z,w,h,d,c,rx,0,rz,plain,c===brass?1:0,snow),
        (x,y,z,w,h,angle,tile,c='white',lit=0)=>piece(plane,x,y,z,w,h,1,c,0,angle,0,tile,lit),
        (x,y,z,w,h,angle,c)=>piece(triangle,x,y,z,w,h,1,c,0,angle),
        (x,y,z,d,tile,c)=>piece(disk,x,y,z,d,d,1,c,0,0,0,tile,1));
    const g=new T.BufferGeometry();
    for(const [name,data,n] of [['position',positions,3],['color',colors,3],['uv',uv,2],['surface',surface,2]])
        g.setAttribute(name,new T.Float32BufferAttribute(data,n));
    g.setIndex(indices);
    g.computeVertexNormals();
    return g;
}

// Two roof pitches meet at a ridge parallel to local Z. The gable closes both ends.
function gable(box,wedge,x,eave,z,width,rise,depth,wall,coping){
    const half=width/2,angle=Math.atan2(rise,half);
    for(const s of [-1,1]){
        wedge(x,eave,z+s*depth/2,width,rise,s>0?0:Math.PI,wall);
        box(x+s*half/2,eave+rise/2,z,Math.hypot(half,rise)+.21,.16,depth+.26,coping,0,-s*angle,true);
    }
    box(x,eave+rise+.08,z,.19,.12,depth+.29,coping,0,0,true);
}
function shop({style:i,roof,ink,skin,band,wall,district}){
    const [,,base,trim]=stores[i],striped=i===0||i===3;
    const tile=(x,y,w,h)=>[(i%2)*1024+x,Math.floor(i/2)*480+y,w,h];
    const name=tile(4,4,660,115),window=tile(5,137,664,332),badge=tile(689,7,112,112);
    const masonry=[819,134+wall*480,194,335],door=tile(684,136,121,333);
    const dark=roof==='loft'||roof==='glass',frame=dark?ink:cream;
    const beam=district==='canal'?base:ink;
    return model((box,face,wedge,disc)=>{
        box(0,-.03,1.04,9.88,.071,6.85,'#7f8180');
        for(let k=-4;k<=4;k++)box(k,.007,3.4,.018,.005,2.05,'#51595b');
        for(const v of [3.25,4.26])box(0,.007,v,9.85,.005,.018,'#51595b');
        box(0,.07,0,8.01,.16,4.82,plate);
        box(0,1.95,-.16,7.8,3.64,4.28,skin);
        box(0,.33,0,7.84,.40,4.64,ink);
        // Set the display behind the mullions. A real sill, jambs and shelves
        // are visible in parallax all the way down the pavement.
        face(-.89,1.59,2,5.31,2.09,0,window,'white',1);
        for(const x of [-3.58,-1.79,0,1.8]){
            box(x,1.60,2.14,.112,2.22,.34,frame);
            box(x,1.60,2.32,.036,2.12,.037,base);
        }
        for(const y of [.57,2.26,2.64])box(-.89,y,2.13,5.41,.067,.33,frame);
        box(-.89,.535,2.22,5.58,.086,.49,beam,0,0,true);
        box(2.71,1.39,2.1,1.46,2.51,.3,frame);
        face(2.71,1.38,2.26,1.26,2.34,0,door,'white',.62);
        box(2.31,1.2,2.31,.044,.47,.099,brass);
        box(2.71,.121,2.51,1.61,.11,.62,plate);
        box(1.93,1.43,2.15,.18,2.46,.32,beam);
        for(const s of [-1,1]){
            box(s*3.71,1.98,2.13,.38,3.58,.37,beam);
            box(s*3.71,.57,2.16,.43,.88,.39,frame);
            box(s*3.71,2.55,2.17,.45,.12,.4,trim);
            for(const k of [-1,1]){
                face(s*3.912,1.99,-.05+k*1.11,2.22,3.52,s*Math.PI/2,masonry,skin);
                box(s*3.94,1.96,k*2.18,.091,3.54,.16,beam);
            }
            face(s*3.966,1.79,.34,2.21,1.54,s*Math.PI/2,window,'white',.55);
            for(const y of [1,2.58])box(s*3.967,y,.34,.15,.086,2.38,frame);
            for(const z of [-.79,.34,1.47])box(s*3.976,1.76,z,.12,1.50,.071,beam);
            face(s*3.981,3.13,.34,3.31,.62,s*Math.PI/2,name,'white',.65);
        }
        // Deliveries face the service lane. Side and rear walls have the same
        // weathered finish even when seen from the canal or a high camera.
        for(const x of [-2.6,0,2.6])face(x,1.98,-2.315,2.6,3.54,Math.PI,masonry,skin);
        box(-1.82,1.23,-2.34,1.65,2.39,.10,beam);
        box(-1.82,1.98,-2.41,1.25,.52,.07,'#688491');
        box(-1.39,1.21,-2.415,.18,.06,.06,brass);
        box(-1.82,2.6,-2.47,1.86,.11,.37,ink,0,0,true);
        box(1.95,2.01,-2.42,1.14,.79,.28,plate);
        for(let y=1.82;y<2.26;y+=.12)box(1.95,y,-2.57,.86,.06,.043,iron);
        box(3.48,1.93,-2.37,.1,3.54,.12,ink);

        // Match the two existing overhangs in world-layout (walk clearance,
        // camera sweep and the strip under which snow does not fall).
        box(0,3.23,2.19,7.72,.97,.45,beam);
        if(striped){
            for(let k=0;k<17;k++){
                const x=(k-8)*.455,c=k%2?cream:base;
                box(x,2.81,2.805,.456,.07,1.078,c,.31,0,true);
                box(x,2.57,3.29,.456,.18,.074,c);
            }
        }else{
            box(0,2.88,2.895,8.1,.16,1.19,beam,0,0,true);
            box(0,2.89,3.49,8.1,.056,.045,trim);
            for(const x of [-3.1,-1.55,0,1.55,3.1])box(x,2.767,3.28,.28,.065,.13,brass);
        }
        const panelWidth=roof==='arcade'?5.24:roof==='glass'?5.96:6.54;
        box(0,3.46,2.41,panelWidth+.13,.93,.19,frame);
        face(0,3.46,2.52,panelWidth,.847,0,name,'white',1.13);
        box(0,3.81,0,8.11,.19,4.74,beam,0,0,true);
        if(roof==='gable'){
            gable(box,wedge,0,3.87,0,8.07,1.52,4.86,beam,ink);
            box(2.45,4.60,-.83,.56,1.72,.69,'#985a45');
            box(2.45,5.45,-.83,.71,.16,.80,ink,0,0,true);
            disc(0,4.48,2.458,1.02,badge,cream);
        }else if(roof==='steps'||roof==='arcade'){
            const size=roof==='steps'?3:1;
            for(let k=0;k<size;k++){
                const width=5.51-k*1.69;
                box(0,4+k*.29,2.05,width,.37,.58,beam);
                box(0,4.20+k*.29,2.07,width+.14,.09,.69,band,0,0,true);
            }
            if(roof==='arcade'){
                for(const s of [-1,1]){
                    box(s*3.54,4.07,2.05,.57,.61,.53,beam);
                    box(s*3.54,4.39,2.05,.76,.13,.71,cream,0,0,true);
                    disc(s*3.24,3.45,2.452,.65,badge,cream);
                }
            }else disc(0,4.38,2.455,.78,badge,cream);
        }else if(roof==='loft'){
            for(const x of [-1.89,1.89]){
                box(x,4.08,-.18,3.17,.44,2,ink);
                box(x,4.28,.73,3.17,.72,.20,ink);
                box(x,4.35,.84,2.94,.39,.06,'#9aacaa');
                box(x,4.49,-.18,3.44,.12,2.28,plate,-.19,0,true);
            }
            for(const x of [-3.65,3.65])box(x,3.32,2.42,.21,1.15,.17,band);
        }else if(roof==='glass'){
            box(.77,4.11,-.24,5.83,.61,3.68,'#547a86');
            box(.77,4.46,-.24,6.33,.14,4,ink,0,0,true);
            for(let k=0;k<6;k++)box(k-1.74,4.11,1.61,.065,.62,.05,cream);
            box(0,3.98,.12,8.18,.11,5.01,band,0,0,true);
        }else{
            box(-1.71,4.28,-.17,2.79,.86,1.86,skin);
            box(-1.71,4.78,-.17,3.02,.16,2.04,ink,0,0,true);
            for(const z of [-1.6,1.61])box(0,3.95,z,7.81,.24,.17,band);
        }
    });
}

function housing({style,roof,wall,ink,skin,band,district}){
    const floors=4+style,h=style?16.1:12.9,rise=(h-.65)/floors;
    const tile=[wall*656+3,1459+(5-floors)*112,650,floors*112-6];
    const glass=roof==='glass',loft=roof==='loft',gabled=roof==='gable';
    const sign=[1844,133+wall*480,196,54],notices=[1844,199+wall*480,196,146];
    const hall=[1844,354+wall*480,196,111];
    return model((box,face,wedge)=>{
        box(0,h/2,0,19,h,11,skin);
        for(const s of [-1,1]){
            face(0,h/2+.23,5.52*s,18.98,h-.65,s===1?0:Math.PI,tile,skin);
            face(9.52*s,h/2+.23,0,10.98,h-.65,s*Math.PI/2,[...tile.slice(0,2),324,tile[3]],skin);
            box(s*9.42,h/2,5.56,.26,h,.21,ink);
            box(s*9.42,h/2,-5.56,.26,h,.21,ink);
            box(s*3.17,h*.5,5.58,.13,h,.17,ink);
            box(s*3.17,h*.5,-5.58,.13,h,.17,ink);
            if(!gabled){
                box(s*7,h+.65,.45,1.12,1.31,1.34,iron);
                box(s*7,h+1.34,.45,1.32,.16,1.55,band,0,0,true);
            }
            if(glass||loft){
                box(s*9.61,h*.51,0,.23,h*.98,2.08,ink);
                box(s*9.74,h*.51,0,.07,h*.98,.33,band);
            }
            const x=s*(glass?7.9:4.76);
            for(let k=1;k<floors;k++){
                const y=.56+k*rise,closed=glass||(!loft&&(k+s+style)%3===0);
                box(x,y,5.96,3.16,.18,1.07,plate,0,0,true);
                box(x,y+.59,6.43,3.12,.94,.11,(k+(s>0?1:0))%3?band:ink);
                box(x,y+1.09,6.43,3.22,.076,.145,cream,0,0,true);
                for(const edge of [-1,1]){
                    box(x+edge*1.51,y+.59,5.97,.11,.98,.91,ink);
                    if(closed)box(x+edge*1.51,y+2.02,5.97,.09,1.81,.91,'#617d8e');
                }
                if(closed){
                    face(x,y+2.02,6.475,3.12,1.81,0,hall,(k+s)%3?'#9baab0':'#dbb398',.22);
                    for(const offset of [-1.47,-.48,.48,1.47])box(x+offset,y+2.02,6.49,.06,1.86,.055,cream);
                    if(k===floors-1)box(x,y+2.97,5.96,3.21,.13,1.11,ink,0,0,true);
                }else if(k%2===0){
                    box(x+.77,y+.39,6.53,.94,.61,.32,'#e5dbc6');
                    for(let j=0;j<3;j++)box(x+.7,y+.29+.13*j,6.70,.56,.065,.035,plate);
                }else if(loft){
                    for(let j=-2;j<=2;j++)box(x+j*.52,y+.58,6.51,.049,.94,.043,ink);
                }
            }
        }
        box(0,.29,0,19.23,.58,11.22,plate);
        box(0,h+.12,0,19.38,.28,11.48,ink,0,0,true);
        if(gabled){
            gable(box,wedge,0,h+.21,0,19.31,district==='mill'?2.89:2.31,11.39,skin,ink);
            for(const s of [-1,1]){
                box(5.89*s,h+1.24,-1.8,.92,2.95,1.1,ink);
                box(5.89*s,h+2.78,-1.8,1.17,.19,1.32,plate,0,0,true);
                box(0,h+1.07,s*5.73,1.63,.86,.13,ink);
                box(0,h+1.07,s*5.82,1.33,.66,.09,'#809391');
            }
        }else{
            box(-2,h+.95,0,4.07,1.64,3.42,skin);
            box(-2,h+1.77,0,4.38,.19,3.75,ink,0,0,true);
            if(roof==='steps'||loft){
                for(const s of [-1,1]){
                    for(let k=0;k<3;k++){
                        box(0,h+.42+k*.43,5.31*s,8-k*2.55,.49,.57,ink);
                        box(0,h+.69+k*.43,5.31*s,8.21-k*2.55,.11,.66,band,0,0,true);
                    }
                    for(const x of [-6.42,0,6.42])box(x,h*.5,s*5.59,.32,h,.24,ink);
                }
            }else{
                for(const s of [-1,1]){
                    box(s*8.55,h+.61,0,1.76,.91,11.11,band);
                    box(s*8.55,h+1.14,0,1.98,.19,11.37,ink,0,0,true);
                }
            }
            if(district==='radio'){
                box(-2,h+3.29,0,.11,3.14,.11,iron);
                for(let k=0;k<3;k++)box(-2,h+4.7-k*.37,0,1.76-k*.36,.046,.06,iron);
            }
        }
        // A daylit stair tower and a recessed glazed entrance with intercom.
        const tower=glass||roof==='slab';
        box(0,tower?h/2:1.49,5.66,2.71,tower?h:2.98,.32,ink);
        if(tower){
            for(let k=1;k<floors;k++){
                face(0,k*rise+1.56,5.86,2.32,2.53,0,hall,k%2?'#d6dce3':'#f8bd9c',.42);
                box(0,k*rise+1.56,5.93,.085,2.59,.07,band);
            }
            box(0,h+.04,5.91,3.1,.29,1,band,0,0,true);
        }
        box(0,1.32,5.85,1.71,2.5,.15,band);
        for(const s of [-1,1]){
            const paneHeight=loft?.77:gabled?1.19:1.91;
            face(s*.411,2.38-paneHeight/2,5.94,.71,paneHeight,0,hall,'#ffcc99',.74);
            box(s*.12,1.1,6,.052,.45,.067,cream);
            box(s*1.16,2.18,5.94,.19,.33,.14,brass);
            // Shallow planting troughs or ventilation grilles hug the plinth,
            // leaving both approaches to the lobby and the crossing clear.
            if(loft){
                box(s*6.12,.325,5.62,2.02,.40,.09,ink);
                for(let k=0;k<3;k++)box(s*6.12,.21+k*.112,5.69,1.94,.04,.06,plate);
            }else{
                box(s*6.11,.16,5.67,5.72,.31,.38,gabled?ink:plate,0,0,true);
                for(let k=-3;k<4;k++){
                    const ht=.33+.17*Math.sin(k*2.1+style+s);
                    box(s*6.11+k*.76,.25+ht/2,5.67,.74,ht,.35,k%2?'#486358':'#57714c',0,k*.026,true);
                }
            }
        }
        box(1.07,1.12,5.89,.14,.31,.16,plate);
        box(0,2.79,5.99,3.33,.19,1.41,ink,0,0,true);
        if(gabled)gable(box,wedge,0,2.84,6,3.24,.65,1.45,band,ink);
        box(0,2.65,6.09,1.01,.079,.18,brass);
        face(0,2.556,5.96,1.07,.27,0,sign,cream,.74);
        face(-3.31,1.48,5.69,.70,.66,0,notices);
        if(loft){
            box(0,3.26,5.71,18.99,.12,.14,'#d59245');
            box(7.19,1.72,5.71,.12,3.1,.14,'#d59245');
        }
        box(0,.096,5.99,2.68,.17,.91,plate);
    });
}
exports.model=model;
exports.buildingMesh=design=>design.kind==='shop'?shop(design):housing(design);
