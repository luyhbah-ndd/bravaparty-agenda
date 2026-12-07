
/* === BravaParty · glossari de traducció (GTranslate) ===
 * El traductor automàtic tradueix noms propis (Pals -> Mástiles, Figueres -> Higueras)
 * i paraules clau (quines -> cuáles, plans -> páginas). Abans que tradueixi, aquest
 * script embolcalla:
 *  - noms de pobles, comarques, locals i marques en <span class="notranslate">;
 *  - termes clau amb la traducció fixa per idioma (es canvia quan canvia l'idioma).
 * Per afegir noms: filtre 'bravaparty_glossari_protegits'. Termes: 'bravaparty_glossari_termes'.
 */
function bravaparty_glossari_protegits() {
    $cached = get_transient('bp_glossari_v1');
    if (is_array($cached)) { return $cached; }
    $p = array(
        // Comarques i zones
        'Gironès','Baix Empordà','Alt Empordà','Empordà','Selva','la Selva','Pla de l\'Estany','Garrotxa','Ripollès','Cerdanya','Costa Brava','Girona',
        // Alt Empordà
        'Agullana','Albanyà','l\'Armentera','Avinyonet de Puigventós','Bàscara','Biure','Boadella','Borrassà','Cabanelles','Cabanes','Cadaqués','Cantallops','Capmany','Castelló d\'Empúries','Cistella','Colera','Darnius','l\'Escala','Espolla','el Far d\'Empordà','Figueres','Fortià','Garrigàs','Garriguella','la Jonquera','Lladó','Llançà','Llers','Maçanet de Cabrenys','Masarac','Mollet de Peralada','Navata','Ordis','Palau de Santa Eulàlia','Palau-saverdera','Sant Llorenç','Sant Feliu','Castelló','Sant Pere','Sant Miquel','Pau','Pedret i Marzà','Peralada','Pont de Molins','Pontós','Portbou','el Port de la Selva','Rabós','Riumors','Roses','Sant Climent Sescebes','Sant Llorenç de la Muga','Sant Miquel de Fluvià','Sant Mori','Sant Pere Pescador','Santa Llogaia d\'Àlguema','Saus','Camallera','Llampaies','la Selva de Mar','Siurana','Terrades','Torroella de Fluvià','la Vajol','Ventalló','Vilabertran','Viladamat','Vilafant','Vilajuïga','Vilamacolum','Vilamalla','Vilamaniscle','Vilanant','Vila-sacra','Vilaür','Empuriabrava','Sant Martí d\'Empúries','Empúries',
        // Baix Empordà
        'Albons','Begur','Bellcaire d\'Empordà','la Bisbal d\'Empordà','Calonge i Sant Antoni','Calonge','Sant Antoni de Calonge','Castell-Platja d\'Aro','Platja d\'Aro','Castell d\'Aro','s\'Agaró','Colomers','Corçà','Cruïlles','Monells','Foixà','Fontanilles','Forallac','Peratallada','Vulpellac','Garrigoles','Gualta','Jafre','Mont-ras','Palafrugell','Calella de Palafrugell','Llafranc','Tamariu','Palamós','Sant Joan de Palamós','Palau-sator','Pals','Parlavà','la Pera','Regencós','Rupià','Sant Feliu de Guíxols','Santa Cristina d\'Aro','Romanyà de la Selva','Bell-lloc d\'Aro','Solius','Serra de Daró','la Tallada d\'Empordà','Torrent','Torroella de Montgrí','l\'Estartit','Ullà','Ullastret','Ultramort','Vall-llobrega','Verges','Vilopriu','Esclanyà','sa Riera','Aiguablava','sa Tuna','els Masos','Fornells',
        // Gironès
        'Aiguaviva','Bescanó','Bordils','Campllong','Canet d\'Adri','Cassà de la Selva','Celrà','Cervià de Ter','Flaçà','Fornells de la Selva','Juià','Llagostera','Llambilles','Madremanya','Quart','Salt','Sant Andreu Salou','Sant Gregori','Sant Joan de Mollet','Sant Jordi Desvalls','Sant Julià de Ramis','Sant Martí de Llémena','Sant Martí Vell','Sarrià de Ter','Viladasens','Vilablareix','Sant Dalmai','Medinyà','Santa Eugènia','Sant Narcís','Pont Major','Pla de Palau','Montilivi','Mercadal','Barri Vell','Can Gibert del Pla','Montfalgars',
        // Pla de l'Estany
        'Banyoles','Camós','Cornellà del Terri','Crespià','Esponellà','Fontcoberta','Palol de Revardit','Porqueres','Sant Miquel de Campmajor','Serinyà','Vilademuls',
        // Selva
        'Amer','Anglès','Arbúcies','Blanes','Breda','Brunyola','Brunyola i Sant Martí Sapresa','Caldes de Malavella','la Cellera de Ter','Fogars de la Selva','Hostalric','Lloret de Mar','Maçanet de la Selva','Massanes','Osor','Riells i Viabrea','Riudarenes','Riudellots de la Selva','Sant Feliu de Buixalleu','Sant Hilari Sacalm','Sant Julià del Llor i Bonmatí','Santa Coloma de Farners','Sils','Susqueda','Tossa de Mar','Tossa','Vidreres','Vilobí d\'Onyar','Lloret','Sant Vicenç','Sant Sebastià',
        // Garrotxa, Ripollès, Cerdanya
        'Olot','Besalú','Castellfollit de la Roca','Santa Pau','Sant Joan les Fonts','les Preses','la Vall d\'en Bas','Argelaguer','Tortellà','Sant Feliu de Pallerols','Ripoll','Camprodon','Ribes de Freser','Sant Joan de les Abadesses','Puigcerdà','Llívia',
        // Locals, marques i noms propis
        'BravaParty','Brava Party','Casa Club','Papillon','Zsa Zsa','Passarel·la','Costa Este','Millennium','Ultraclub Millennium','Mala Vida','La Mirona','Platea','Sala del Cel','Tahiti','Black and White','Club Cala','Canalla','Gotham','Port Salins','Vistabella','Alàbriga','Roger de Flor','Hotel Zel','El Rampell','Guíxols Arena','Espai Ridaura','Avenir Fanalenc','Temporada Alta','Pastorets','Tió','La Marató','Els Merlots','Mas Pau','Sunset Jazz Club','La Sonora','Different Pub','Lux Girona','Sikim','The Garrison','Can Shelabi','Sala Mariscal','Sala Las Vegas','Sala La Planeta','Barrakudes','tardeo','tardeos','Tardeo','Tardeos',
    );
    // Pobles i comarques que surten a l'agenda (s'actualitza sola)
    if (class_exists('BravaParty_Agenda') && method_exists('BravaParty_Agenda', 'load')) {
        try {
            $data = BravaParty_Agenda::load();
            $events = (is_array($data) && isset($data['events'])) ? $data['events'] : $data;
            if (is_array($events)) {
                foreach ($events as $e) {
                    if (!is_array($e)) { continue; }
                    foreach (array('municipality', 'comarca') as $k) {
                        if (!empty($e[$k]) && is_string($e[$k])) { $p[] = $e[$k]; }
                    }
                }
            }
        } catch (Throwable $t) { /* sense agenda: la llista fixa ja cobreix la província */ }
    }
    $p = apply_filters('bravaparty_glossari_protegits', $p);
    $p = array_values(array_unique(array_filter($p, 'is_string')));
    set_transient('bp_glossari_v1', $p, 6 * HOUR_IN_SECONDS);
    return $p;
}

