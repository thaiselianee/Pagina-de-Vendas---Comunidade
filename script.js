
/* =========================
   CONFIGURAÇÕES
========================= */

// MODO DE TESTE:
// true = libera quando o vídeo chegar aos 5 segundos.
// false = libera somente quando o vídeo terminar.

const MODO_TESTE = true;

const TEMPO_LIBERACAO = 5;


// Links de pagamento

const CHECKOUT_URLS = {
  mensal: "",
  anual: ""
};


/* =========================
   ELEMENTOS
========================= */

const video = document.getElementById("community-video");

const communityContent = document.getElementById("community-content");

const heroCTA = document.getElementById("hero-cta");

const initialFooter = document.getElementById("initial-footer");


/* =========================
   ELEMENTOS VISÍVEIS INICIALMENTE
========================= */

// O botão e os avisos aparecem desde a entrada.

if (heroCTA) {
  heroCTA.hidden = false;
}

// O rodapé inicial permanece visível.

if (initialFooter) {
  initialFooter.hidden = false;
}

// Atualiza o ano do rodapé.

const currentYear = document.getElementById("current-year");

if (currentYear) {
  currentYear.textContent = new Date().getFullYear();
}


/* =========================
   CONTROLE DA LIBERAÇÃO
========================= */

let paginaLiberada = false;

function liberarPagina() {

  if (paginaLiberada) return;

  paginaLiberada = true;

  if (communityContent) {
    communityContent.hidden = false;

    // Aguarda o navegador renderizar o conteúdo
    // antes de calcular a navegação horizontal.

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        configurarNavegacaoHorizontal();
      });
    });
  }

}


/* =========================
   LIBERAÇÃO PELO VÍDEO
========================= */

if (video) {

  if (MODO_TESTE) {

    // Libera o conteúdo ao alcançar 5 segundos.

    video.addEventListener("timeupdate", () => {

      if (
        !paginaLiberada &&
        !video.paused &&
        video.currentTime >= TEMPO_LIBERACAO
      ) {
        liberarPagina();
      }

    });

  } else {

    // Versão oficial:
    // libera somente quando o vídeo terminar.

    video.addEventListener("ended", () => {
      liberarPagina();
    });

  }

}


/* =========================
   NAVEGAÇÃO HORIZONTAL
========================= */

const horizontalStage = document.querySelector(".horizontal-stage");

const horizontalViewport = document.querySelector(".horizontal-viewport");

const horizontalTrack = document.querySelector(".horizontal-track");

let maxHorizontalScroll = 0;

let horizontalStageTop = 0;

let animationFrameAtivo = false;


// Verifica se está no mobile.

function estaNoMobile() {
  return window.matchMedia("(max-width: 600px)").matches;
}


// Calcula as dimensões da navegação.

function configurarNavegacaoHorizontal() {

  if (
    !horizontalStage ||
    !horizontalViewport ||
    !horizontalTrack ||
    !paginaLiberada
  ) {
    return;
  }

  // No mobile, mantém a navegação vertical.

  if (estaNoMobile()) {

    horizontalStage.style.height = "";

    horizontalTrack.style.transform = "";

    maxHorizontalScroll = 0;

    return;
  }

  // Calcula quanto a faixa precisa se deslocar.

  maxHorizontalScroll = Math.max(
    0,
    horizontalTrack.scrollWidth - horizontalViewport.clientWidth
  );

  // Define a altura necessária para permitir
  // que a rolagem vertical controle o movimento horizontal.

  horizontalStage.style.height =
    `${window.innerHeight + maxHorizontalScroll}px`;

  // Descobre a posição inicial da área horizontal.

  horizontalStageTop =
    horizontalStage.getBoundingClientRect().top + window.scrollY;

  atualizarNavegacaoHorizontal();
}


// Atualiza a posição da faixa.

function atualizarNavegacaoHorizontal() {

  if (
    !horizontalStage ||
    !horizontalViewport ||
    !horizontalTrack ||
    !paginaLiberada
  ) {
    return;
  }

  if (estaNoMobile()) {
    horizontalTrack.style.transform = "";
    return;
  }

  const distanciaPercorrida =
    window.scrollY - horizontalStageTop;

  const deslocamento = Math.max(
    0,
    Math.min(distanciaPercorrida, maxHorizontalScroll)
  );

  horizontalTrack.style.transform =
    `translate3d(-${deslocamento}px, 0, 0)`;

}


// Evita executar vários cálculos simultaneamente.

function solicitarAtualizacaoHorizontal() {

  if (animationFrameAtivo) return;

  animationFrameAtivo = true;

  requestAnimationFrame(() => {

    atualizarNavegacaoHorizontal();

    animationFrameAtivo = false;

  });

}


// Acompanha a rolagem vertical.

window.addEventListener(
  "scroll",
  solicitarAtualizacaoHorizontal,
  { passive: true }
);


// Recalcula quando a janela muda de tamanho.

window.addEventListener("resize", () => {

  if (paginaLiberada) {
    configurarNavegacaoHorizontal();
  }

});


// Recalcula também quando todos os recursos
// da página terminarem de carregar.

window.addEventListener("load", () => {

  if (paginaLiberada) {
    configurarNavegacaoHorizontal();
  }

});


/* =========================
   LINKS INTERNOS
========================= */

document.querySelectorAll('a[href^="#"]').forEach((link) => {

  link.addEventListener("click", (event) => {

    const targetId = link.getAttribute("href");

    if (!targetId || targetId === "#") return;

    const target = document.querySelector(targetId);

    if (!target) return;

    event.preventDefault();

    // Se o destino estiver dentro da faixa horizontal,
    // navega até o painel correspondente.

    const targetPanel = target.closest(".horizontal-panel");

    if (
      targetPanel &&
      horizontalTrack &&
      paginaLiberada &&
      !estaNoMobile()
    ) {

      const panels = Array.from(horizontalTrack.children);

      const panelIndex = panels.indexOf(targetPanel);

      if (panelIndex !== -1) {

        const distanciaHorizontal =
          panelIndex * horizontalViewport.clientWidth;

        const destinoVertical =
          horizontalStageTop + distanciaHorizontal;

        window.scrollTo({
          top: destinoVertical,
          behavior: "smooth"
        });

        return;
      }

    }

    // No mobile ou fora da navegação horizontal,
    // utiliza a rolagem vertical normal.

    target.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });

  });

});


/* =========================
   BOTÕES DE PAGAMENTO
========================= */

document.querySelectorAll("[data-checkout]").forEach((button) => {

  const plano = button.dataset.checkout;

  const checkoutUrl = CHECKOUT_URLS[plano];

  if (checkoutUrl) {
    button.href = checkoutUrl;
  }

  button.addEventListener("click", (event) => {

    if (!CHECKOUT_URLS[plano]) {

      event.preventDefault();

      alert(
        "O link de pagamento deste plano ainda precisa ser configurado."
      );

    }

  });

});
