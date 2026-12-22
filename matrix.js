// Chuva de código e emblema animado.
// Anima mesmo com "reduzir movimento" ligado: pedido do dono, cujo Windows vem com essa opção ativa.
{
  const glifo = () => '01Z<>/#$'[Math.random() * 8 | 0];

  // Desenha um passo da chuva; o véu translúcido por cima faz o rastro sumir aos poucos.
  function passo(ctx, gotas, tam, veu, cor) {
    const { width, height } = ctx.canvas;
    ctx.fillStyle = veu; ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = cor; ctx.font = `700 ${tam}px monospace`;
    gotas.forEach((y, i) => {
      ctx.fillText(glifo(), i * tam, y);
      gotas[i] = y > height && Math.random() > .95 ? 0 : y + tam;
    });
  }
  const novasGotas = (largura, altura, tam) => Array.from({ length: Math.ceil(largura / tam) }, () => Math.random() * altura);

  function chuva(tela) {
    const ctx = tela.getContext('2d');
    let gotas;
    const chover = () => passo(ctx, gotas, 18, '#050a0714', '#3dff94');
    const medir = () => {
      // No celular a barra de endereço muda só a altura; redesenhar a cada rolagem piscaria.
      if (tela.width === tela.clientWidth && tela.height >= tela.clientHeight) return;
      tela.width = tela.clientWidth; tela.height = tela.clientHeight;
      gotas = novasGotas(tela.width, tela.height, 18);
      for (let i = 0; i < 60; i++) chover();
    };
    medir();
    addEventListener('resize', medir);
    setInterval(() => { if (!document.hidden) chover(); }, 80);
  }

  // Partes do emblema em frações da imagem: [x, y, largura, altura]. Cada uma gira em torno da linha onde encosta no centro.
  const ASA = .326, ASA_D = .668, CHAMA = .402;
  function emblema(tela) {
    const N = 480, C = N / 2, D = 384, B = (N - D) / 2; // tela, centro, diâmetro do disco, borda
    tela.width = tela.height = N;
    const novo = () => Object.assign(document.createElement('canvas'), { width: D, height: D }).getContext('2d');
    const ctx = tela.getContext('2d'), forma = novo(), codigo = novo();
    const gotas = novasGotas(D, D, 11);
    const cair = () => passo(codigo, gotas, 11, '#18a65a12', '#d2ffe4');
    for (let i = 0; i < 40; i++) cair();

    const img = new Image();
    img.src = 'emblema.png';

    function parte(x, y, l, a, eixoX, eixoY, inclX, inclY, escala) {
      forma.save();
      forma.translate(eixoX * D, eixoY * D);
      forma.transform(1, inclY, inclX, escala, 0, 0);
      forma.translate(-eixoX * D, -eixoY * D);
      const n = img.naturalWidth;
      forma.drawImage(img, x * n, y * n, l * n, a * n, x * D, y * D, l * D, a * D);
      forma.restore();
    }

    function anel(raio, espessura, tracos, giro, alfa) {
      ctx.save();
      ctx.translate(C, C); ctx.rotate(giro);
      ctx.globalAlpha = alfa; ctx.strokeStyle = '#3dff94'; ctx.lineWidth = espessura; ctx.setLineDash(tracos);
      ctx.beginPath(); ctx.arc(0, 0, raio, 0, 2 * Math.PI); ctx.stroke();
      ctx.restore();
    }

    let ultimo = 0, queda = 0;
    function quadro(t) {
      requestAnimationFrame(quadro);
      if (t - ultimo < 33 || !tela.offsetParent) return;
      ultimo = t;
      if (t - queda > 90) { queda = t; cair(); }
      const s = t / 1000, bater = .035 * (1 - Math.cos(s * 2.4)), pulso = .5 + .5 * Math.sin(s * 2.4);

      forma.globalCompositeOperation = 'source-over';
      forma.clearRect(0, 0, D, D);
      if (img.complete && img.naturalWidth) {
        parte(ASA, CHAMA, ASA_D - ASA, 1 - CHAMA, 0, 0, 0, 0, 1);
        parte(0, 0, ASA + .002, 1, ASA, .5, 0, bater, 1);
        parte(ASA_D - .002, 0, 1 - ASA_D + .002, 1, ASA_D, .5, 0, -bater, 1);
        parte(ASA, 0, ASA_D - ASA, CHAMA + .002, .5, CHAMA, .07 * Math.sin(s * 3.7) + .03 * Math.sin(s * 9), 0, 1.04 + .04 * Math.sin(s * 5.3));
      }
      forma.globalCompositeOperation = 'source-in';
      forma.drawImage(codigo.canvas, 0, 0);

      ctx.clearRect(0, 0, N, N);
      ctx.save();
      ctx.beginPath(); ctx.arc(C, C, D / 2, 0, 2 * Math.PI);
      ctx.fillStyle = '#030a06'; ctx.fill(); ctx.clip();
      ctx.globalAlpha = .1; ctx.drawImage(codigo.canvas, B, B);
      ctx.globalAlpha = 1;
      ctx.shadowColor = '#3dff94'; ctx.shadowBlur = 4 + 9 * pulso;
      ctx.drawImage(forma.canvas, B, B);
      ctx.restore();
      anel(D / 2, 4, [], 0, .6 + .4 * pulso);
      anel(212, 3, [200, 46, 14, 46, 74, 64], s * .3, 1);
      anel(229, 9, [3, 11], -s * .4, .5);
    }
    requestAnimationFrame(quadro);
  }

  chuva(document.getElementById('chuva'));
  document.querySelectorAll('.emblema').forEach(emblema);
}
