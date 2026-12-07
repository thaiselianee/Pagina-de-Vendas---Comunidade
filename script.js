
/* =========================
   CONFIGURAÇÕES
========================= */

// true = libera após 5 segundos.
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

const horizontalStage = document.querySelector(".horizontal-stage");

const horizontalViewport = document.querySelector(".horizontal-viewport");

const horizontalTrack = document.querySelector(".horizontal-track");


/* =========================
   ELEMENTOS INICIAIS
========================= */

if (heroCTA) {
  heroCTA.hidden = false;
}

if (initialFooter) {
  initialFooter.hidden = false;
}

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

  // Esconde o rodapé inicial da VSL
  if (initialFooter) {
    initialFooter.hidden = true;
  }

  if (communityContent) {

    communityContent.hidden = false;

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

    video.addEventListener("ended", () => {
      liberarPagina();
    });

  }

}


/* =========================
   NAVEGAÇÃO HORIZONTAL
========================= */

let maxHorizontalScroll = 0;

let horizontalStageTop = 0;

let animationFrameAtivo = false;


// Identifica o mobile.

function estaNoMobile() {
  return window.matchMedia("(max-width: 600px)").matches;
}


/* =========================
   NAVEGAÇÃO HORIZONTAL
   DESKTOP + MOBILE
========================= */

function configurarNavegacaoHorizontal() {

  if (
    !horizontalStage ||
    !horizontalViewport ||
    !horizontalTrack ||
    !paginaLiberada
  ) {
    return;
  }

  // Calcula a distância necessária para
  // percorrer todos os painéis horizontalmente.

  maxHorizontalScroll = Math.max(
    0,
    horizontalTrack.scrollWidth - horizontalViewport.clientWidth
  );

  // A altura da seção permite que a rolagem
  // vertical controle toda a animação horizontal.

  horizontalStage.style.height =
    `${window.innerHeight + maxHorizontalScroll}px`;

  horizontalStageTop =
    horizontalStage.getBoundingClientRect().top + window.scrollY;

  atualizarNavegacaoHorizontal();
}


// Controla a posição dos painéis pela rolagem vertical.

function atualizarNavegacaoHorizontal() {

  if (
    !horizontalStage ||
    !horizontalViewport ||
    !horizontalTrack ||
    !paginaLiberada
  ) {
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


// Evita cálculos repetidos durante a rolagem.

function solicitarAtualizacaoHorizontal() {

  if (animationFrameAtivo) return;

  animationFrameAtivo = true;

  requestAnimationFrame(() => {

    atualizarNavegacaoHorizontal();

    animationFrameAtivo = false;

  });

}


// Rolagem do desktop.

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


// Aguarda o carregamento dos recursos.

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

    const targetPanel = target.closest(".horizontal-panel");


    // MOBILE:
    // Desliza até o painel correspondente.

    if (
      targetPanel &&
      horizontalTrack &&
      horizontalViewport &&
      paginaLiberada &&
      estaNoMobile()
    ) {

      const panels = Array.from(horizontalTrack.children);

      const panelIndex = panels.indexOf(targetPanel);

      if (panelIndex !== -1) {

        horizontalViewport.scrollTo({
          left: panelIndex * horizontalViewport.clientWidth,
          behavior: "smooth"
        });

        return;
      }

    }


    // DESKTOP:
    // Usa a rolagem vertical para controlar
    // a posição horizontal.

    if (
      targetPanel &&
      horizontalTrack &&
      horizontalViewport &&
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


    // Demais destinos continuam com rolagem vertical.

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
