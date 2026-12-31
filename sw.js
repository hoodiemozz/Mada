/* Mada: funziona anche senza internet */
var V = "mada-v2";
var SHELL = ["./", "./index.html", "./manifest.webmanifest", "./apple-touch-icon.png", "./icon-192.png", "./icon-512.png"];
self.addEventListener("install", function(e){
  e.waitUntil(caches.open(V).then(function(c){ return c.addAll(SHELL); }).then(function(){ return self.skipWaiting(); }));
});
self.addEventListener("activate", function(e){
  e.waitUntil(caches.keys().then(function(ks){
    return Promise.all(ks.filter(function(k){ return k!==V && k!=="mada-fonts"; }).map(function(k){ return caches.delete(k); }));
  }).then(function(){ return self.clients.claim(); }));
});
self.addEventListener("fetch", function(e){
  var r = e.request; if(r.method!=="GET") return;
  var u = new URL(r.url);
  if(r.mode==="navigate"){
    e.respondWith(fetch(r).then(function(res){ var cp=res.clone(); caches.open(V).then(function(c){ c.put("./index.html", cp); }); return res; })
      .catch(function(){ return caches.match("./index.html"); }));
    return;
  }
  if(u.hostname==="fonts.googleapis.com" || u.hostname==="fonts.gstatic.com"){
    e.respondWith(caches.open("mada-fonts").then(function(c){
      return c.match(r).then(function(hit){
        var net = fetch(r).then(function(res){ c.put(r, res.clone()); return res; }).catch(function(){ return hit; });
        return hit || net;
      });
    }));
    return;
  }
  if(u.origin===location.origin){
    e.respondWith(caches.match(r).then(function(hit){ return hit || fetch(r); }));
  }
});
