import {roman} from './roman.js';
const C={'난포':'nanpo','성수':'seongsu','종로':'jongno','신라':'silla','독립문':'dongnimmun','할머니의 레시피':'halmeoniui resipi','먹는':'meongneun','한옥':'hanok','별내':'byeollae','소문난성수감자탕':'somunnanseongsugamjatang','왕십리':'wangsimni','버섯집':'beoseotjip','압구정':'apgujeong','밀본':'milbon','정선부뚜막':'jeongseonbuttumak','강남':'gangnam','닭':'dak','값':'gap'};
let bad=0; for(const[k,v]of Object.entries(C)){const r=roman(k); if(r!==v){bad++;console.log('다름',k,r,'기대',v)}} console.log(Object.keys(C).length-bad+'/'+Object.keys(C).length+' 통과');