function bravaparty_glossari_termes() {
    // Paraula catalana (minúscules) => traducció fixa per idioma. Idiomes no llistats: es deixa en català.
    $t = array(
        'quina'  => array('es' => 'quina',  'en' => 'bingo',  'fr' => 'loto',  'de' => 'Bingo', 'it' => 'tombola', 'nl' => 'bingo'),
        'quines' => array('es' => 'quinas', 'en' => 'bingo',  'fr' => 'lotos', 'de' => 'Bingo', 'it' => 'tombole', 'nl' => 'bingo'),
        'plans'  => array('es' => 'planes', 'en' => 'plans',  'fr' => 'sorties', 'de' => 'Events', 'it' => 'eventi', 'nl' => 'uitjes', 'pl' => 'wydarzenia', 'ru' => 'мероприятия', 'zh-CN' => '活动', 'ja' => 'イベント', 'ko' => '이벤트'),
        'llocs'  => array('es' => 'lugares', 'en' => 'places', 'fr' => 'lieux', 'de' => 'Orte', 'it' => 'luoghi', 'nl' => 'plekken', 'pl' => 'miejsc', 'ru' => 'мест', 'zh-CN' => '地点', 'ja' => '場所', 'ko' => '장소'),
    );
    return apply_filters('bravaparty_glossari_termes', $t);
}

