// Provador: cada peça e modo permanece selecionado ao girar a bonequinha.
const Provador = (() => {
  const catalogo = ProvadorCatalogo;
  const nomes = ['Frente','Lateral direita','Costas','Lateral esquerda'];
  let vista=0, escolhidas={}, modos={}, categoria='todas';
  const itensPorId = new Map(catalogo.items.map(item=>[item.id,item]));
  const escHtml = s => String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const selecionadas=()=>catalogo.slots.map(slot=>itensPorId.get(escolhidas[slot.id])).filter(Boolean);
  const vestePrimeiroLook=()=>catalogo.looks[0]?.ids.every(id=>escolhidas[itensPorId.get(id)?.slot]===id);
  const parteDeBaixo=()=>Boolean(escolhidas.calca);
  const modoItem=item=>item?.modos?(modos[item.id]||item.defaultModo||Object.keys(item.modos)[0]):null;
  function limpar(){escolhidas={};vista=0;modos={};categoria='todas'}
  function montar(main){
    main.innerHTML='<div class="provador-titulo"><h2>Provador</h2></div>'+
      '<div class="provador-card"><div class="provador-stage" aria-label="Prévia da bonequinha">'+
      '<div class="provador-avatar" role="img" aria-label="Bonequinha de frente"><img data-pv-base alt="" draggable="false">'+
      catalogo.slots.map(slot=>'<img data-pv-layer="'+escHtml(slot.id)+'" alt="" draggable="false" hidden>').join('')+'<img data-pv-cintura alt="" draggable="false" hidden><img data-pv-cabelo alt="" draggable="false" hidden></div>'+
      '<button class="provador-rotate provador-prev" data-pv-prev type="button" aria-label="Girar 90 graus para a esquerda">‹</button>'+
      '<button class="provador-rotate provador-next" data-pv-next type="button" aria-label="Girar 90 graus para a direita">›</button></div>'+
      '<div class="provador-view"><span data-pv-angle aria-live="polite">Frente · 0°</span><span class="provador-dots" aria-hidden="true">'+nomes.map(()=>'<i></i>').join('')+'</span></div>'+
      '<section class="provador-picker"><div class="provador-toolbar"><h3>Escolha as peças</h3><button type="button" class="provador-all" data-pv-all>Vestir tudo</button></div>'+
      '<div data-pv-modes class="provador-mode-list"></div>'+
      '<div class="provador-filtros" aria-label="Filtrar peças">'+[['todas','Todas'],['blusa','Blusas'],['calca','Calças, saias e shorts'],['vestido','Vestidos'],['sobreposicao','Sobreposições'],['tenis','Calçados'],['acessorio','Cangas']].map(([id,label])=>'<button class="provador-filtro" type="button" data-pv-category="'+id+'">'+label+'</button>').join('')+'</div>'+
      '<div class="provador-grid">'+catalogo.items.map(item=>'<button class="provador-item" type="button" data-pv-piece="'+escHtml(item.id)+'" aria-pressed="false">'+
      '<span class="provador-thumb"><img src="'+escHtml(item.thumb)+'" alt="" loading="lazy"><span class="provador-check" aria-hidden="true">✓</span></span><b>'+
      escHtml(item.label||catalogo.slots.find(s=>s.id===item.slot)?.label)+'</b><small>'+escHtml(item.name)+'</small></button>').join('')+'</div></section></div>';
    const q=s=>main.querySelector(s),avatar=q('.provador-avatar'),base=q('[data-pv-base]'),stage=q('.provador-stage'),angle=q('[data-pv-angle]'),all=q('[data-pv-all]'),modeList=q('[data-pv-modes]');
    const dots=[...main.querySelectorAll('.provador-dots i')],tiles=[...main.querySelectorAll('[data-pv-piece]')],filters=[...main.querySelectorAll('[data-pv-category]')];
    const layers=Object.fromEntries(catalogo.slots.map(slot=>[slot.id,q('[data-pv-layer="'+slot.id+'"]')]));
    function definirImg(layer,view,z){
      layer.hidden=!view;
      if(!view){layer.removeAttribute('src');return}
      if(layer.getAttribute('src')!==view.src)layer.src=view.src;
      layer.style.clipPath=view.clip||'none';layer.style.zIndex=z;
      layer.style.height=view.frames?view.frames*100+'%':'100%';
      layer.style.top=view.frames?-view.frame*100+'%':'0';
      layer.style.bottom='auto';
    }
    function desenhar(){
      const ativos=selecionadas(),completo=catalogo.looks.find(look=>look.ids.every(id=>ativos.some(item=>item.id===id)));
      const temParteDeBaixo=parteDeBaixo();
      const roupa=Boolean(escolhidas.blusa||escolhidas.calca||escolhidas.vestido||escolhidas.sobreposicao);
      base.src=completo?completo.views[vista]:catalogo.base[vista];
      for(const item of ativos)if(item.modos?.[modoItem(item)]?.requerParteDeBaixo&&!temParteDeBaixo)modos[item.id]=item.defaultModo||Object.keys(item.modos)[0];
      const blusa=itensPorId.get(escolhidas.blusa),sobreposicao=itensPorId.get(escolhidas.sobreposicao),parteBaixa=itensPorId.get(escolhidas.calca);
      const topDentro=modoItem(blusa)==='dentro',outerDentro=modoItem(sobreposicao)==='dentro';
      const carregando=modoItem(itensPorId.get(escolhidas.acessorio))==='braco';
      const mangas=Boolean(sobreposicao||['camiseta-preta','camiseta-samurai','camiseta-running','blusa-tropical','body-listrado'].includes(escolhidas.blusa)|| (escolhidas.vestido&&escolhidas.vestido!=='jardineira'));
      for(const slot of catalogo.slots){
        const item=itensPorId.get(escolhidas[slot.id]),mode=item?.modos?.[modoItem(item)],layer=layers[slot.id];
        let views=mode?.views||item?.views,z={blusa:4,calca:2,tenis:6,sobreposicao:5,vestido:3,acessorio:7}[slot.id];
        if(slot.id==='blusa'&&temParteDeBaixo){
          views=mode?.comboViews||(mode?.requerParteDeBaixo?mode.views:item?.comboViews)||views;
          if(item?.underBottom)z=1;
        }
        if(slot.id==='acessorio'){
          if(roupa)views=carregando?(mangas?mode?.sleevePoseViews:mode?.poseViews)||mode?.comboViews||views:mode?.comboViews||views;
          else z=3; // exact approved pose; shoes remain visible above the canga pose
        }
        if(slot.id==='sobreposicao'&&mode?.requerParteDeBaixo)z=5;
        definirImg(layer,completo?.ids.includes(item?.id)?null:views?.[vista],z);
      }
      definirImg(q('[data-pv-cintura]'),temParteDeBaixo&&(topDentro||outerDentro)?(outerDentro?parteBaixa?.cinturaAlta:parteBaixa?.cinturaNormal)?.[vista]:null,6);
      definirImg(q('[data-pv-cabelo]'),vista===2&&roupa&&(carregando||outerDentro)?{src:'assets/provador/cabelo-costas.webp'}:null,8);
      modeList.innerHTML=ativos.filter(item=>item.modos).map(item=>'<div class="provador-mode-row"><div class="provador-mode-label">Como usar: '+escHtml(item.name)+'</div><div role="group" class="provador-modes">'+
        Object.entries(item.modos).map(([key,mode])=>'<button type="button" data-pv-id="'+escHtml(item.id)+'" data-pv-mode="'+escHtml(key)+'" aria-pressed="'+(modoItem(item)===key)+'"'+(mode.requerParteDeBaixo&&!temParteDeBaixo?' disabled':'')+'>'+escHtml(mode.label)+'</button>').join('')+
        '</div>'+(!temParteDeBaixo&&Object.values(item.modos).some(mode=>mode.requerParteDeBaixo)?'<small>Escolha uma calça ou saia para usar por dentro.</small>':'')+'</div>').join('');
      modeList.querySelectorAll('[data-pv-mode]').forEach(b=>b.onclick=()=>{modos[b.dataset.pvId]=b.dataset.pvMode;desenhar()});
      angle.textContent=nomes[vista]+' · '+90*vista+'°';dots.forEach((dot,i)=>dot.classList.toggle('on',i===vista));
      tiles.forEach(tile=>{const item=itensPorId.get(tile.dataset.pvPiece);tile.setAttribute('aria-pressed',String(escolhidas[item.slot]===item.id));tile.hidden=!(categoria==='todas'||categoria===item.slot)});
      filters.forEach(button=>button.setAttribute('aria-pressed',String(categoria===button.dataset.pvCategory)));
      all.textContent=vestePrimeiroLook()?'Retirar tudo':'Vestir tudo';
      avatar.setAttribute('aria-label','Bonequinha · '+nomes[vista]+(ativos.length?' · '+ativos.map(item=>item.name).join(', '):' · roupa íntima básica'));
    }
    function girar(delta){vista=(vista+delta+4)%4;desenhar()}
    q('[data-pv-prev]').onclick=()=>girar(-1);q('[data-pv-next]').onclick=()=>girar(1);
    filters.forEach(button=>button.onclick=()=>{categoria=button.dataset.pvCategory;desenhar()});
    tiles.forEach(tile=>tile.onclick=()=>{
      const item=itensPorId.get(tile.dataset.pvPiece);if(!item)return;
      if(escolhidas[item.slot]===item.id)delete escolhidas[item.slot];
      else{
        if(item.slot==='vestido'){delete escolhidas.blusa;delete escolhidas.calca}
        if(item.slot==='blusa'||item.slot==='calca')delete escolhidas.vestido;
        escolhidas[item.slot]=item.id;
      }desenhar()
    });
    all.onclick=()=>{if(vestePrimeiroLook()){escolhidas={};modos={}}else{delete escolhidas.vestido;for(const id of catalogo.looks[0]?.ids||[]){const item=itensPorId.get(id);if(item)escolhidas[item.slot]=item.id}}desenhar()};
    let inicio=null;stage.addEventListener('pointerdown',e=>{if(!e.target.closest('button'))inicio={x:e.clientX,y:e.clientY,id:e.pointerId}});
    stage.addEventListener('pointerup',e=>{if(!inicio||e.pointerId!==inicio.id)return;const dx=e.clientX-inicio.x,dy=e.clientY-inicio.y;inicio=null;if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)*1.2)girar(dx<0?1:-1)});
    stage.addEventListener('pointercancel',()=>inicio=null);
    // Load the base poses in advance, but fetch the new clothing atlases on demand.
    for(const src of [...catalogo.base,...catalogo.looks.flatMap(l=>l.views)]){const img=new Image();img.src=src}
    desenhar();
  }
  return {montar,limpar};
})();
function renderProvador(){Provador.montar(document.getElementById('main'))}
