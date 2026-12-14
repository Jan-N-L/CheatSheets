/* Gemeinsame Funktionen aller Cheatsheets.
   Wird am Ende von <body> geladen: <script src="../shared/cheatsheet.js"></script>
   Enthält: Piktogramme, Tabellen-Beschriftung für Handys, Kopier-Knöpfe, Filter-Umschalter,
   Suche mit Treffer-Navigation und das Funktionsfenster mit Beispielen (Daten aus <script id="fndata">). */
(() => {
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* Piktogramme: <svg class="i"><use href="#i-file"/></svg> */
const ICONS = `<symbol id="i-file" viewBox="0 0 24 24"><path d="M5 2h10l4 4v16H5zM15 2v4h4" fill="none" stroke="currentColor" stroke-width="1.6"/><g style="fill:var(--c)"><circle cx="9" cy="12" r="1.4"/><circle cx="13" cy="10" r="1.4"/><circle cx="10.5" cy="16.5" r="1.4"/><circle cx="15" cy="15" r="1.4"/></g></symbol>
<symbol id="i-cols" viewBox="0 0 24 24"><rect x="8.7" y="4" width="6.6" height="16" style="fill:var(--c)"/><path d="M2 4h20v16H2zM8.7 4v16M15.3 4v16M2 9h20" fill="none" stroke="currentColor" stroke-width="1.4"/></symbol>
<symbol id="i-rows" viewBox="0 0 24 24"><rect x="2" y="9" width="20" height="5" style="fill:var(--c)"/><path d="M2 4h20v16H2zM2 9h20M2 14h20M9 4v16" fill="none" stroke="currentColor" stroke-width="1.4"/></symbol>
<symbol id="i-info" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="6" style="fill:var(--c)"/><path d="M3 3h18v18H3zM3 9h18M7 13h10M7 17h7" fill="none" stroke="currentColor" stroke-width="1.4"/></symbol>
<symbol id="i-check" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M7 12.5l3.3 3.3L17 9" fill="none" style="stroke:var(--c)" stroke-width="2.6" stroke-linecap="round"/></symbol>
<symbol id="i-save" viewBox="0 0 24 24"><path d="M3 15v6h18v-6" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M12 3v12M7 10l5 5 5-5" fill="none" style="stroke:var(--c)" stroke-width="2.2"/></symbol>
<symbol id="i-globe" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M2.5 12h19M12 2.5c-5 6-5 13 0 19M12 2.5c5 6 5 13 0 19" fill="none" style="stroke:var(--c)" stroke-width="1.4"/></symbol>
<symbol id="i-clipc" viewBox="0 0 24 24"><g fill="currentColor" opacity=".45"><circle cx="3" cy="4" r="1.2"/><circle cx="20" cy="5" r="1.2"/><circle cx="4" cy="20" r="1.2"/><circle cx="21" cy="19" r="1.2"/></g><circle cx="12" cy="12" r="7" fill="none" style="stroke:var(--c)" stroke-width="2"/><g fill="currentColor"><circle cx="10" cy="10" r="1.3"/><circle cx="14" cy="12" r="1.3"/><circle cx="11" cy="15" r="1.3"/></g></symbol>
<symbol id="i-clipr" viewBox="0 0 24 24"><g fill="currentColor" opacity=".45"><circle cx="2.5" cy="12" r="1.2"/><circle cx="21" cy="4" r="1.2"/><circle cx="21" cy="20" r="1.2"/></g><rect x="5" y="5" width="13" height="14" fill="none" style="stroke:var(--c)" stroke-width="2"/><g fill="currentColor"><circle cx="9" cy="9" r="1.3"/><circle cx="14" cy="11" r="1.3"/><circle cx="10" cy="15" r="1.3"/></g></symbol>
<symbol id="i-trans" viewBox="0 0 24 24"><path d="M2 17L17 2l5 5L7 22z" style="fill:var(--c)" opacity=".35"/><path d="M4.5 19.5l15-15" fill="none" stroke="currentColor" stroke-width="1.6" stroke-dasharray="2 2"/><circle cx="4.5" cy="19.5" r="2" fill="currentColor"/><circle cx="19.5" cy="4.5" r="2" fill="currentColor"/></symbol>
<symbol id="i-add" viewBox="0 0 24 24"><path d="M2 4h13v16H2zM2 9h13M8.5 4v16" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M19 8v8M15 12h8" style="stroke:var(--c)" stroke-width="2.4"/></symbol>
<symbol id="i-thin" viewBox="0 0 24 24"><g fill="currentColor"><circle cx="5" cy="5" r="1.6"/><circle cx="19" cy="5" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="5" cy="19" r="1.6"/><circle cx="19" cy="19" r="1.6"/></g><g fill="currentColor" opacity=".25"><circle cx="12" cy="5" r="1.6"/><circle cx="5" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/><circle cx="12" cy="19" r="1.6"/></g></symbol>
<symbol id="i-echo" viewBox="0 0 24 24"><path d="M12 1v22" stroke="currentColor" stroke-width="1.4" stroke-dasharray="2 2"/><circle cx="12" cy="5" r="2.6" style="fill:var(--c)"/><circle cx="12" cy="12" r="2.2" fill="currentColor"/><circle cx="12" cy="19" r="2.2" fill="currentColor"/></symbol>
<symbol id="i-cube" viewBox="0 0 24 24"><path d="M12 2l9 5v10l-9 5-9-5V7z" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M12 12l9-5M12 12v10M12 12L3 7" fill="none" style="stroke:var(--c)" stroke-width="1.7"/></symbol>
<symbol id="i-pal" viewBox="0 0 24 24"><rect x="2" y="7" width="5" height="10" fill="#3d6bff"/><rect x="7" y="7" width="5" height="10" fill="#00eeee"/><rect x="12" y="7" width="5" height="10" fill="#ffff00"/><rect x="17" y="7" width="5" height="10" fill="#ff0000"/><rect x="2" y="7" width="20" height="10" fill="none" stroke="currentColor" stroke-width="1.2"/></symbol>
<symbol id="i-gnd" viewBox="0 0 24 24"><g fill="currentColor" opacity=".5"><circle cx="7" cy="4" r="1.4"/><circle cx="10" cy="7" r="1.4"/><circle cx="5" cy="9" r="1.4"/><circle cx="17" cy="6" r="1.4"/><circle cx="19" cy="10" r="1.4"/></g><g style="fill:var(--c)"><circle cx="2.5" cy="18" r="1.6"/><circle cx="7" cy="17" r="1.6"/><circle cx="11.5" cy="18.5" r="1.6"/><circle cx="16" cy="17.5" r="1.6"/><circle cx="21" cy="16" r="1.6"/></g></symbol>
<symbol id="i-noise" viewBox="0 0 24 24"><g fill="currentColor"><circle cx="4" cy="15" r="1.4"/><circle cx="9" cy="13" r="1.4"/><circle cx="14" cy="15" r="1.4"/><circle cx="19" cy="14" r="1.4"/><circle cx="7" cy="18" r="1.4"/><circle cx="16" cy="19" r="1.4"/></g><path d="M15 2l5 5M20 2l-5 5" style="stroke:var(--c)" stroke-width="2.2"/></symbol>
<symbol id="i-tin" viewBox="0 0 24 24"><path d="M2 18L8 6l6 10 8-9M2 18h12l-6-12M14 16l8 4V7M14 16l-12 2" fill="none" stroke="currentColor" stroke-width="1.3"/><g style="fill:var(--c)"><circle cx="2" cy="18" r="1.8"/><circle cx="8" cy="6" r="1.8"/><circle cx="14" cy="16" r="1.8"/><circle cx="22" cy="7" r="1.8"/><circle cx="22" cy="20" r="1.8"/></g></symbol>
<symbol id="i-idw" viewBox="0 0 24 24"><path d="M12 12L4 5M12 12l9-4M12 12l-7 8M12 12l8 7" stroke="currentColor" stroke-width="1.2"/><g fill="currentColor"><circle cx="4" cy="5" r="1.8"/><circle cx="21" cy="8" r="1.8"/><circle cx="5" cy="20" r="1.8"/><circle cx="20" cy="19" r="1.8"/></g><circle cx="12" cy="12" r="2.6" style="fill:var(--c)"/></symbol>
<symbol id="i-norm" viewBox="0 0 24 24"><path d="M2 9l7-5" stroke="currentColor" stroke-width="2"/><path d="M15 20h7" style="stroke:var(--c)" stroke-width="2.4"/><path d="M8 12l5 5M13 13v4H9" fill="none" stroke="currentColor" stroke-width="1.5"/></symbol>
<symbol id="i-chm" viewBox="0 0 24 24"><path d="M2 21h20" stroke="currentColor" stroke-width="1.4"/><path d="M2 16h3v-6h3v-5h3v7h3V8h3v4h3v5h2" fill="none" style="stroke:var(--c)" stroke-width="2"/></symbol>
<symbol id="i-top" viewBox="0 0 24 24"><path d="M12 6L5 19h14z" fill="currentColor" opacity=".35"/><path d="M12 19v4" stroke="currentColor" stroke-width="1.6"/><path d="M12 0.5v7M8.5 4h7" style="stroke:var(--c)" stroke-width="2.2"/></symbol>
<symbol id="i-seg" viewBox="0 0 24 24"><path d="M7 4L2 17h10z" style="fill:var(--c)"/><path d="M17 7l-5 11h10z" fill="currentColor" opacity=".45"/><path d="M7 17v5M17 18v4" stroke="currentColor" stroke-width="1.5"/></symbol>
<symbol id="i-grid" viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="6" style="fill:var(--c)"/><rect x="3" y="15" width="6" height="6" style="fill:var(--c)" opacity=".6"/><path d="M3 3h18v18H3zM9 3v18M15 3v18M3 9h18M3 15h18" fill="none" stroke="currentColor" stroke-width="1.3"/></symbol>
<symbol id="i-hex" viewBox="0 0 24 24"><path d="M7 3l4 2.3v4.6L7 12.2 3 9.9V5.3zM17 3l4 2.3v4.6l-4 2.3-4-2.3V5.3zM12 11.8l4 2.3v4.6l-4 2.3-4-2.3v-4.6z" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M12 11.8l4 2.3v4.6l-4 2.3-4-2.3v-4.6z" style="fill:var(--c)"/></symbol>
<symbol id="i-sum" viewBox="0 0 24 24"><g fill="currentColor" opacity=".55"><circle cx="3" cy="6" r="1.4"/><circle cx="6" cy="14" r="1.4"/><circle cx="3" cy="19" r="1.4"/><circle cx="8" cy="9" r="1.4"/></g><path d="M21 5h-8l4.5 7-4.5 7h8" fill="none" style="stroke:var(--c)" stroke-width="2.2"/></symbol>
<symbol id="i-plot" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" style="fill:var(--c)" opacity=".3"/><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M12 8v8M8 12h8" stroke="currentColor" stroke-width="1.6"/></symbol>
<symbol id="i-knn" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.5" fill="none" stroke="currentColor" stroke-width="1.2" stroke-dasharray="2 2"/><path d="M12 12l-5-4M12 12l6-3M12 12l-3 7M12 12l6 5" stroke="currentColor" stroke-width="1.2"/><g fill="currentColor"><circle cx="7" cy="8" r="1.6"/><circle cx="18" cy="9" r="1.6"/><circle cx="9" cy="19" r="1.6"/><circle cx="18" cy="17" r="1.6"/></g><circle cx="12" cy="12" r="2.6" style="fill:var(--c)"/></symbol>
<symbol id="i-tiles" viewBox="0 0 24 24"><rect x="8" y="8" width="8" height="8" style="fill:var(--c)" opacity=".35"/><path d="M4 4h16v16H4zM12 4v16M4 12h16" fill="none" stroke="currentColor" stroke-width="1.4"/><rect x="6" y="6" width="12" height="12" fill="none" style="stroke:var(--c)" stroke-width="1.6" stroke-dasharray="2 1.6"/></symbol>
<symbol id="i-par" viewBox="0 0 24 24"><path d="M2 6h16M2 12h16M2 18h16" stroke="currentColor" stroke-width="1.8"/><path d="M15 3l4 3-4 3M15 9l4 3-4 3M15 15l4 3-4 3" fill="none" style="stroke:var(--c)" stroke-width="2"/></symbol>
<symbol id="i-fun" viewBox="0 0 24 24"><path d="M8 3C5 3 5 6 5 9s-2 3-2 3 2 0 2 3 0 6 3 6M16 3c3 0 3 3 3 6s2 3 2 3-2 0-2 3 0 6-3 6" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M14 7c-2-1-3 0-3 2v9M9 12h4" fill="none" style="stroke:var(--c)" stroke-width="2"/></symbol>
<symbol id="i-plane" viewBox="0 0 24 24"><path d="M2 15l7-6h13l-7 6z" style="fill:var(--c)" opacity=".4"/><path d="M2 15l7-6h13l-7 6z" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M4 21L21 3" style="stroke:var(--c)" stroke-width="2" stroke-dasharray="3 2"/></symbol>
<symbol id="i-model" viewBox="0 0 24 24"><path d="M3 3v18h18" fill="none" stroke="currentColor" stroke-width="1.5"/><g fill="currentColor"><circle cx="7" cy="16" r="1.4"/><circle cx="10" cy="14.5" r="1.4"/><circle cx="12" cy="11" r="1.4"/><circle cx="16" cy="9" r="1.4"/><circle cx="19" cy="6" r="1.4"/></g><path d="M5 18L21 5" style="stroke:var(--c)" stroke-width="2"/></symbol>
<symbol id="i-hill" viewBox="0 0 24 24"><path d="M1 20l7-11 4 5 4-8 7 14z" style="fill:var(--c)" opacity=".4"/><path d="M1 20l7-11 4 5 4-8 7 14z" fill="none" stroke="currentColor" stroke-width="1.5"/></symbol>
<symbol id="i-index" viewBox="0 0 24 24"><path d="M3 3h18v18H3zM12 3v18M3 12h18M16.5 12v9M12 16.5h9" fill="none" stroke="currentColor" stroke-width="1.3"/><rect x="12" y="16.5" width="4.5" height="4.5" style="fill:var(--c)"/></symbol>
<symbol id="i-dmat" viewBox="0 0 24 24"><rect x="3.7" y="15.7" width="4.6" height="4.6" style="fill:var(--c)"/><rect x="9.7" y="15.7" width="4.6" height="4.6" style="fill:var(--c)" opacity=".45"/><rect x="3.7" y="9.7" width="4.6" height="4.6" style="fill:var(--c)" opacity=".7"/><path d="M3 3v18h18zM3 9h6v12M3 15h12v6" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></symbol>
<symbol id="i-medoid" viewBox="0 0 24 24"><path d="M12 12L4.5 6.5M12 12L6 19M12 12l6.5-7.5M12 12l7 6M12 12v8.5" stroke="currentColor" stroke-width="1.1" opacity=".55"/><g fill="currentColor"><circle cx="4.5" cy="6.5" r="1.7"/><circle cx="6" cy="19" r="1.7"/><circle cx="18.5" cy="4.5" r="1.7"/><circle cx="19" cy="18" r="1.7"/><circle cx="12" cy="20.5" r="1.7"/></g><rect x="9" y="9" width="6" height="6" transform="rotate(45 12 12)" style="fill:var(--c)"/></symbol>
<symbol id="i-part" viewBox="0 0 24 24"><circle cx="7.5" cy="8" r="5.6" fill="none" style="stroke:var(--c)" stroke-width="1.9"/><circle cx="16.5" cy="16" r="5.6" fill="none" stroke="currentColor" stroke-width="1.5" stroke-dasharray="2.2 1.8"/><g fill="currentColor"><circle cx="6" cy="7" r="1.4"/><circle cx="9.2" cy="8.6" r="1.4"/><circle cx="6.8" cy="10.6" r="1.4"/><circle cx="15" cy="15" r="1.4"/><circle cx="18.2" cy="16.6" r="1.4"/><circle cx="15.8" cy="18.6" r="1.4"/></g></symbol>
<symbol id="i-fuzzy" viewBox="0 0 24 24"><circle cx="9" cy="12" r="7" style="fill:var(--c)" opacity=".28"/><circle cx="9" cy="12" r="7" fill="none" style="stroke:var(--c)" stroke-width="1.7"/><circle cx="15" cy="12" r="7" fill="none" stroke="currentColor" stroke-width="1.4" stroke-dasharray="2.2 1.8"/><circle cx="12" cy="12" r="2" fill="currentColor"/></symbol>
<symbol id="i-tree" viewBox="0 0 24 24"><path d="M4 21v-6h4v6M6 15v-5h7v11M9.5 10V4H19v17" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><g style="fill:var(--c)"><circle cx="4" cy="21" r="1.9"/><circle cx="8" cy="21" r="1.9"/><circle cx="13" cy="21" r="1.9"/><circle cx="19" cy="21" r="1.9"/></g></symbol>
<symbol id="i-cut" viewBox="0 0 24 24"><path d="M4 21v-6h4v6M6 15v-5h7v11M9.5 10V4H19v17" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M1.5 12.5h21" style="stroke:var(--c)" stroke-width="2.2" stroke-dasharray="3 2"/></symbol>
<symbol id="i-split" viewBox="0 0 24 24"><circle cx="12" cy="5.5" r="4" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M10 9.5L6.5 14M14 9.5l3.5 4.5" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="6" cy="18" r="3.6" style="fill:var(--c)"/><circle cx="18" cy="18" r="3.6" style="fill:var(--c)" opacity=".5"/></symbol>
<symbol id="i-bin" viewBox="0 0 24 24"><g style="fill:var(--c)"><rect x="3" y="3" width="6" height="6"/><rect x="15" y="3" width="6" height="6"/><rect x="9" y="9" width="6" height="6"/><rect x="3" y="15" width="6" height="6"/><rect x="9" y="15" width="6" height="6"/></g><path d="M3 3h18v18H3zM9 3v18M15 3v18M3 9h18M3 15h18" fill="none" stroke="currentColor" stroke-width="1.3"/></symbol>
<symbol id="i-sil" viewBox="0 0 24 24"><g style="fill:var(--c)"><rect x="8" y="3" width="13.5" height="3.2"/><rect x="8" y="7.4" width="11" height="3.2"/><rect x="8" y="11.8" width="7.5" height="3.2"/></g><rect x="4" y="16.2" width="4" height="3.2" fill="currentColor" opacity=".55"/><path d="M8 1.5v21" stroke="currentColor" stroke-width="1.5"/></symbol>
<symbol id="i-gap" viewBox="0 0 24 24"><path d="M3 2v19h19" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M5 17.5l4-6 4-5.5 4 1.2 4 .8" fill="none" style="stroke:var(--c)" stroke-width="2.1" stroke-linejoin="round"/><path d="M13 2.5v7M11.4 2.5h3.2M11.4 9.5h3.2" stroke="currentColor" stroke-width="1.3"/></symbol>
<symbol id="i-ell" viewBox="0 0 24 24"><ellipse cx="12" cy="12" rx="10" ry="5.6" transform="rotate(-32 12 12)" fill="none" style="stroke:var(--c)" stroke-width="2"/><g fill="currentColor"><circle cx="7" cy="16" r="1.4"/><circle cx="10" cy="12.5" r="1.4"/><circle cx="13" cy="11" r="1.4"/><circle cx="16.5" cy="7.5" r="1.4"/><circle cx="12" cy="14.5" r="1.4"/></g></symbol>
<symbol id="i-banner" viewBox="0 0 24 24"><g style="fill:var(--c)"><rect x="10" y="3" width="12" height="3.4"/><rect x="5" y="7.4" width="17" height="3.4"/><rect x="15" y="11.8" width="7" height="3.4"/><rect x="8" y="16.2" width="14" height="3.4"/></g><path d="M2 2v19.5h20" fill="none" stroke="currentColor" stroke-width="1.3"/></symbol>
<symbol id="m-dots" viewBox="0 0 80 60"><g fill="currentColor" opacity=".55"><circle cx="8" cy="10" r="1.6"/><circle cx="20" cy="6" r="1.6"/><circle cx="33" cy="12" r="1.6"/><circle cx="47" cy="7" r="1.6"/><circle cx="61" cy="11" r="1.6"/><circle cx="73" cy="6" r="1.6"/><circle cx="12" cy="24" r="1.6"/><circle cx="26" cy="29" r="1.6"/><circle cx="40" cy="22" r="1.6"/><circle cx="54" cy="28" r="1.6"/><circle cx="69" cy="23" r="1.6"/><circle cx="6" cy="40" r="1.6"/><circle cx="19" cy="45" r="1.6"/><circle cx="34" cy="38" r="1.6"/><circle cx="48" cy="46" r="1.6"/><circle cx="62" cy="39" r="1.6"/><circle cx="75" cy="44" r="1.6"/><circle cx="13" cy="54" r="1.6"/><circle cx="28" cy="55" r="1.6"/><circle cx="43" cy="53" r="1.6"/><circle cx="58" cy="55" r="1.6"/><circle cx="71" cy="53" r="1.6"/></g></symbol>`;
document.body.insertAdjacentHTML('afterbegin', '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>' + ICONS + '</defs></svg>');

/* Tabellen mit class="stack": Spaltennamen für die Handy-Ansicht */
const label = () => { for (const c of document.querySelectorAll('.stack td:not([data-l])')) { let i = 0, p = c; while (p = p.previousElementSibling) i += p.colSpan; c.dataset.l = c.closest('table').rows[0].cells[i]?.textContent || ''; } };
label(); new MutationObserver(label).observe(document.body, {childList: true, subtree: true});

/* Popup-Gerüst */
document.body.insertAdjacentHTML('beforeend', `<dialog id="fx" aria-labelledby="fxt">
<div class="fx-h"><div><h2 id="fxt"></h2><p id="fxd"></p></div><button type="button" class="fx-x" id="fxx" aria-label="Schliessen">×</button></div>
<div class="fx-b"><div class="fx-l"><h3>Beispiel zum Nachvollziehen</h3><pre id="fxcode" class="cp"></pre><h3>Ausgabe</h3><pre id="fxout"></pre><p id="fxnote" hidden></p><img id="fximg" alt="" hidden><p id="fxcap" hidden></p><p class="fx-foot" id="fxfoot"></p></div>
<aside class="fx-r"><h3>Dokumentation</h3><a class="fl" id="fxref" href="#"><b>Hilfeseite ↗</b><span></span></a><h3 id="fxbookh">Im Buch</h3><div id="fxbook"></div><div id="fxrelw"><h3>Auf derselben Hilfeseite</h3><div class="fx-rel" id="fxrel"></div></div></aside></div></dialog>`);

/* Kopier-Knöpfe für <pre class="cp"> */
for (const p of document.querySelectorAll('pre.cp')) {
  const b = document.createElement('button'); b.className = 'cpb'; b.type = 'button'; b.textContent = 'Kopieren';
  const w = document.createElement('div'); w.className = 'out'; p.replaceWith(w); w.append(p, b);
  b.addEventListener('click', async () => { try { await navigator.clipboard.writeText(p.innerText); b.textContent = 'Kopiert'; } catch (e) { b.textContent = 'Markieren und kopieren'; } setTimeout(() => b.textContent = 'Kopieren', 1800); });
}

/* Filter-Umschalter: <div class="mode" data-filter> mit Knöpfen data-m="x" data-help="…" und <p class="mhelp">.
   Elemente im selben Kapitel mit data-m="x" werden gefiltert. data-m="both" ist immer sichtbar,
   data-m="mix" nur bei der Auswahl "both". */
for (const box of document.querySelectorAll('.mode[data-filter]')) {
  const sec = box.closest('.sec'), key = 'cs-filter-' + location.pathname + '-' + (sec ? sec.id : '');
  const set = m => {
    for (const b of box.querySelectorAll('button[data-m]')) b.setAttribute('aria-pressed', b.dataset.m === m);
    for (const e of (sec || document).querySelectorAll('[data-m]:not(button)')) { const d = e.dataset.m; e.classList.toggle('mhide', !(m === 'both' || d === 'both' || d === m)); }
    const h = box.querySelector(`button[data-m="${m}"]`), hp = box.querySelector('.mhelp'); if (hp) hp.textContent = h ? h.dataset.help || '' : '';
    try { localStorage.setItem(key, m); } catch (e) {}
    document.dispatchEvent(new Event('cs-filter'));
  };
  box.addEventListener('click', e => { const b = e.target.closest('button[data-m]'); if (b) set(b.dataset.m); });
  let m0 = (box.querySelector('button[aria-pressed=true]') || box.querySelector('button[data-m]')).dataset.m;
  try { const s = localStorage.getItem(key); if (s && box.querySelector(`button[data-m="${s}"]`)) m0 = s; } catch (e) {}
  set(m0);
}

/* Suche mit Treffer-Navigation (#q, #qprev, #qnext, #hits) */
const q = $('#q');
if (q) {
  const main = document.querySelector('main'), out = $('#hits'), bp = $('#qprev'), bn = $('#qnext');
  const smooth = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  let hits = [], hidden = 0, cur = -1, timer = 0;
  const vis = el => el.isConnected && el.getClientRects().length > 0;
  const clear = () => {
    for (const m of main.querySelectorAll('mark.hit')) { const p = m.parentNode; p.replaceChild(document.createTextNode(m.textContent), m); p.normalize(); }
    for (const e of main.querySelectorAll('.dim')) e.classList.remove('dim');
    hits = []; hidden = 0; cur = -1;
  };
  const show = () => { const h = hidden ? ` (+${hidden} durch Filter verborgen)` : ''; out.textContent = hits.length ? `${cur + 1} / ${hits.length}${h}` : `0 Treffer${h}`; };
  const go = (i, jump) => {
    if (!hits.length) return;
    if (cur > -1) for (const m of hits[cur]) m.classList.remove('cur');
    cur = (i + hits.length) % hits.length;
    for (const m of hits[cur]) m.classList.add('cur');
    if (jump !== false) hits[cur][0].scrollIntoView({block: 'center', behavior: smooth ? 'smooth' : 'auto'});
    show();
  };
  const run = jump => {
    clear();
    const s = q.value.trim().toLowerCase();
    if (s.length < 2) { out.textContent = s ? 'mind. 2 Zeichen' : ''; bp.disabled = bn.disabled = true; return; }
    const nodes = [], w = document.createTreeWalker(main, NodeFilter.SHOW_TEXT, {acceptNode: n => n.parentElement.closest('script,style,svg,button') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT});
    let txt = '', last = null, n;
    while (n = w.nextNode()) { const b = n.parentElement.closest('p,li,td,th,pre,h2,h3,h4,code,div,figcaption,label'); if (last && b !== last) txt += '\u0001'; last = b; nodes.push([n, txt.length]); txt += n.data; }
    const low = txt.toLowerCase(), ms = [];
    for (let i = low.indexOf(s); i > -1; i = low.indexOf(s, i + s.length)) ms.push(i);
    const groups = ms.map(() => []);
    for (let k = ms.length - 1; k >= 0; k--) {
      const a = ms[k], b = a + s.length;
      for (let j = nodes.length - 1; j >= 0; j--) {
        const node = nodes[j][0], st = nodes[j][1], en = st + node.data.length;
        if (st >= b) continue; if (en <= a) break;
        const s0 = Math.max(a, st) - st, e0 = Math.min(b, en) - st;
        const mid = s0 > 0 ? node.splitText(s0) : node;
        if (e0 - s0 < mid.data.length) mid.splitText(e0 - s0);
        const mk = document.createElement('mark'); mk.className = 'hit'; mid.replaceWith(mk); mk.append(mid); groups[k].unshift(mk);
      }
    }
    hits = groups.filter(g => g.length && vis(g[0])); hidden = groups.length - hits.length;
    for (const sec of main.querySelectorAll('.sec')) {
      if (!hits.some(g => sec.contains(g[0]))) { sec.classList.add('dim'); continue; }
      for (const r of sec.querySelectorAll('.r')) if (!hits.some(g => r.contains(g[0]))) r.classList.add('dim');
    }
    bp.disabled = bn.disabled = !hits.length;
    if (hits.length) go(0, jump); else show();
  };
  q.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(() => run(true), 200); });
  q.addEventListener('keydown', e => {
    if (e.key === 'Enter') { e.preventDefault(); clearTimeout(timer); if (cur < 0) run(true); else go(cur + (e.shiftKey ? -1 : 1)); }
    else if (e.key === 'Escape') { q.value = ''; run(); }
  });
  bn.addEventListener('click', () => go(cur + 1));
  bp.addEventListener('click', () => go(cur - 1));
  document.addEventListener('keydown', e => { if (e.key === '/' && !e.target.closest('input,textarea,select')) { e.preventDefault(); q.focus(); q.select(); } });
  document.addEventListener('cs-filter', () => { if (q.value.trim().length > 1) run(false); });
}

