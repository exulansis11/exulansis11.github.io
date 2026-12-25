(() => {
  const figura = document.querySelector('figure');
  const tela = figura.querySelector('canvas');
  const ctx = tela.getContext('2d');
  if (!ctx) return;

  const botao = figura.querySelector('button');
  const legenda = figura.querySelector('[aria-live]');
  const problema = legenda.textContent;
  const movimentoReduzido = matchMedia('(prefers-reduced-motion: reduce)');
  const estilo = getComputedStyle(tela);
  const cor = nome => estilo.getPropertyValue('--' + nome).trim();

  // Coordenadas em uma tela de 100 unidades, com a caixa entre 14 e 86.
  const proteina = [
    [-19, 9], [-24, 3], [-22,-5], [-16,-10], [-15,-18], [-7,-21],
    [0,-17], [8,-19], [14,-13], [8,-8], [1,-10], [-6,-13],
    [-9,-5], [-16,-2], [-12,5], [-5,1], [2,-3], [6,4],
    [-1,8], [-9,11], [-14,17], [-6,21], [1,17], [9,19],
    [15,14], [11,9]
  ];
  const ligante = Array.from({length: 6}, (_, i) => {
    const angulo = i * Math.PI / 3;
    return [17.5 + 6 * Math.cos(angulo), 1 + 6 * Math.sin(angulo)];
  });
  const lado = 72;
  const envolver = valor => 14 + ((valor - 14) % lado + lado) % lado;
  let corrigida = false;
  let visivel = false;
  let tempo = 0;
  let anterior;
  let quadro;

  function esfera(x, y, raio, tinta) {
    const luz = ctx.createRadialGradient(x - raio * .32, y - raio * .4, 0, x, y, raio);
    luz.addColorStop(0, '#ffffff');
    luz.addColorStop(.34, tinta);
    luz.addColorStop(1, tinta);
    ctx.beginPath();
    ctx.arc(x, y, raio, 0, 2 * Math.PI);
    ctx.fillStyle = luz;
    ctx.fill();
    const sombra = ctx.createLinearGradient(x, y - raio, x + raio * .45, y + raio);
    sombra.addColorStop(.35, '#0C162000');
    sombra.addColorStop(1, '#0C1620aa');
    ctx.fillStyle = sombra;
    ctx.fill();
  }

  function desenhar() {
    const t = movimentoReduzido.matches ? 0 : tempo;
    const dx = corrigida ? 0 : 34 + 3.4 * t;
    const dy = corrigida ? 0 : -5 + 2.1 * t;
    ctx.clearRect(0, 0, 100, 100);
    ctx.strokeStyle = cor('linha');
    ctx.lineWidth = .28;
    ctx.strokeRect(14, 14, lado, lado);

    function cadeia(pontos, tinta, raio, anel) {
      const atomos = pontos.map(([x, y], i) => [
        envolver(50 + dx + x + .48 * Math.sin(1.4 * t + i)),
        envolver(50 + dy + y + .48 * Math.cos(1.2 * t + i))
      ]);
      ctx.strokeStyle = tinta;
      ctx.lineWidth = raio * .55;
      ctx.beginPath();
      atomos.forEach(([x, y], i) => {
        if (!i && !anel) return;
        const [a, b] = atomos[(i || atomos.length) - 1];
        if (Math.abs(a - x) > lado / 2 || Math.abs(b - y) > lado / 2) return;
        ctx.moveTo(a, b);
        ctx.lineTo(x, y);
      });
      ctx.stroke();
      for (const [x, y] of atomos) esfera(x, y, raio, tinta);
    }
    cadeia(proteina, cor('proteina'), 3.3, false);
    cadeia(ligante, cor('ligante'), 2.45, true);
  }

  function animar(agora) {
    if (anterior !== undefined) tempo += (agora - anterior) / 1000;
    anterior = agora;
    desenhar();
    quadro = requestAnimationFrame(animar);
  }

  function atualizar() {
    cancelAnimationFrame(quadro);
    anterior = undefined;
    if (!visivel || document.hidden) return;
    const tamanho = Math.round(tela.getBoundingClientRect().width * window.devicePixelRatio);
    if (tela.width !== tamanho || tela.height !== tamanho) {
      tela.width = tela.height = tamanho;
    }
    ctx.setTransform(tamanho / 100, 0, 0, tamanho / 100, 0, 0);
    desenhar();
    if (!movimentoReduzido.matches) quadro = requestAnimationFrame(animar);
  }

  botao.addEventListener('click', () => {
    corrigida = !corrigida;
    tempo = 0;
    botao.setAttribute('aria-pressed', String(corrigida));
    botao.textContent = corrigida ? 'Mostrar o problema' : 'Corrigir a trajetória';
    legenda.textContent = corrigida
      ? 'Corrigida, a molécula aparece inteira e pode ser analisada.'
      : problema;
    atualizar();
  });
  document.addEventListener('visibilitychange', atualizar);
  movimentoReduzido.addEventListener('change', atualizar);
  window.addEventListener('resize', atualizar);
  new ResizeObserver(atualizar).observe(tela);
  new IntersectionObserver(([entrada]) => {
    visivel = entrada.isIntersecting;
    atualizar();
  }).observe(tela);
  figura.hidden = false;
})();
