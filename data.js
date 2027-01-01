/* Bygningstyper, indstillinger og færdige eksempler. Mål i meter i virkeligheden. */
(function(root){
const VT=[['puds','Glat / puds'],['mursten','Mursten'],['kvader','Kvadersten'],['braedder','Brædder, lodret'],['klink','Brædder, vandret'],['fuget','Fuget puds'],['bindingsvaerk','Bindingsværk']];
const VT2=[...VT.slice(0,6)];VT2.push(['staal','Stålplader']);
const PAL=[['','Materialets egen'],['#f3efe4','Hvid'],['#e9bf62','Gul'],['#b8402f','Rød'],['#b9d8bd','Lysegrøn'],['#9aa7ad','Grå'],['#8fb0c4','Blågrå'],['#dba883','Fersken'],['#4a4f55','Mørkegrå']];
const BUT=[['ingen','Bolig, ingen butik'],['ruder','Butik med store ruder'],['buer','Butik med rundbuer'],['port','Port til gården og butik']],DPOS=[['midt','I midten'],['venstre','Til venstre'],['hoejre','Til højre']];
const TT=[['tagsten','Tagsten, runde'],['tegl','Vingetegl (tegltag)'],['skifer','Skifer'],['staal','Stålplader'],['boelge','Bølgeplader'],['glat','Glat']];
const FS=[['rekt','Firkantet'],['bue','Fladbuet'],['rund','Rundbuet'],['spids','Spidsbuet'],['cirkel','Rund']];
const SU=[['','Ingen'],['sten','Murede stik'],['ramme','Ramme']];
const n=(k,l,a,b,s,u='m')=>({k,l,t:'n',a,b,s,u}),c=(k,l,o)=>({k,l,t:'s',o}),b=(k,l)=>({k,l,t:'b'});
const VO=[['','Som nedenunder'],...VT];
const fac=[c('tex','Vægge',VT),c('tex2','Øvre etager og gavltrekant',VO),c('col','Farve',PAL),c('col2','Farve på øvre etager',PAL),c('sur','Kant om åbninger',SU),n('nF','Fag på forsiden',0,10,1,''),n('door','Dør i fag nr. (0 = ingen)',0,10,1,''),n('nB','Fag på bagsiden',0,10,1,''),n('nS','Fag på gavle',0,6,1,'')];
const vin=[c('ws','Form',FS),n('ww','Bredde',.4,3,.05),n('wh','Højde',.4,3,.05),n('sill','Brystning',.2,1.8,.05),n('wc','Ruder vandret',1,6,1,''),n('wr','Ruder lodret',1,8,1,''),b('shut','Skodder på forsiden'),b('gw','Vindue i gavltrekant')];
const EN=[['gavl','Gavl'],['halv','Halvvalm'],['valm','Hel valm']];
const ovl=[n('ov','Ovenlysvinduer på forsiden',0,8,1,''),n('ovb','Ovenlysvinduer på bagsiden',0,8,1,''),n('ovw','Ovenlys, bredde',.5,2.4,.05),n('ovh','Ovenlys, højde',.5,2,.05),n('ovy','Ovenlys, plads op ad taget',15,80,1,'%')],sol=[n('sol','Solceller på forsiden, antal på række',0,16,1,''),n('solb','Solceller på bagsiden, antal på række',0,16,1,''),n('solr','Rækker af solceller',1,3,1,''),n('solx','Solcellernes plads langs taget',0,100,1,'%')];
const kv=[n('nd','Kviste',0,5,1,''),n('kw','Kvistbredde',1.2,3,.1),n('kh','Kvisthøjde',.7,1.8,.05),n('ky','Kvistens plads op ad taget',5,45,1,'%')];
const TYPES={
hus:{l:'Hus',G:[
 ['Krop',[n('w','Bredde',3,24,.1),n('d','Dybde',3,16,.1),n('nf','Etager',1,4,1,''),n('fh','Etagehøjde',2.2,4.5,.05),n('zs','Sokkel',0,1.5,.05),n('knee','Trempel',.15,1.6,.05)]],
 ['Tag',[c('roof','Tagform',[['sadel','Sadeltag'],['kam','Kamtakkede gavle'],['valm','Valmtag'],['pult','Ensidigt fald'],['flad','Fladt tag']]),n('pitch','Hældning',8,60,1,'°'),c('endL','Venstre ende af sadeltag',EN),c('endR','Højre ende af sadeltag',EN),n('hvp','Halvvalmens størrelse',15,80,1,'%'),b('ry','Gavl mod vejen'),c('rtex','Tagflade',TT),n('oe','Udhæng ved tagfod',0,1.2,.05),n('og','Udhæng ved gavl',0,1.2,.05)]],
 ['Facade',fac],['Vinduer',vin],
 ['Vinkelbygning',[b('wing','Tilbyg en vinkel (L-form)'),c('wside','Placering',[['for','Foran'],['bag','Bagved']]),n('wpos','Plads langs huset',0,100,1,'%'),n('wgw','Vinklens bredde',2.4,10,.1),n('wgl','Vinklens længde',1.5,14,.1),n('wnf','Vinklens etager',1,4,1,''),c('wend','Vinklens ende',EN)]],
 ['Kviste, skorsten og tagrytter',[...kv,n('nc','Skorstene',0,3,1,''),n('cx','Skorstenens plads (ved én)',5,95,1,'%'),b('lan','Tagrytter med lameller'),n('lanl','Tagrytterens længde',1.5,8,.1),n('lanb','Tagrytterens bredde',1.2,4,.1),n('lanh','Tagrytterens højde',.5,1.8,.05)]],
 ['Ovenlys og solceller',[...ovl,...sol]],
 ['Udenfor',[b('trin','Trappe ved dør'),b('can','Halvtag langs forsiden'),n('cw','Halvtagets bredde',3,24,.1),n('cd','Halvtagets dybde',1.2,5,.1),b('ramp','Læsserampe foran'),n('rw','Rampens bredde',2,24,.1),n('rd','Rampens dybde',1,5,.1),n('rh','Rampens højde',.6,1.6,.05),n('rx','Rampens plads',0,100,1,'%')]],
 ['Skilt',[{k:'sign',l:'Tekst',t:'t'},n('sx','Plads langs forsiden',5,95,1,'%'),n('sz','Højde over jorden',1.5,12,.1)]]],
 D:{w:7.6,d:6.2,nf:1,fh:2.8,zs:.35,knee:.3,roof:'sadel',pitch:45,ry:false,rtex:'tegl',endL:'gavl',endR:'gavl',hvp:40,wend:'gavl',col:'',col2:'',ov:0,ovb:0,ovw:.8,ovh:1.2,ovy:45,sol:0,solb:0,solr:1,solx:70,oe:.35,og:.4,tex:'puds',tex2:'',sur:'sten',nF:3,door:2,doorB:0,nB:2,nS:2,ws:'bue',ww:1,wh:1.3,sill:.85,wc:2,wr:3,shut:true,gw:true,wing:false,wside:'for',wpos:100,wgw:4.2,wgl:4,wnf:1,nd:0,kw:1.7,kh:1.1,ky:18,nc:1,cx:30,lan:false,lanl:3.5,lanb:1.8,lanh:.9,trin:true,can:false,cw:7,cd:2.4,ramp:false,rw:7,rd:2.2,rh:1.1,rx:50,sign:'',sx:50,sz:3,dk:'dor',dw:1,dh:2.1}},
raekke:{l:'Rækkehuse',G:[
 ['Række',[n('n','Antal huse',1,10,1,''),n('w','Bredde pr. hus',3,10,.1),n('d','Dybde',4,14,.1),n('nf','Etager',1,4,1,''),n('fh','Etagehøjde',2.2,4,.05),n('zs','Sokkel',0,1.2,.05),n('knee','Trempel',.15,1.6,.05),b('spejl','Spejlvend hvert andet hus'),b('vari','Hvert andet hus lidt højere'),n('forsk','Forskyd hvert andet hus',0,1.5,.05),n('trap','Trappes op pr. hus (bakke)',0,.8,.05)]],
 ['Tag',[c('roof','Tagform',[['sadel','Sadeltag'],['kam','Kamtakkede gavle'],['pult','Ensidigt fald'],['flad','Fladt tag']]),n('pitch','Hældning',8,60,1,'°'),b('ry','Gavle mod vejen'),c('rtex','Tagflade',TT),n('oe','Udhæng ved tagfod',0,1,.05),n('og','Udhæng ved endegavle',0,1,.05)]],
 ['Facade',fac.filter(f=>!['tex2','col','col2'].includes(f.k))],['Vinduer',vin],
 ['Butik og gadefacade',[c('butik','Stueetage',BUT),c('dpos','Butiksdør',DPOS),b('mark','Markiser over butiksruder'),b('ges','Gesimser'),b('lis','Lisener i siderne'),n('fr','Franske altaner fra etage nr. (0 = ingen)',0,4,1,''),{k:'sign',l:'Skilte, adskilt af komma',t:'t'}]],
 ['Kviste og skorstene',[n('nd','Kvist på hvert hus',0,1,1,''),...kv.slice(1),n('nc','Skorsten på hvert hus',0,1,1,'')]],['Udenfor',[b('trin','Trappe ved dør')]]],
 D:{butik:'ingen',dpos:'midt',mark:false,ges:false,lis:false,fr:0,sign:'',n:4,w:5,d:7.5,nf:2,fh:2.8,zs:.35,knee:.35,spejl:true,vari:false,forsk:0,trap:0,roof:'sadel',pitch:45,ry:false,rtex:'tegl',oe:.25,og:.2,tex:'mursten',sur:'sten',nF:2,door:1,doorB:1,nB:2,nS:2,ws:'bue',ww:1,wh:1.4,sill:.85,wc:2,wr:3,shut:false,gw:true,nd:1,kw:1.7,kh:1.1,ky:15,nc:1,trin:true,dk:'dor',dw:1,dh:2.1}},
kirke:{l:'Kirke',G:[
 ['Skib',[n('sl','Længde',6,30,.1),n('sw','Bredde',4,14,.1),n('sh','Murhøjde',3,10,.1),n('pitch','Taghældning',30,62,1,'°'),c('gavl','Gavle',[['kam','Kamtakkede'],['glat','Glatte']]),n('nv','Vinduer pr. side',1,8,1,'')]],
 ['Tårn',[b('tower','Tårn mod vest'),n('tb','Bredde',3,8,.1),n('th','Murhøjde',6,24,.1),c('tag','Tårntag',[['kam','Sadeltag, kamtakket'],['spir','Spir'],['pyr','Pyramidetag']]),n('sph','Spirets højde',3,20,.1),b('kors','Kors på spiret')]],
 ['Kor og våbenhus',[b('kor','Kor mod øst'),n('kl','Korets længde',2.5,12,.1),n('kw','Korets bredde',3,12,.1),n('kh','Korets murhøjde',2.5,8,.1),b('porch','Våbenhus mod syd')]],
 ['Mure og vinduer',[c('tex','Mure',VT2),c('sur','Kant om åbninger',SU),c('rtex','Tagflade',TT),c('ws','Vinduesform',FS.slice(0,4)),n('ww','Vinduesbredde',.4,2.5,.05),n('wh','Vindueshøjde',.8,6,.05)]]],
 D:{sl:13,sw:7.4,sh:4.8,pitch:50,gavl:'kam',nv:3,tower:true,tb:5.4,th:11,tag:'kam',sph:9,kors:true,kor:true,kl:5,kw:5.4,kh:4,porch:true,tex:'puds',sur:'',rtex:'tegl',ws:'rund',ww:1,wh:2.4}},
signal:{l:'Signalpost',G:[
 ['Krop',[n('w','Bredde',3,12,.1),n('d','Dybde',3,8,.1),n('fh','Etagehøjde',2.4,4.5,.05),n('knee','Trempel',.15,.8,.05)]],
 ['Tag',[c('roof','Tagform',[['sadel','Sadeltag'],['valm','Valmtag'],['flad','Fladt tag']]),n('pitch','Hældning',10,50,1,'°'),c('rtex','Tagflade',TT),n('oe','Udhæng ved tagfod',0,1,.05),n('og','Udhæng ved gavl',0,1,.05)]],
 ['Facade',[c('tex','Vægge',VT),c('sur','Kant om åbninger',SU),n('nF','Store vinduer foran',1,6,1,''),n('nS2','Store vinduer i gavl',1,4,1,''),c('ws','Form på små vinduer',FS)]],
 ['Trappe og skilt',[n('lw','Trappens bredde',.8,2,.05),n('nc','Skorstene',0,1,1,''),{k:'sign',l:'Skilt',t:'t'}]]],
 D:{w:7,d:5,fh:3,knee:.3,roof:'sadel',pitch:28,rtex:'tegl',oe:.5,og:.55,tex:'mursten',sur:'ramme',nF:3,nS2:2,nB:1,ws:'bue',ww:1,wh:1.2,sill:1,wc:2,wr:2,lw:1.05,nc:0,sign:'NEUSTADT',stue:0,shut:false}},
remise:{l:'Remise',G:[
 ['Remise',[n('n','Antal stande',1,8,1,''),n('al','Vinkel mellem spor (0 = lige)',0,15,.5,'°'),n('wf','Bredde pr. stand ved port',4.4,8,.1),n('dep','Dybde',10,28,.5),n('h','Murhøjde',4.6,8,.1)]],
 ['Porte',[n('gw','Portbredde',3,5,.05),n('gh','Porthøjde',3.8,6,.05),c('gs','Portform',FS.slice(0,3))]],
 ['Tag og mure',[n('pitch','Taghældning',8,35,1,'°'),c('rtex','Tagflade',TT),b('sky','Ovenlys'),c('tex','Mure',VT2),c('sur','Kant om porte',SU),n('nw','Vinduer i endevæg',0,10,1,''),c('ws','Vinduesform',FS)]]],
 D:{n:3,al:7.5,wf:5.4,dep:20,h:5.6,gw:3.7,gh:4.6,gs:'bue',pitch:14,rtex:'staal',sky:true,tex:'mursten',sur:'ramme',nw:6,ws:'bue'}},
dreje:{l:'Drejeskive',G:[['Drejeskive',[n('dia','Diameter',10,26,.5),n('bw','Broens bredde',3,5,.1),b('hut','Førerhus'),n('axel','Hul til aksel',2,10,.5,'mm')]]],D:{dia:18,bw:3.4,hut:true,axel:5}},
bro:{l:'Bro',G:[
 ['Bro',[c('art','Brotype',[['viadukt','Buet viadukt'],['gitter','Gitterbro i stål']]),n('w','Bredde',3.5,14,.1),n('hs','Højde til bue eller drager',1.5,14,.1),b('spor','Spormarkering')]],
 ['Viadukt',[n('n','Antal buer',1,6,1,''),n('span','Spændvidde',3,14,.1),n('pier','Pillebredde',.9,4,.1),n('cr','Murværk over bue',.5,2.5,.05),n('par','Brystværn',0,1.4,.05),c('tex','Murværk',VT2.slice(0,3))]],
 ['Gitterbro',[n('gl','Længde',8,33,.5),n('gh','Dragerhøjde',2,6,.1),b('land','Landfæster')]]],
 D:{art:'viadukt',w:5.2,hs:4.5,spor:true,n:3,span:6,pier:1.4,cr:.9,par:.9,tex:'kvader',gl:20,gh:3.4,land:true}},
perron:{l:'Perron',G:[
 ['Perron',[n('l','Længde',8,33,.5),n('w','Bredde',3,10,.1),n('h','Højde',.3,1.2,.02),c('tex','Kant',VT2.slice(0,3)),n('bk','Bænke',0,6,1,'')]],
 ['Perrontag',[c('tag','Tagform',[['v','Sommerfugl (V)'],['sadel','Sadeltag'],['ingen','Intet tag']]),n('rl','Tagets længde',20,100,1,'%'),n('rw','Tagets bredde',2.5,9,.1),n('rh','Fri højde',2.4,4.5,.05),n('pitch','Hældning',4,25,1,'°'),n('n','Søjler',1,10,1,''),c('rtex','Tagflade',TT)]],['Skilt',[{k:'sign',l:'Stationsnavn',t:'t'}]]],
 D:{l:26,w:5,h:.76,tex:'kvader',bk:2,tag:'v',rl:84,rw:4.6,rh:3,pitch:9,n:4,rtex:'staal',sign:'NEUSTADT'}},
hegn:{l:'Hegn og mur',G:[['Hegn og mur',[c('art','Type',[['stakit','Stakit'],['bane','Banehegn'],['mur','Mur'],['arkade','Støttemur med blindbuer']]),n('l','Længde pr. sektion',3,25,.5),n('h','Højde',.6,8,.1),n('n','Antal sektioner',1,8,1,''),c('tex','Murværk',VT2.slice(0,3))]]],D:{art:'arkade',l:18,h:4.4,n:2,tex:'kvader'}}};
/* Byg selv: hovedhus som ovenfor plus en fri liste af tilbygninger */
const HG=TYPES.hus.G.filter(g=>g[0]!=='Vinkelbygning').map(([h,f])=>[h==='Krop'?'Hovedhus':h,f]);
const EF={all:[c('side','Side',[['F','Forside'],['B','Bagside'],['L','Venstre'],['R','Højre']]),n('pos','Plads langs siden',0,100,1,'%'),n('w','Bredde',2,14,.1),n('l','Længde ud fra huset',1.5,14,.1),n('nf','Etager',1,6,1,''),n('fh','Etagehøjde',2.2,4.5,.05)],
 floej:[n('pitch','Taghældning',12,60,1,'°'),c('ende','Fri ende',EN),b('tv','Længe på tværs for enden (T, U eller H)'),n('tvl','Længens længde',4,26,.1),n('tvd','Længens dybde',3,12,.1),n('tvp','Længens forskydning',0,100,1,'%'),c('tve','Længens ender',EN)],kasse:[c('tag','Tag',[['flad','Fladt'],['pult','Skråt ned fra huset']]),n('pitch','Taghældning',6,45,1,'°')],
 taarn:[c('tag','Tårntag',[['spir','Spir'],['pyr','Pyramidetag'],['sadel','Sadeltag'],['kam','Sadeltag, kamtakket'],['flad','Fladt']]),n('sph','Spirets højde',2,16,.1)],
 ud:[c('tex','Vægge',VT),c('sur','Kant om åbninger',SU),c('rtex','Tagflade',TT),n('n','Vinduer pr. etage på forsiden',0,6,1,''),b('dor','Dør på forsiden'),c('ws','Vinduesform',FS),n('ww','Vinduesbredde',.4,2.5,.05),n('wh','Vindueshøjde',.4,3,.05)]};
const extF=k=>[...EF.all.filter(f=>k!=='taarn'||f.k!=='l'),...EF[k],...EF.ud];
const ED={side:'F',pos:50,w:4,l:3.5,nf:1,fh:2.7,pitch:45,tag:'flad',sph:6,tex:'mursten',sur:'sten',rtex:'tegl',n:2,dor:false,ws:'bue',ww:.9,wh:1.2,ende:'gavl',tv:false,tvl:12,tvd:6,tvp:50,tve:'gavl'};
let nid=1;const nyExt=(kind,o={})=>({...ED,...(kind==='taarn'?{w:3.4,nf:3,tag:'spir',n:1,ww:.7}:kind==='kasse'?{w:3.4,l:2.4,tag:'pult',pitch:22,n:1}:{}),kind,id:nid++,...o});
TYPES.byg={l:'Byg selv',ext:1,G:HG,D:{...TYPES.hus.D,w:11,d:7,nf:2,fh:2.7,tex:'mursten',tex2:'',shut:false,nF:4,door:2,nB:3,nc:1,cx:70,pitch:45,ext:[]}};
/* byhuse: en gade, hvor hvert hus er sit eget */
const HF=[{k:'navn',l:'Navn (kun til oversigten)',t:'t'},n('w','Bredde',3.5,16,.1),n('nf','Etager',1,6,1,''),n('fh0','Stueetagens højde',2.6,5,.05),n('fh','Etagehøjde ovenpå',2.3,4,.05),c('butik','Stueetage',BUT),c('dpos','Butiksdør',DPOS),{k:'skilt',l:'Skilt over butikken',t:'t'},b('mark','Markiser'),b('avis','Avisstativer foran butikken'),
 c('tag','Tag og gavl',[['langs','Sadeltag langs gaden'],['gavl','Gavl mod gaden'],['trek','Gavl med brandkam'],['kam','Kamtakket gavl'],['sving','Svungen gavl'],['flad','Fladt tag']]),n('pitch','Taghældning',20,60,1,'°'),c('rtex','Tagflade',TT),n('nd','Kviste mod gaden',0,5,1,''),n('ovb','Ovenlys mod gården',0,4,1,''),b('nc','Skorsten'),
 c('tex','Stueetagens væg',VT),c('col','Stueetagens farve',PAL),c('tex2','Vægge ovenpå',VT),c('col2','Farve ovenpå',PAL),c('sur','Kant om vinduer',SU),b('ges','Gesimser og tandsnit'),b('lis','Lisener i siderne'),n('fr','Franske altaner fra etage nr. (0 = ingen)',0,5,1,''),
 n('nF','Vinduer pr. etage',1,8,1,''),c('ws','Vinduesform',FS),n('ww','Vinduesbredde',.6,2.4,.05),n('wh','Vindueshøjde',.8,2.4,.05)];
const HD={navn:'Hus',w:7,nf:3,fh0:3.5,fh:2.9,butik:'ruder',dpos:'midt',skilt:'',mark:false,avis:false,tag:'langs',pitch:45,rtex:'tegl',nd:2,ovb:0,nc:true,tex:'fuget',col:'#f3efe4',tex2:'puds',col2:'#f3efe4',sur:'ramme',ges:true,lis:false,fr:0,nF:3,ws:'rekt',ww:1.05,wh:1.6};
const nytHus=(o={})=>({...HD,id:nid++,...o});
TYPES.by={l:'Byhuse med butikker',G:[['Fælles for gaden',[n('d','Husenes dybde',5,14,.1),n('zs','Sokkel',0,.8,.05),n('knee','Trempel',.15,1.2,.05),n('nS','Vinduer på endegavle',0,4,1,''),b('trin','Trappe ved dør')]]],D:{d:9,zs:.15,knee:.35,nS:2,trin:true,huse:[]}};
TYPES.kiosk={l:'Pølsevogn og kiosk',G:[
 ['Kiosk',[c('art','Type',[['vogn','Pølsevogn på hjul'],['bar','Pølsebar'],['avis','Aviskiosk'],['pavillon','Pavillon med 6 eller 8 sider']]),n('h','Væghøjde',2,3.6,.05),c('tex','Vægge',VT2),c('col','Farve på vægge',PAL)]],
 ['Mål på vogn, pølsebar og aviskiosk',[n('w','Bredde',2.4,9,.1),n('d','Dybde',1.6,4.5,.1),c('ktag','Aviskioskens tag',[['valm','Valmtag'],['flad','Fladt tag']]),n('lw','Lugens bredde',.8,7,.1),n('lh','Lugens højde',.5,1.8,.05),n('lz','Lugens højde over jorden',.8,1.5,.05),b('klap','Luge klappet op')]],
 ['Mål på pavillon',[c('sider','Antal sider',[['6','6 sider'],['8','8 sider']]),n('dia','Bredde',2.4,6,.1),n('pitch','Taghældning',12,45,1,'°'),n('oe','Tagudhæng',.1,1,.05),b('lant','Lanterne på toppen'),n('lanth','Lanternens højde',.4,1.4,.05),n('luger','Salgsluger',1,3,2,''),c('ind','Plakater',[['menu','Menukort'],['avis','Aviser og blade']]),b('laage','Opslåede låger'),c('col2','Farve på stolper',PAL)]],
 ['Tag, skilt og markise',[c('rtex','Tagflade',TT),{k:'sign',l:'Skilt',t:'t'},b('ts','Stort skilt oven på taget'),b('fig','Hotdog på taget'),b('mark','Stribet markise'),n('md','Markisens dybde',.5,1.8,.05)]],
 ['Foran kiosken',[n('bo','Ståborde',0,6,1,''),n('st','Stativer med aviser eller menu',0,5,1,'')]]],
 D:{art:'vogn',h:2.15,tex:'puds',col:'#f3efe4',w:3.6,d:2,ktag:'valm',lw:2.4,lh:.95,lz:1.2,klap:true,sider:'8',dia:3.6,pitch:24,oe:.5,lant:true,lanth:.8,luger:1,ind:'menu',laage:true,col2:'#e9bf62',rtex:'staal',sign:'PØLSER',ts:false,fig:true,mark:false,md:1,bo:2,st:1}};
/* eksempler: billeder brugeren har vist, bygget som egne varianter */
const GADE=[nytHus({navn:'Bageren',w:7.6,nf:2,butik:'ruder',skilt:'BAGERI',mark:true,nd:3,nF:4,tex2:'puds'}),nytHus({navn:'Porten',w:9,nf:3,butik:'port',skilt:'CENTRUM',tex:'mursten',col:'',tex2:'mursten',col2:'',sur:'sten',ws:'rund',wh:1.8,nF:4,nd:1,ges:true}),nytHus({navn:'Svungen gavl',w:8.4,nf:2,butik:'ruder',skilt:'CAFE',tag:'sving',pitch:46,tex:'puds',col:'#b8402f',tex2:'puds',col2:'#b8402f',nF:4,ww:1,wh:1.5}),nytHus({navn:'Avisbutikken',w:8,nf:4,fh:2.8,butik:'buer',avis:true,skilt:'AVISER',tag:'langs',pitch:35,rtex:'skifer',tex:'fuget',tex2:'puds',nF:4,fr:3,wh:1.8,nd:0,lis:true})];
const PRE={kiosk:[['Pølsevogn',{}],
 ['Pølsebar med markise',{art:'bar',h:2.7,tex:'staal',col:'#9aa7ad',w:6.4,d:2.8,lw:3,lh:1.05,lz:1.15,klap:false,mark:true,md:1.2,sign:'PØLSEBAR',ts:true,fig:false,bo:2,st:0}],
 ['Pavillon med 8 sider',{art:'pavillon',h:2.6,tex:'puds',col:'#4a4f55',sign:'GRILL',bo:2,st:0}],
 ['Aviskiosk',{art:'avis',h:2.5,tex:'braedder',col:'',w:4.2,d:2.6,lw:1.8,lh:1,lz:1.05,klap:false,mark:false,rtex:'skifer',sign:'AVISER',fig:false,bo:0,st:3}],
 ['Avispavillon med 6 sider',{art:'pavillon',sider:'6',dia:3.2,h:2.5,pitch:34,oe:.35,lant:false,tex:'braedder',col:'#1f4a3c',col2:'#f3efe4',ind:'avis',laage:false,sign:'AVISER',rtex:'skifer',bo:0,st:2}]],
by:[['Gågade med fire huse',{huse:GADE}],
 ['Torvet med gavlhuse',{huse:[nytHus({navn:'Gult hus',w:9,nf:2,tag:'langs',butik:'ruder',col:'#e9bf62',tex:'puds',col2:'#e9bf62',skilt:'APOTEK',nd:3,lis:true}),nytHus({navn:'Rød gavl',w:8,nf:2,tag:'sving',col:'#b8402f',tex:'puds',col2:'#b8402f',butik:'ruder',skilt:'RESTAURANT',mark:true}),nytHus({navn:'Grøn gavl',w:9,nf:2,fh:3.6,tag:'trek',pitch:45,col:'#b9d8bd',tex:'puds',col2:'#b9d8bd',butik:'ruder',skilt:'VIN',nF:3,ws:'rund',ww:1.5,wh:2.3,lis:true}),nytHus({navn:'Bindingsværk',w:5.4,nf:2,fh0:2.8,fh:2.5,tag:'gavl',tex:'puds',col:'#f3efe4',tex2:'bindingsvaerk',col2:'#e9bf62',butik:'ruder',sur:'',ges:false,nF:3,ww:.8,wh:1.1,skilt:''})]}],
 ['Storbyfacader',{d:11,huse:[nytHus({navn:'Hvidt hus',w:14,nf:5,fh0:4,fh:3,butik:'ruder',skilt:'MODE',tag:'flad',nF:7,fr:4,wh:1.8,nd:0,nc:false}),nytHus({navn:'Rødt hus',w:7,nf:5,fh0:3.6,fh:2.8,butik:'ruder',dpos:'venstre',tex:'puds',col:'#4a4f55',col2:'#b8402f',tag:'langs',pitch:40,nF:3,wh:1.5,skilt:'SKO',nd:2})]}]],
byg:[['Gård med længe på tværs',{w:14,d:7.4,nf:1,fh:2.7,zs:.2,knee:.5,tex:'puds',sur:'',ws:'rekt',nF:7,door:4,nB:4,pitch:47,endL:'halv',endR:'halv',hvp:38,ov:3,ovb:1,ovw:.8,ovh:1.3,nc:1,cx:38,oe:.25,og:.15,
  ext:[nyExt('floej',{side:'B',pos:55,w:5.6,l:8,fh:2.5,tex:'puds',sur:'',ws:'rekt',ww:.6,wh:.7,n:2,pitch:45,tv:true,tvl:17,tvd:6.2,tvp:35})]}],
 ['Gård med valmet hjørne',{w:17,d:7,nf:1,fh:2.6,zs:.15,knee:.3,tex:'puds',sur:'',ws:'rekt',ww:.95,wh:1.35,nF:7,door:3,nB:6,pitch:42,endL:'gavl',endR:'valm',ov:2,ovy:35,sol:0,solb:7,solr:1,solx:30,nc:0,oe:.3,rtex:'tegl',
  ext:[nyExt('floej',{side:'F',pos:100,w:7,l:11,fh:2.6,tex:'puds',sur:'',ws:'rekt',wh:1.35,pitch:42,tv:true,tvl:11,tvd:7.4,tvp:60})]}],
 ['Villa med tårn og fløj',{tex:'puds',tex2:'bindingsvaerk',sur:'',ws:'rekt',cx:60,ext:[nyExt('taarn',{side:'L',pos:15,tex:'puds',sur:'',rtex:'skifer',ws:'rekt'}),nyExt('floej',{side:'F',pos:96,w:4.4,l:3.2,nf:2,tex:'mursten',ws:'rekt'}),nyExt('kasse',{side:'R',pos:50,w:4,l:2.6,tex:'braedder',sur:'',rtex:'staal',ws:'rekt'})]}],
 ['Kun hovedhus',{ext:[]}],
 ['Gård med to fløje',{w:16,nf:1,nF:6,door:3,nd:2,tex:'puds',ext:[nyExt('floej',{side:'F',pos:0,w:5,l:6,tex:'puds'}),nyExt('floej',{side:'F',pos:100,w:5,l:6,tex:'bindingsvaerk',sur:'',ws:'rekt'})]}],
 ['Skole med fløj i hver ende',{w:14,nf:2,nF:6,door:3,sign:'SKOLE',sz:3.2,nc:2,ext:[nyExt('floej',{side:'L',w:5.4,l:5,n:2}),nyExt('floej',{side:'R',w:5.4,l:5,n:2}),nyExt('taarn',{side:'B',pos:50,nf:4,tag:'pyr',rtex:'tegl'})]}],
 ['Fabrik',{w:16,d:8,nf:2,fh:3.2,roof:'flad',rtex:'glat',tex:'mursten',nF:6,ww:1.6,wh:1.7,wc:4,wr:4,nc:0,ext:[nyExt('kasse',{side:'R',w:6,l:5,tag:'flad',tex:'mursten',n:2}),nyExt('taarn',{side:'F',pos:20,w:3,nf:4,tag:'flad',dor:true})]}]],
hus:[['Banevogterhus',{}],
 ['Bindingsværkshus',{w:9,d:6.6,nf:2,fh:2.6,zs:.3,tex:'bindingsvaerk',sur:'',ws:'rekt',nF:4,door:2,nB:3,nS:2,ww:.95,wh:1.15,pitch:48,nc:1,cx:70,wing:false,rtex:'tagsten'}],
 ['Vinkelhus',{w:11,d:6.4,nf:1,tex:'mursten',sur:'sten',nF:5,door:2,nB:4,wing:true,wpos:100,wgw:4.8,wgl:4.4,wnf:1,nd:1,shut:false,rtex:'tegl',cx:22}],
 ['Stationsbygning',{w:12.5,d:7,nf:2,fh:3.2,zs:.15,pitch:27,tex:'mursten',sur:'ramme',nF:6,door:3,nB:6,nS:3,shut:false,can:true,cw:12.5,cd:2.6,sign:'NEUSTADT',sx:50,sz:3.55,nc:2,rtex:'staal',wh:1.5}],
 ['Pakhus',{w:12,d:8,nf:2,fh:3,zs:0,pitch:30,tex:'braedder',sur:'',nF:3,door:0,nB:3,nS:2,ws:'rekt',ww:1.8,wh:1,sill:1.4,wc:3,wr:1,shut:false,gw:false,lan:true,lanl:4.4,lanb:2.4,lanh:1,nc:0,ramp:true,rw:12,rd:2.4,rh:1.1,rtex:'boelge',sign:'GODS & CO',sx:76,sz:3.45,_ops:{hus:{F:[{k:'port',cx:2.6,z:1.1,w:2.2,h:2.2,s:'rekt',c:1,r:1},{k:'port',cx:6,z:1.1,w:2.2,h:2.2,s:'rekt',c:1,r:1},{k:'vin',cx:9.4,z:1.9,w:1.8,h:1,s:'rekt',c:3,r:1},{k:'vin',cx:2.6,z:4.4,w:1.8,h:1,s:'rekt',c:3,r:1},{k:'vin',cx:6,z:4.4,w:1.8,h:1,s:'rekt',c:3,r:1},{k:'vin',cx:9.4,z:4.4,w:1.8,h:1,s:'rekt',c:3,r:1}]}}}],
 ['Valmvilla',{w:10,d:8,nf:2,roof:'valm',pitch:38,tex:'puds',sur:'ramme',ws:'rekt',nF:3,door:2,nB:3,nS:3,oe:.5,shut:true,nc:1,cx:50,rtex:'skifer'}],
 ['Moderne, fladt tag',{w:10,d:7,nf:2,roof:'flad',rtex:'glat',tex:'klink',sur:'',ws:'rekt',nF:4,door:1,nB:3,nS:2,ww:1.7,wh:1.5,wc:2,wr:1,shut:false,nc:0}]],
raekke:[['Murstensrække',{}],['Rækkehuse med butikker',{n:5,w:5.6,nf:2,fh:3,butik:'ruder',mark:true,ges:true,sign:'BAGER, SLAGTER, BLOMSTER, FRISØR, KIOSK',spejl:false,nF:3,nd:1,door:2}],['Gavlhuse mod gaden',{n:4,ry:true,roof:'kam',pitch:50,tex:'puds',sur:'ramme',w:5.4,vari:true,nd:0,nF:2,rtex:'tagsten',nc:0,ws:'rekt'}],['Byggeforening',{n:6,w:4.6,nf:2,nd:0,pitch:40,tex:'mursten',forsk:0,rtex:'skifer'}],['Moderne på bakke',{n:4,roof:'flad',rtex:'glat',tex:'klink',sur:'',trap:.5,ws:'rekt',ww:1.5,wc:2,wr:1,nd:0,nc:0,forsk:.8}]],
kirke:[['Dansk landsbykirke',{}],['Bykirke med spir',{sl:18,sw:9,sh:7,gavl:'glat',nv:4,tb:6,th:16,tag:'spir',sph:14,tex:'mursten',sur:'sten',ws:'spids',ww:1.4,wh:4,kl:6,kw:6.4,kh:6,porch:false,rtex:'skifer',pitch:52}],['Lille kapel',{sl:9,sw:6,sh:3.8,tower:false,kor:true,kl:3.2,kw:4.2,kh:3,porch:false,gavl:'glat',nv:2,wh:1.8,ws:'spids',tex:'klink',rtex:'tagsten'}]],
signal:[['Signalpost i mursten',{}],['Signalpost i bindingsværk',{tex:'bindingsvaerk',sur:'',ws:'rekt',roof:'valm',pitch:32}]],
remise:[['Buet remise, 3 stande',{}],['Lige remise, 2 stande',{n:2,al:0,wf:5.8,dep:22,nw:6}],['Lokskur, 1 stand',{n:1,al:0,wf:6,dep:14,nw:4,tex:'braedder',sur:'',gs:'rekt'}]],
dreje:[['18 m med førerhus',{}],['Lille, 12 m',{dia:12,hut:false}]],
bro:[['Viadukt, 3 buer',{}],['Gitterbro',{art:'gitter',hs:5}],['Vejbro, 1 bue',{n:1,span:9,hs:2,w:7,spor:false,tex:'mursten'}]],
perron:[['Ø-perron',{}],['Sideperron, sadeltag',{tag:'sadel',w:4.4,rw:4,pitch:16,n:3,l:20}]],
hegn:[['Støttemur',{}],['Banehegn',{art:'bane',h:1.2,l:20,n:4}],['Stakit',{art:'stakit',h:1.1,l:12,n:6}],['Havemur',{art:'mur',h:2,l:15,n:4,tex:'mursten'}]]};
const BASE={type:'hus',scale:87,t:2,td:1,kerf:.15,fit:.08,sw:400,sh:300,gap:2,edge:4,tf:1,led:3,cable:true,direct:false,rj:'skjult',vj:'skjult',tagp:'auto',flv:.1,fld:.1,luft:.05,deck:true,nw:1};
const fresh=()=>({...BASE,p:Object.fromEntries(Object.entries(TYPES).map(([k,v])=>[k,JSON.parse(JSON.stringify(v.D))])),ops:{},pre:{}});
const {hus,byg,by,raekke,kiosk,...andre}=TYPES;
TYPES.by.D.huse=JSON.parse(JSON.stringify(GADE));
root.DATA={HF,HD,nytHus,extF,nyExt,ED,TYPES:{hus,byg,by,raekke,kiosk,...andre},PRE,BASE,fresh,FS};
})(typeof window!=='undefined'?window:globalThis);