/* Funktionsfenster: Klick auf einen Referenz-Link öffnet Beispiel, Ausgabe und Links.
   Daten: <script type="application/json" id="fndata">{"meta":{...},"ex":{...},"fn":{...}}</script>
   Schlüssel = Linktext ohne Klammern. Gleicher Linktext für verschiedene Funktionen (z.B. plot, summary):
   eigenen Schlüssel mit data-k setzen, etwa <a href="…plot.agnes" data-k="plot.agnes">plot</a>. */
let data = null;
try { data = JSON.parse(($('#fndata') || {}).textContent || 'null'); } catch (e) {}
const dlg = $('#fx');
if (data && data.meta && data.meta.ref) {
  const M = data.meta.ref;
  const keyOf = a => { if (a.dataset.k) return a.dataset.k; const c = a.querySelector('code'); const t = (c || a).textContent.trim(); return t.replace(/\(.*$/s, '').trim(); };
  const rel = {};
  for (const a of document.querySelectorAll('main a[href^="' + M + '"]')) { const an = a.getAttribute('href').slice(M.length), k = keyOf(a); (rel[an] = rel[an] || []); if (!rel[an].includes(k)) rel[an].push(k); }
  const lookup = k => data.fn[k] || data.fn[k.replace(/\[.*$/, '[1:100]')];
  const show = (k, an, desc, sec) => {
    const f = lookup(k), e = data.ex[f.ex], m = data.meta;
    $('#fxt').textContent = !f.nf && /^[A-Za-z.][\w.]*$/.test(k) && !/^\.std/.test(k) ? k + '()' : k;
    $('#fxd').textContent = desc || ''; $('#fxd').hidden = !desc;
    $('#fxcode').textContent = e.code;
    const out = $('#fxout'), note = $('#fxnote'), img = $('#fximg'), cap = $('#fxcap');
    note.hidden = !e.note; note.textContent = e.note || '';
    out.hidden = !!e.note || !e.out; out.textContent = e.out || '';
    if (!e.note && !e.out && !e.img) { out.hidden = false; out.textContent = '(keine Textausgabe)'; }
    img.hidden = !e.img; if (e.img) { img.src = (m.img || 'ex/') + e.img; img.alt = 'Grafik, die das Beispiel für ' + k + ' erzeugt'; }
    cap.hidden = !e.d3; cap.textContent = e.d3 ? 'Standbild des interaktiven 3D-Fensters.' : '';
    $('#fxfoot').innerHTML = [m.setup ? 'Voraussetzung: <code>' + esc(m.setup) + '</code>.' : '', esc(m.foot || ''), m.version ? 'Ausgabe erzeugt mit ' + esc(m.version) + '.' : ''].filter(Boolean).join(' ');
    const r = $('#fxref'); r.href = M + an; r.querySelector('span').textContent = (m.refText || 'Thema «{a}»').replace('{a}', an.replace(/\.html$/, ''));
    $('#fxbookh').textContent = m.bookName ? 'Im ' + m.bookName : 'Im Buch';
    const b = f.book; let h = '';
    if (b) h = `<a class="fl" href="${esc(b.url)}"><b>${b.ch ? 'Kapitel ' + esc(b.ch) + ': ' : ''}${esc(b.cht)} ↗</b><span>${b.sec ? 'Abschnitt: ' + esc(b.sec) : 'Kapitelanfang'}</span></a>` + (f.bnote ? `<p>${esc(f.bnote)}</p>` : '');
    else { h = '<p>' + esc(m.bookMiss || 'Dort nicht behandelt.') + '</p>'; const bl = sec && sec.querySelector('header a[href]'); if (bl) h += `<a class="fl" href="${esc(bl.href)}"><b>Kapitel zum Thema ↗</b><span>${esc(bl.textContent.replace(' ↗', ''))}</span></a>`; }
    $('#fxbook').innerHTML = h;
    const others = (rel[an] || []).filter(x => x !== k && lookup(x));
    $('#fxrelw').hidden = !others.length;
    $('#fxrel').innerHTML = others.map(x => `<button type="button" data-k="${esc(x)}">${esc(x)}</button>`).join('');
    $('#fxrel').onclick = ev => { const bt = ev.target.closest('button'); if (bt) show(bt.dataset.k, an, '', sec); };
    dlg.scrollTop = 0;
  };
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="' + M + '"]');
    if (!a || !a.closest('main') || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button !== 0) return;
    const k = keyOf(a); if (!lookup(k)) return;
    e.preventDefault();
    const sec = a.closest('.sec'), row = a.closest('.r'), p = row && row.querySelector('p');
    if (sec) dlg.style.setProperty('--c', getComputedStyle(sec).getPropertyValue('--c'));
    show(k, a.getAttribute('href').slice(M.length), p ? p.textContent.trim() : '', sec);
    if (dlg.showModal) { if (!dlg.open) dlg.showModal(); } else dlg.setAttribute('open', '');
    $('#fxx').focus();
  });
  $('#fxx').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
}
})();
