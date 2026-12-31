// Catálogo do provador. Todas as vistas seguem a ordem frente, lateral direita,
// costas e lateral esquerda, em um quadro de 418 × 820 px, com a mesma pose.
const ProvadorCatalogo = (() => {
  const raiz = 'assets/provador/';
  const base = [0, 1, 2, 3].map(n => raiz + 'base-' + n + '.webp');
  const lookCasual = [0, 1, 2, 3].map(n => raiz + 'look-casual-' + n + '.webp');
  const waists = [
    [[0,362],[190,362],[205,360],[210,359],[225,363],[245,365],[260,365],[276,363],[290,365],[418,365]],
    [[0,380],[200,380],[230,370],[247,359],[260,361],[280,364],[300,368],[418,368]],
    [[0,393],[418,393]],
    [[0,368],[108,367],[120,363],[137,361],[149,362],[166,373],[185,383],[418,383]]
  ];
  const cuffs = [
    [[0,720],[195,721],[200,721],[210,718],[220,714],[230,716],[240,717],[245,721],[253,720],[260,714],[270,712],[280,716],[290,716],[418,716]],
    [[0,727],[179,727],[190,727],[202,726],[215,724],[230,716],[240,713],[418,713]],
    [[0,732],[140,728],[150,731],[170,734],[190,733],[200,732],[210,734],[230,732],[240,726],[418,726]],
    [[0,712],[150,712],[160,717],[175,724],[190,727],[200,727],[418,727]]
  ];
  const pct = ([x,y]) => (x / 418 * 100).toFixed(3) + '% ' + (y / 820 * 100).toFixed(3) + '%';
  const poly = pts => 'polygon(' + pts.map(pct).join(',') + ')';
  // As primeiras peças reaproveitam os recortes aprovados do look. Novas peças
  // podem fornecer uma imagem de camada transparente por ângulo, sem clip.
  function recortes(slot) {
    return lookCasual.map((src, i) => {
      const waist = waists[i], cuff = cuffs[i];
      const regions = {
        blusa: [[0,228],[418,228],...waist.slice().reverse()],
        calca: [...waist,...cuff.slice().reverse()],
        tenis: [...cuff,[418,820],[0,820]]
      };
      return {src, clip: poly(regions[slot])};
    });
  }
  const slots = [
    {id:'blusa',label:'Blusa'},
    {id:'calca',label:'Calça'},
    {id:'tenis',label:'Tênis'},
    {id:'sobreposicao',label:'Sobreposição'}
  ];
  const items = [
    {id:'camiseta-preta',slot:'blusa',name:'Camiseta preta',thumb:raiz+'shirt.webp',views:recortes('blusa')},
    {id:'jeans-azul',slot:'calca',name:'Jeans azul',thumb:raiz+'jeans.webp',views:recortes('calca')},
    {id:'all-star-amarelo',slot:'tenis',name:'All Star amarelo',thumb:raiz+'shoes.webp',views:recortes('tenis')},
    {id:'bolero-geometrico',slot:'sobreposicao',label:'Bolero',name:'Bolero geométrico curto',thumb:raiz+'bolero-thumb.webp',views:[0,1,2,3].map(n=>({src:raiz+'bolero-'+n+'.webp'}))},
    {id:'kimono-preto',slot:'sobreposicao',label:'Kimono',name:'Kimono preto longo',thumb:raiz+'kimono-thumb.webp',views:[0,1,2,3].map(n=>({src:raiz+'kimono-solto-'+n+'.webp'})),modos:{solto:{label:'Solto',views:[0,1,2,3].map(n=>({src:raiz+'kimono-solto-'+n+'.webp'}))},dentro:{label:'Por dentro',views:[0,1,2,3].map(n=>({src:raiz+'kimono-dentro-'+n+'.webp'})),requerParteDeBaixo:true}}}
  ];
  const looks = [{ids:['camiseta-preta','jeans-azul','all-star-amarelo'],views:lookCasual}];
  return {base,slots,items,looks};
})();
