var C='sekka-4';
self.addEventListener('install',function(e){self.skipWaiting();e.waitUntil(caches.open(C).then(function(c){return c.addAll(['./','manifest.json','icon.webp','partners/img/logo.png'])}))});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(x){return x!==C}).map(function(x){return caches.delete(x)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener('fetch',function(e){var q=e.request,u=new URL(q.url);if(q.method!=='GET'||u.pathname.indexOf('/partners/')>=0&&!/logo\.png$/.test(u.pathname))return;
 if(q.mode==='navigate')return e.respondWith(fetch(q).then(function(r){if(r.ok){var k=r.clone();caches.open(C).then(function(c){c.put('./',k)})}return r}).catch(function(){return caches.match('./')}));
 if(/pro\.js$/.test(u.pathname))return e.respondWith(fetch(q.url,{cache:'no-cache'}).then(function(r){var k=r.clone();caches.open(C).then(function(c){c.put(q,k)});return r}).catch(function(){return caches.match(q)}));
 if(u.origin===location.origin||/fonts\.(googleapis|gstatic)\.com$/.test(u.host))e.respondWith(caches.match(q).then(function(m){return m||fetch(q).then(function(r){var k=r.clone();caches.open(C).then(function(c){c.put(q,k)});return r})}))});
