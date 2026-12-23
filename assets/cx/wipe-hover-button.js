/* Wipe Hover Button · uso: <a data-cx="wipe-hover-button" href="#">Texto</a> */
(function () {
  function preparar(el) {
    var o = el.dataset, st = el.style; el.classList.add("cx-wipe-hover-button");
    if (o.cor) st.setProperty("--cx-wh-fundo", o.cor); if (o.corHover) st.setProperty("--cx-wh-hover", o.corHover); if (o.corTexto) st.setProperty("--cx-wh-texto", o.corTexto);
    if (o.duracao) st.setProperty("--cx-wh-dur", parseFloat(o.duracao) + "s");
    el.innerHTML = '<span class="cx-wh-rotulo">' + el.innerHTML + "</span>";
  }
  function iniciar() { document.querySelectorAll('[data-cx="wipe-hover-button"]').forEach(function (el) { if (!el.__cx) { el.__cx = 1; preparar(el); } }); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar); else iniciar();
})();
