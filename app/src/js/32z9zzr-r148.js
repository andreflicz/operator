// ============================================================
// ROUND 148: the floating + ball covered buttons in the bottom-right corner of Content pages ("Make this video",
// Assets' Open, a rule's ×). On Content it is smaller and sits in the page margin, where nothing is under it.
// Opening it brings it back to full size.
// ============================================================
afterRenderHooks.push(function(){ try{ document.body.classList.toggle('r148-dock', ui.view==='content'); }catch(e){} });
