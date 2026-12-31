// Provador em imagens: o estado das peças é independente da vista selecionada.
const Provador = (() => {
  const catalogo = ProvadorCatalogo;
  const nomes = ['Frente','Lateral direita','Costas','Lateral esquerda'];
  let vista = 0, escolhidas = {}, modo = 'solto';
  const itensPorId = new Map(catalogo.items.map(item=>[item.id,item]));
  const escHtml = s => String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const selecionadas = () => catalogo.slots.map(slot=>itensPorId.get(escolhidas[slot.id])).filter(Boolean);
  const vestePrimeiroLook = () => catalogo.looks[0]?.ids.every(id=>escolhidas[itensPorId.get(id)?.slot]===id);
  function limpar() { escolhidas = {}; vista = 0; modo = 'solto'; }
  function montar(main) {
    main.innerHTML = '<div class="provador-titulo"><h2>Provador</h2></div>'+
      '<div class="provador-card">'+
        '<div class="provador-stage" aria-label="Prévia da bonequinha">'+
          '<div class="provador-avatar" role="img" aria-label="Bonequinha de frente">'+
            '<img data-pv-base alt="" draggable="false">'+
            catalogo.slots.map(slot=>'<img data-pv-layer="'+escHtml(slot.id)+'" alt="" draggable="false" hidden>').join('')+
          '</div>'+
          '<button class="provador-rotate provador-prev" data-pv-prev type="button" aria-label="Girar 90 graus para a esquerda">‹</button>'+
          '<button class="provador-rotate provador-next" data-pv-next type="button" aria-label="Girar 90 graus para a direita">›</button>'+
        '</div>'+
        '<div class="provador-view"><span data-pv-angle aria-live="polite">Frente · 0°</span><span class="provador-dots" aria-hidden="true">'+nomes.map(()=>'<i></i>').join('')+'</span></div>'+
        '<section class="provador-picker">'+
          '<div class="provador-toolbar"><h3>Escolha as peças</h3><button type="button" class="provador-all" data-pv-all>Vestir tudo</button></div>'+
          '<div class="provador-mode-row" data-pv-modes hidden><div class="provador-mode-label">Como usar o kimono</div><div role="group" aria-label="Modo de vestir o kimono" class="provador-modes"><button type="button" data-pv-mode="solto" aria-pressed="true">Solto</button><button type="button" data-pv-mode="dentro" aria-pressed="false">Por dentro</button></div><small data-pv-mode-hint hidden>Escolha uma calça ou saia para usar por dentro.</small></div>'+
          '<div class="provador-grid">'+ 
            catalogo.items.map(item=>'<button class="provador-item" type="button" data-pv-piece="'+escHtml(item.id)+'" aria-pressed="false">'+
              '<span class="provador-thumb"><img src="'+escHtml(item.thumb)+'" alt=""><span class="provador-check" aria-hidden="true">✓</span></span>'+
              '<b>'+escHtml(item.label||catalogo.slots.find(s=>s.id===item.slot)?.label)+'</b><small>'+escHtml(item.name)+'</small></button>').join('')+
          '</div>'+
        '</section>'+
      '</div>';
    const q = s=>main.querySelector(s);
    const avatar = q('.provador-avatar'), base = q('[data-pv-base]'), stage = q('.provador-stage');
    const angle = q('[data-pv-angle]'), all = q('[data-pv-all]'), modeRow = q('[data-pv-modes]'), looseButton=q('[data-pv-mode="solto"]'), tuckedButton=q('[data-pv-mode="dentro"]'), modeHint=q('[data-pv-mode-hint]');
    const dots = [...main.querySelectorAll('.provador-dots i')], tiles = [...main.querySelectorAll('[data-pv-piece]')];
    const layers = Object.fromEntries(catalogo.slots.map(slot=>[slot.id,q('[data-pv-layer="'+slot.id+'"]')]));
    function desenhar() {
      const ativos=selecionadas(), completo=catalogo.looks.find(look=>look.ids.every(id=>ativos.some(item=>item.id===id)));
      const kimono=itensPorId.get(escolhidas.sobreposicao), temParteDeBaixo=Boolean(escolhidas.calca||escolhidas.saia);
      if(!kimono?.modos||!temParteDeBaixo)modo='solto';
      modeRow.hidden=!kimono?.modos;
      tuckedButton.disabled=!temParteDeBaixo;
      looseButton.setAttribute('aria-pressed',String(modo==='solto'));
      tuckedButton.setAttribute('aria-pressed',String(modo==='dentro'));
      modeHint.hidden=temParteDeBaixo;
      base.src = completo ? completo.views[vista] : catalogo.base[vista];
      for(const slot of catalogo.slots) {
        const layer=layers[slot.id], item=itensPorId.get(escolhidas[slot.id]), view=(item?.modos?.[modo]?.views||item?.views)?.[vista];
        layer.hidden=!view||Boolean(completo?.ids.includes(item?.id));
        if(view){layer.src=view.src;layer.style.clipPath=view.clip||'none';}
        else {layer.removeAttribute('src');layer.style.clipPath='none';}
      }
      angle.textContent=nomes[vista]+' · '+90*vista+'°';
      dots.forEach((dot,i)=>dot.classList.toggle('on',i===vista));
      tiles.forEach(tile=>{let item=itensPorId.get(tile.dataset.pvPiece);tile.setAttribute('aria-pressed',String(escolhidas[item.slot]===item.id))});
      all.textContent=vestePrimeiroLook()?'Retirar tudo':'Vestir tudo';
      avatar.setAttribute('aria-label','Bonequinha · '+nomes[vista]+(ativos.length?' · '+ativos.map(item=>item.name).join(', '):' · roupa íntima básica'));
    }
    function girar(delta) { vista=(vista+delta+4)%4;desenhar(); }
    looseButton.onclick=()=>{modo='solto';desenhar()};
    tuckedButton.onclick=()=>{if(escolhidas.calca||escolhidas.saia){modo='dentro';desenhar()}};
    q('[data-pv-prev]').onclick=()=>girar(-1);
    q('[data-pv-next]').onclick=()=>girar(1);
    tiles.forEach(tile=>tile.onclick=()=>{const item=itensPorId.get(tile.dataset.pvPiece);if(!item)return;if(escolhidas[item.slot]===item.id)delete escolhidas[item.slot];else escolhidas[item.slot]=item.id;desenhar()});
    all.onclick=()=>{if(vestePrimeiroLook())escolhidas={};else {for(const id of catalogo.looks[0]?.ids||[]){const item=itensPorId.get(id);if(item)escolhidas[item.slot]=item.id;}}desenhar()};
    let inicio=null;
    stage.addEventListener('pointerdown',e=>{if(!e.target.closest('button'))inicio={x:e.clientX,y:e.clientY,id:e.pointerId}});
    stage.addEventListener('pointerup',e=>{if(!inicio||e.pointerId!==inicio.id)return;const dx=e.clientX-inicio.x,dy=e.clientY-inicio.y;inicio=null;if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)*1.2)girar(dx<0?1:-1)});
    stage.addEventListener('pointercancel',()=>inicio=null);
    // Aquecer o cache das quatro poses sem bloquear a primeira renderização.
    const urls=new Set([...catalogo.base,...catalogo.items.flatMap(item=>[...item.views,...Object.values(item.modos||{}).flatMap(m=>m.views)].map(view=>view.src)),...catalogo.looks.flatMap(look=>look.views)]);
    urls.forEach(src=>{let img=new Image();img.src=src;});
    desenhar();
  }
  return {montar,limpar};
})();
function renderProvador(){Provador.montar(document.getElementById('main'))}