function bravaparty_glossari_exactes() {
    // Textos curts que només es canvien si són tot el contingut de l'element (mesos abreujats, menú).
    return apply_filters('bravaparty_glossari_exactes', array(
        'Gen' => array('es' => 'Ene', 'en' => 'Jan', 'fr' => 'Janv', 'de' => 'Jan', 'it' => 'Gen', 'nl' => 'Jan'),
        'Mai' => array('es' => 'May', 'en' => 'May', 'fr' => 'Mai', 'de' => 'Mai', 'it' => 'Mag', 'nl' => 'Mei'),
        'Set' => array('es' => 'Sep', 'en' => 'Sep', 'fr' => 'Sept', 'de' => 'Sep', 'it' => 'Set', 'nl' => 'Sep'),
        'Des' => array('es' => 'Dic', 'en' => 'Dec', 'fr' => 'Déc', 'de' => 'Dez', 'it' => 'Dic', 'nl' => 'Dec'),
        'Quines' => array('es' => 'Quinas', 'en' => 'Bingo', 'fr' => 'Lotos', 'de' => 'Bingo', 'it' => 'Tombole', 'nl' => 'Bingo'),
    ));
}

function bravaparty_glossari_titols() {
    // Errors que el traductor fa al <title> (no es pot protegir amb notranslate).
    return apply_filters('bravaparty_glossari_titols', array(
        'es' => array('Gerona' => 'Girona', 'Playa de Aro' => 'Platja d\'Aro', 'Gironés' => 'Gironès', 'Cuáles' => 'Quinas', 'cuáles' => 'quinas', 'Quines' => 'Quinas', 'Mástiles' => 'Pals', 'Higueras' => 'Figueres', 'Castellón' => 'Castelló', 'Vírgenes' => 'Verges', 'y páginas' => 'y planes', 'llanuras' => 'planes', 'Pastorcillos' => 'Pastorets'),
        'en' => array('Gerona' => 'Girona', 'Playa de Aro' => 'Platja d\'Aro', 'Christmas Quines' => 'Christmas bingo', 'Christmas Eve 2026–27' => 'Christmas bingo 2026–27', 'Christmas Eve 2026-27' => 'Christmas bingo 2026-27', 'Quines' => 'Bingo', 'Quinas' => 'Bingo'),
    ));
}

add_action('save_post', function () { delete_transient('bp_glossari_v1'); });

add_action('wp_head', function () {
    if (is_admin()) { return; }
    $cfg = array(
        'p' => bravaparty_glossari_protegits(),
        't' => bravaparty_glossari_termes(),
        'x' => bravaparty_glossari_exactes(),
        'h' => bravaparty_glossari_titols(),
    );
    echo "<script id=\"bp-glossari\">window.BP_GLOSSARI=" . wp_json_encode($cfg, JSON_UNESCAPED_UNICODE) . ";\n" . BP_GLOSSARI_JS . "</script>\n";
}, 1);

