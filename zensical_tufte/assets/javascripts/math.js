/*
 * Renders the LaTeX math that the `pymdownx.arithmatex` extension marks with
 * the `arithmatex` class. MathJax is loaded from a CDN only when a page
 * contains such math, so a page without math loads no extra script. Instant
 * navigation replaces the page content without a reload, so the math is
 * typeset again after each new page.
 */
(function () {
  var MATHJAX_URL = "https://cdn.jsdelivr.net/npm/mathjax@3.2.2/es5/tex-mml-chtml.js";

  // MathJax reads this configuration when its script runs. It typesets only
  // the elements of `pymdownx.arithmatex`, with the delimiters that the
  // extension writes in its generic mode.
  var configuration = {
    tex: {
      inlineMath: [["\\(", "\\)"]],
      displayMath: [["\\[", "\\]"]],
      processEscapes: true,
      processEnvironments: true,
    },
    options: {
      ignoreHtmlClass: ".*|",
      processHtmlClass: "arithmatex",
    },
  };

  var loading = false;

  function typeset() {
    if (!document.querySelector(".arithmatex")) {
      return;
    }
    if (window.MathJax && window.MathJax.typesetPromise) {
      // The math of the previous page is removed from the MathJax state, and
      // the equation numbers start again from one.
      window.MathJax.startup.output.clearCache();
      window.MathJax.typesetClear();
      window.MathJax.texReset();
      window.MathJax.typesetPromise();
      return;
    }
    if (loading) {
      // MathJax typesets the page when its script has loaded.
      return;
    }
    loading = true;
    window.MathJax = configuration;
    var script = document.createElement("script");
    script.src = MATHJAX_URL;
    script.async = true;
    document.head.appendChild(script);
  }

  // The built-in theme emits each new page on `document$`, also after instant
  // navigation. Without it, only the first page is typeset.
  if (window.document$) {
    window.document$.subscribe(typeset);
  } else if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", typeset);
  } else {
    typeset();
  }
})();
