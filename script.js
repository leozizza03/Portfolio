/* Fallback: se una foto Unsplash non carica, la sostituisce con un placeholder grafico
   così il layout resta intatto anche offline. */
document.addEventListener('error', function(e){
  var img = e.target;
  if(img.tagName !== 'IMG' || img.dataset.fallback) return;
  img.dataset.fallback = '1';
  var pal = [['#f2554f','#141414'],['#141414','#f2554f'],['#f7dedd','#f2554f'],['#bfe3ee','#141414']];
  var c = pal[(img.alt.length + img.src.length) % pal.length];
  var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400">'
    + '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">'
    + '<stop offset="0" stop-color="'+c[0]+'"/><stop offset="1" stop-color="'+c[1]+'"/>'
    + '</linearGradient></defs><rect width="400" height="400" fill="url(#g)"/>'
    + '<path d="M0 300 L120 180 L210 270 L290 190 L400 300 L400 400 L0 400Z" fill="#ffffff" fill-opacity=".18"/>'
    + '<circle cx="300" cy="100" r="46" fill="#ffffff" fill-opacity=".22"/></svg>';
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}, true);
