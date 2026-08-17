const CURRICULUM_SECTIONS=[
{id:'junior',name:'初中核心实验',color:'#3f8060',items:[
['空气中氧气含量测定','gas'],['氧气的实验室制取与性质','synthesis'],['水的电解','electrochem'],['水的净化与过滤','separation'],['粗盐提纯','separation'],['一定溶质质量分数溶液的配制','preparation'],['二氧化碳的实验室制取与检验','synthesis'],['金属与酸反应','reaction'],['金属活动性顺序探究','inquiry'],['铁锈蚀条件探究','inquiry'],['酸、碱的性质','acidbase'],['酸碱中和反应','titration'],['溶液pH测定','acidbase'],['常见盐和化肥鉴别','qualitative']]},
{id:'senior',name:'高中核心实验',color:'#3d7692',items:[
['蒸馏、萃取与分液','separation'],['一定物质的量浓度溶液配制','preparation'],['离子反应与离子检验','qualitative'],['焰色试验','qualitative'],['钠与水反应','reaction'],['铝与酸、碱反应','reaction'],['氢氧化铝的两性','equilibrium'],['Fe²⁺与Fe³⁺的性质及转化','redox'],['氯及氯水的性质','qualitative'],['二氧化硫的性质','qualitative'],['氨的制取与性质','synthesis'],['硝酸的性质','redox'],['化学反应速率影响因素探究','kinetics'],['化学平衡移动实验','equilibrium'],['弱电解质电离平衡','acidbase'],['盐类水解','acidbase'],['沉淀生成、溶解和转化','solubility'],['原电池实验','electrochem'],['电解池实验','electrochem'],['金属电化学腐蚀','electrochem'],['中和热测定','thermal'],['乙烯的性质','qualitative'],['乙醇的性质与催化氧化','reaction'],['乙酸乙酯的制备','synthesis'],['葡萄糖银镜反应','qualitative'],['淀粉水解与碘反应','qualitative'],['蛋白质性质实验','qualitative'],['油脂皂化反应','synthesis']]},
{id:'inorganic',name:'大学无机化学核心实验',color:'#7b6440',items:[
['化学反应速率与活化能','kinetics'],['化学平衡实验','equilibrium'],['酸碱平衡实验','acidbase'],['沉淀溶解平衡','solubility'],['氧化还原平衡','redox'],['配位平衡','equilibrium'],['常见阳离子、阴离子的分离与鉴定','qualitative'],['硫酸亚铁铵的制备','synthesis'],['硫酸铜晶体的制备','crystallization'],['配合物的制备与性质','synthesis']]},
{id:'analytical',name:'大学分析化学核心实验',color:'#76558a',items:[
['酸碱滴定','titration'],['混合碱分析','titration'],['EDTA络合滴定','titration'],['水硬度测定','titration'],['高锰酸钾法滴定','titration'],['碘量法滴定','titration'],['银量法测定氯离子','titration'],['重量分析','gravimetric'],['分光光度法测定铁','spectroscopy'],['未知样品定量分析','analysis']]},
{id:'organic',name:'大学有机化学核心实验',color:'#9a5f48',items:[
['重结晶','crystallization'],['蒸馏与分馏','separation'],['萃取','separation'],['薄层色谱','chromatography'],['柱色谱','chromatography'],['乙酸乙酯制备','synthesis'],['阿司匹林制备','synthesis'],['乙酰苯胺制备','synthesis'],['氧化反应','reaction'],['还原反应','reaction'],['Aldol缩合反应','synthesis'],['Grignard反应','synthesis'],['Diels-Alder反应','synthesis'],['天然产物提取','separation']]},
{id:'physical',name:'大学物理化学核心实验',color:'#357b7c',items:[
['燃烧热测定','thermal'],['溶解热测定','thermal'],['液体饱和蒸气压测定','vapor'],['二组分相图绘制','phase'],['凝固点降低法测摩尔质量','colligative'],['反应速率常数测定','kinetics'],['活化能测定','kinetics'],['电导率测定','conductivity'],['原电池电动势测定','electrochem'],['表面张力测定','surface'],['吸附等温线测定','adsorption']]},
{id:'instrumental',name:'大学仪器分析核心实验',color:'#495c98',items:[
['紫外—可见分光光度法','spectroscopy'],['红外光谱分析','spectrum'],['荧光光谱分析','fluorescence'],['原子吸收光谱分析','spectroscopy'],['电位分析','electrochem'],['循环伏安法','voltammetry'],['气相色谱分析','chromatography'],['高效液相色谱分析','chromatography'],['质谱分析','massspec'],['核磁共振分析','nmr'],['X射线衍射分析','xrd']]},
{id:'teacher',name:'化学师范特色实验',color:'#63753c',items:[
['中学化学演示实验设计','teaching'],['中学化学探究实验设计','teaching'],['中学化学实验改进','teaching'],['微型化学实验设计','teaching'],['数字化传感器化学实验','sensor'],['化学实验微格教学','teaching']]}
];
let curriculumIndex=0;const CURRICULUM_EXPERIMENTS=CURRICULUM_SECTIONS.flatMap(section=>section.items.map(([name,kind])=>({id:`${section.id}-${++curriculumIndex}`,name,kind,section:section.id,sectionName:section.name,color:section.color})));