const BP_GLOSSARI_JS = <<<'JS'
(function(){
var G=window.BP_GLOSSARI;if(!G||!window.MutationObserver)return;
var NT='notranslate';
function esc(s){return s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replace(/['’]/g,"['’]").replace(/ /g,'[\\s\\u00a0]+');}
var prot={};G.p.forEach(function(w){w=w.trim();if(!w)return;prot[w]=1;var c=w.charAt(0);
 if(c!==c.toUpperCase())prot[c.toUpperCase()+w.slice(1)]=1;});
var pk=Object.keys(prot).sort(function(a,b){return b.length-a.length;});
var B='(?<![\\p{L}\\p{N}·])',A='(?![\\p{L}\\p{N}·])';
var reP,reP2,reT;var multi=pk.filter(function(w){return /[\s\-'’]/.test(w);}),single=pk.filter(function(w){return !/[\s\-'’]/.test(w);});try{
 var NONE='(?!)';function alt(l){return l.length?l.map(esc).join('|'):NONE;}
 reP=new RegExp(B+'('+alt(single)+')'+A,'gu');
 reP2=new RegExp(B+'('+alt(multi)+')'+A,'giu');
 reT=new RegExp(B+'('+alt(Object.keys(G.t))+')'+A,'giu');
}catch(e){return;}
var SKIP={SCRIPT:1,STYLE:1,NOSCRIPT:1,TEXTAREA:1,INPUT:1,SELECT:1,OPTION:1,CODE:1,PRE:1,FONT:1,svg:1,SVG:1,TITLE:1};
function lang(){var h=document.documentElement,l;if(/translated-(ltr|rtl)/.test(h.className)&&h.lang)l=h.lang;else{var m=document.cookie.match(/googtrans=\/[^\/]*\/([^;]+)/);l=m?decodeURIComponent(m[1]):'ca';}return l.indexOf('zh')===0?'zh-CN':l.split('-')[0];}
function cased(src,out){if(src===src.toUpperCase()&&src!==src.toLowerCase())return out.toUpperCase();if(src.charAt(0)!==src.charAt(0).toLowerCase())return out.charAt(0).toUpperCase()+out.slice(1);return out;}
function termText(span,L){var k=span.getAttribute('data-bp-t'),o=span.getAttribute('data-bp-o'),d=G.t[k]||G.x[k];var v=(d&&L!=='ca'&&d[L])?d[L]:o;span.textContent=(span.getAttribute('data-bp-l')||'')+(G.t[k]?cased(o,v):v)+(span.getAttribute('data-bp-r')||'');}
function blocked(el){return !el||el.closest('.'+NT+',[translate="no"],#wpadminbar,[contenteditable="true"],.gt_switcher_wrapper,.gtranslate_wrapper');}
function wrapNode(n){var s=n.nodeValue;if(!s||s.length<2||!/\p{L}/u.test(s))return;var par=n.parentNode;if(!par||SKIP[par.nodeName]||blocked(par))return;
 var hits=[];var m;function ov(i,j){return hits.some(function(h){return i<h[0]+h[1]&&j>h[0];});}
 reP2.lastIndex=0;while((m=reP2.exec(s)))hits.push([m.index,m[0].length,'p',m[0]]);
 reP.lastIndex=0;while((m=reP.exec(s))){if(!ov(m.index,m.index+m[0].length))hits.push([m.index,m[0].length,'p',m[0]]);}
 reT.lastIndex=0;while((m=reT.exec(s))){var i=m.index,j=i+m[0].length;if(!ov(i,j))hits.push([i,m[0].length,'t',m[0]]);}
 if(!hits.length)return;hits.sort(function(a,b){return a[0]-b[0];});
 /* els espais del voltant van dins el span: el traductor retalla els espais dels seus trossos */
 var prev=0;hits.forEach(function(h){var a=h[0],b=h[0]+h[1];var lead='',tail='';var el=s.slice(Math.max(prev,a-2),a);if(h[2]==='p'&&/^[ldsLDS]['’]$/.test(el)&&(a-2===0||!/[\p{L}]/u.test(s.charAt(a-3)))){a-=2;h[3]=el+h[3];}while(a>prev&&/\s/.test(s.charAt(a-1))){a--;lead=s.charAt(a)+lead;}
  while(b<s.length&&/\s/.test(s.charAt(b))){tail+=s.charAt(b);b++;}h[0]=a;h[1]=b-a;h[4]=lead;h[5]=tail;prev=b;});
 var f=document.createDocumentFragment(),pos=0,L=lang();
 hits.forEach(function(h){if(h[0]>pos)f.appendChild(document.createTextNode(s.slice(pos,h[0])));var sp=document.createElement('span');sp.className=NT;sp.setAttribute('translate','no');
  if(h[2]==='t'){sp.setAttribute('data-bp-t',h[3].toLowerCase());sp.setAttribute('data-bp-o',h[3]);sp.setAttribute('data-bp-l',h[4]);sp.setAttribute('data-bp-r',h[5]);termText(sp,L);}else sp.textContent=h[4]+h[3]+h[5];
  f.appendChild(sp);pos=h[0]+h[1];});
 if(pos<s.length)f.appendChild(document.createTextNode(s.slice(pos)));par.replaceChild(f,n);}
function exact(el){if(!el||el.nodeType!==1||el.children.length||el.hasAttribute('data-bp-t'))return;var t=el.textContent.trim();if(!G.x[t]||el.closest('#wpadminbar'))return;
 el.setAttribute('data-bp-t',t);el.setAttribute('data-bp-o',t);el.classList.add(NT);el.setAttribute('translate','no');termText(el,lang());}
function opts(root){(root.querySelectorAll?root.querySelectorAll('option, svg text'):[]).forEach(function(o){var t=o.textContent.trim();if(prot[t]&&!o.classList.contains(NT)){o.classList.add(NT);o.setAttribute('translate','no');}});}
/* el traductor esborra l'espai d'un tros de text que toca un element (<strong>, <a>, span protegit): el separem en un node propi */
function splitWs(n){var s=n.nodeValue,p=n.parentNode;if(!p||SKIP[p.nodeName]||!/\S/.test(s))return;
 var m=s.match(/^\s+/);if(m&&n.previousSibling&&n.previousSibling.nodeType===1){p.insertBefore(document.createTextNode(m[0]),n);n.nodeValue=s=s.slice(m[0].length);}
 m=s.match(/\s+$/);if(m&&n.nextSibling&&n.nextSibling.nodeType===1){p.insertBefore(document.createTextNode(m[0]),n.nextSibling);n.nodeValue=s.slice(0,s.length-m[0].length);}}
function scan(root){if(!root)return;if(root.nodeType===3){wrapNode(root);exact(root.parentNode);return;}if(root.nodeType!==1||SKIP[root.nodeName])return;
 opts(root);var w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),list=[],n;while((n=w.nextNode()))list.push(n);
 list.forEach(function(x){exact(x.parentNode);});list.forEach(function(x){if(x.parentNode)wrapNode(x);});
 w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);list=[];while((n=w.nextNode()))list.push(n);list.forEach(function(x){if(!blocked(x.parentNode))splitWs(x);});}
/* Contingut escrit directament en castellà (posts -es): no es tradueix a l'espanyol */
var ES=/(^|[^\p{L}])(y|en|el|los|las|del|qué|fechas|horarios|precios|para|con|una|planes|Navidad|Nochevieja)(?![\p{L}])/giu,CA=/(^|[^\p{L}])(i|a|els|les|dels|què|dates|hores|preus|per|amb|plans|Nadal|Cap d’Any|Cap d'Any)(?![\p{L}])/giu;
function isEs(t){var e=(t.match(ES)||[]).length,c=(t.match(CA)||[]).length;return e>=2&&e>c*2;}
function markEs(root){var sel='article, .entry-content, .entry-title, .page-title, .entry-excerpt, .hero-section .page-description, a[href$="-es/"], a[href$="-es"]';
 var els=root.querySelectorAll?[].slice.call(root.querySelectorAll(sel)):[];if(root.matches&&root.matches(sel))els.push(root);
 els.forEach(function(el){if(el.hasAttribute('data-bp-es'))return;var a=el.querySelector('a[href]');var href=(el.closest('a[href]')||a||{}).href||'';
  var es=/-es\/?$/.test(href)||(/-es\/?$/.test(location.pathname)&&!el.matches('article'))||isEs((el.querySelector('h1,h2,h3')||el).textContent.slice(0,400));
  el.setAttribute('data-bp-es',es?'1':'0');if(es)el.setAttribute('lang','es');});}
function applyEs(L){document.querySelectorAll('[data-bp-es="1"]').forEach(function(el){if(L==='es'){el.classList.add(NT);el.setAttribute('translate','no');el.setAttribute('data-bp-esnt','1');}
 else if(el.hasAttribute('data-bp-esnt')){el.classList.remove(NT);el.removeAttribute('translate');el.removeAttribute('data-bp-esnt');}});}
function relang(){var L=lang();applyEs(L);document.querySelectorAll('[data-bp-t]').forEach(function(s){termText(s,L);});fixTitle();}
var lastT='';function fixTitle(){if(!/translated-(ltr|rtl)/.test(document.documentElement.className))return;var L=lang(),m=G.h[L];if(!m)return;var t=document.title,o=t;Object.keys(m).forEach(function(k){t=t.split(k).join(m[k]);});if(t!==o){lastT=t;document.title=t;}}
function start(){markEs(document.body);applyEs(lang());scan(document.body);relang();
 new MutationObserver(function(ms){ms.forEach(function(r){r.addedNodes.forEach(function(a){if(a.nodeType===1&&(a.nodeName==='FONT'||a.classList.contains(NT)))return;if(a.nodeType===1){markEs(a);applyEs(lang());}scan(a);});});}).observe(document.body,{childList:true,subtree:true});
 new MutationObserver(relang).observe(document.documentElement,{attributes:true,attributeFilter:['lang','class']});
 var tt=document.querySelector('title');if(tt)new MutationObserver(function(){if(document.title!==lastT)fixTitle();}).observe(tt,{childList:true,characterData:true,subtree:true});
 document.addEventListener('change',function(e){if(e.target&&e.target.classList&&e.target.classList.contains('gt_selector'))setTimeout(relang,50);},true);}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
JS;
/* === fi glossari de traducció === */
