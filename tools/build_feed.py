import json, re, unicodedata, datetime
H={"La Mirona":"salalamirona","Zsa Zsa":"zsazsadiscotheque","Mala Vida":"malavida_platjadaro","Casa Club":"casaclubpda","Gotham":"gotham_lloret",
"La Cate":"barlacate","La Frontera":"lafronteracadaques","Sala EPIK":"epik_figueres","Federal Cafè":"el_federal_cafe_figueres","Grand Café Latino":"grandcafelatino",
"Massís de l'Albera":"massisdelalbera.com","Sala del Cinema":"lasaladelcinema","Grallers":"lasaladelcinema","Mas Sorrer":"massorrer","TZVR Club":"tzvrclub","BEATS":"plaaaastics",
"Be Out":"beoutdisco","El Club":"its.babylongroup","La Salada":"finocb","El Mas Ribas":"toxic_picnic","Vermuteria LU":"vermuterialu","Can Font":"terramar_visites",
"La Punta":"ultramarclub","Millennium":"thebabyraves","Replay":"miki_pujol","Bar CER":"sotasons.emporda","Clara":"clara__begur","La Fàbrica":"lafabrica.calonge","Auditori":"auditori_gi",
"Platea":"platea_girona","Univers Salsoteca":"bravaparty","La Ruïna":"laruinapalamos","Lincoln":"bar_musical_lincoln","Can Shelabi":"canshelabi","Sala del Cel":"saladelcelgirona","Barrakudes":"barrakudesbegur","Esteva":"barrakudesbegur","Sala Centre Recreatiu":"ajcassa","Biblioteca Municipal":"ajuntamentdepals","El Pati":"elpati_","EZE":"beatsgirona","Cerveseria del Barri Vell":"cerveseria.barrivell","Sala Las Vegas":"sala_lasvegas","Hotel Samba":"palacining","Ultramar":"this.order","El Club":"elclubgirona","Les Muses":"lesmuses_lescala","Palau d'Esports":"femplatjadaro","Kandinsky":"bravaparty","Local Social":"festesmajors","Pl. Mn. Baldiri Reixac":"santacristina_aj"}
G={"Girona":"Gironès","Salt":"Gironès","Platja d'Aro":"Baix Empordà","Sant Feliu de Guíxols":"Baix Empordà","Calonge":"Baix Empordà","Palamós":"Baix Empordà","L'Estartit":"Baix Empordà",
"Torroella de Montgrí":"Baix Empordà","Santa Cristina d'Aro":"Baix Empordà","La Bisbal d'Empordà":"Baix Empordà","Begur":"Baix Empordà","Gualta":"Baix Empordà","Peratallada":"Baix Empordà",
"Figueres":"Alt Empordà","L'Escala":"Alt Empordà","Cadaqués":"Alt Empordà","Castelló d'Empúries":"Alt Empordà","Llançà":"Alt Empordà","Pedret i Marzà":"Alt Empordà","Vilajuïga":"Alt Empordà",
"Viladamat":"Alt Empordà","Portbou":"Alt Empordà","L'Armentera":"Alt Empordà","Roses":"Alt Empordà","Sant Pere Pescador":"Alt Empordà","Cassà de la Selva":"Gironès","Pals":"Baix Empordà","Darnius":"Alt Empordà","Palau-saverdera":"Alt Empordà","Garriguella":"Alt Empordà","Maçanet de Cabrenys":"Alt Empordà","Cabanes":"Alt Empordà","Llers":"Alt Empordà",
"Sant Miquel de Fluvià":"Alt Empordà","Espolla":"Alt Empordà","Lloret de Mar":"Selva","Sils":"Selva","Banyoles":"Pla de l'Estany"}
# (date, time or None, label, title, venue, municipality, artists, price)
E=[
("2026-12-04",None,"Tot el dia (fins al 8/12)","Pista de gel i roda de fira","Pl. dels Estanys","Platja d'Aro",None,"Pista 9 € (45 min)"),
("2026-12-04","15:00",None,"Les Muses: taller de fotobrodat","Les Muses · Alfolí de la Sal","L'Escala","Núria Espinach",None),
("2026-12-04","17:30",None,"Encesa de llums i berenar","Pl. de l'Església","L'Estartit",None,None),
("2026-12-04","18:00",None,"Encesa de llums i xocolatada","Pl. Mn. Baldiri Reixac","Santa Cristina d'Aro",None,None),
("2026-12-04","19:00",None,"Up Quintet","Casa de Cultura","Girona",None,None),
("2026-12-04","19:00",None,"«Les ànimes del mar»","Les Muses · Pl. Víctor Català","L'Escala","BOON",None),
("2026-12-04","19:00",None,"Joan Tardà presenta llibre","Casa Irla","Sant Feliu de Guíxols",None,None),
("2026-12-04","19:45",None,"Gala final De Viu en Viu","Platea","Girona",None,None),
("2026-12-04","20:00",None,"B1n0","Auditori","Girona",None,None),
("2026-12-04","20:00",None,"Les Muses: conferència 5è aniversari","Les Muses","L'Escala","Chloé Tiravy",None),
("2026-12-04","20:30",None,"Jodie Cash & Toni Espelta","La Fàbrica","Calonge",None,None),
("2026-12-04","21:00",None,"Joan Rubau & Lluís Figueras","Bar CER","L'Escala",None,None),
("2026-12-04","22:00",None,"Iván Ferreiro","La Mirona","Salt",None,None),
("2026-12-04","22:00",None,"Ventafocs + Pentina't Lula","Sala Las Vegas","Sant Feliu de Guíxols",None,None),
("2026-12-04","22:00",None,"Andreu Martínez","La Cate","Figueres",None,None),
("2026-12-04","22:30",None,"Leila Claud","La Frontera","Cadaqués",None,None),
("2026-12-04","23:00",None,"DJ Marc Dunjó","Mala Vida","Platja d'Aro",None,None),
("2026-12-04","23:30",None,"DJ Luis de Frutos","La Sonora","Figueres",None,"Gratis"),
("2026-12-04","01:00",None,"DVS1 · CRŪ Act III","La Mirona","Salt","DVS1 + residents","+18"),
("2026-12-04","01:00",None,"Après-ski","Zsa Zsa","Platja d'Aro","Ian Puig, Alec SRL, Beatsker",None),
("2026-12-04","23:45",None,"Gotham 6è aniversari","Gotham","Lloret de Mar","Max Mix (Toni Peret i Quique Tejada)","Entrades a gothamlloret.com"),
("2026-12-04",None,"Nit","Los Cumbiones, nit de cumbia","Grand Café Latino","Lloret de Mar",None,None),
("2026-12-04",None,"Nit","Rumba al Federal","Sala EPIK","Figueres",None,None),
("2026-12-05","10:00",None,"Festa del primer oli","Can Font","Pedret i Marzà","Catversiono","Gratis amb reserva"),
("2026-12-05","10:00",None,"Fira de Nadal (fins a les 19 h)","Pl. Joan Alsina","Castelló d'Empúries",None,None),
("2026-12-05","10:00",None,"Les Muses: tallers de dibuix i collage","Les Muses","L'Escala",None,None),
("2026-12-05","10:30",None,"Grallers 30 anys: cercavila","Grallers","Torroella de Montgrí",None,None),
("2026-12-05","10:30",None,"Fira de Nadal","La Rambla","Sant Feliu de Guíxols",None,None),
("2026-12-05","12:00",None,"Les Muses: conferència","Galeria Port 25","L'Escala","Manel Menéndez",None),
("2026-12-05","12:00",None,"Vermut musical Chihiro & Totoro","La Sala del Cinema","Torroella de Montgrí",None,None),
("2026-12-05",None,"Migdia","Toxic Picnic Vol. 1","El Mas Ribas","Palamós","Sheebam, Jake Maxwell, Marmara","Paella 15 € · taquilla inversa"),
("2026-12-05",None,"Migdia","Calçotada de singles","Vermuteria LU","Llançà",None,"25 €"),
("2026-12-05","15:00",None,"FINO","La Salada","Sant Feliu de Guíxols","Derumber's + DJs","Gratis amb llista"),
("2026-12-05","17:00",None,"Nit de Puríssims","Mas Sorrer","Gualta",None,"Entrada lliure"),
("2026-12-05","17:00",None,"Vespreig amb DJ Tarada","Grallers","Torroella de Montgrí",None,None),
("2026-12-05","17:00",None,"Les Muses: performance","Les Muses · Alfolí de la Sal","L'Escala","Sílvia Rodríguez",None),
("2026-12-05","18:00",None,"El Palmeo","Zsa Zsa","Platja d'Aro","Flamenc, rumba, afrohouse i techno","15 €"),
("2026-12-05","18:00",None,"Plàstics: vinils","BEATS","Girona",None,"Gratis"),
("2026-12-05","18:00",None,"Concert Yes The Music","Mercat de Nadal","Peratallada",None,None),
("2026-12-05","18:00",None,"Cantada de nadales","La Rambla","Sant Feliu de Guíxols",None,None),
("2026-12-05","18:00",None,"Les Muses: tastet de llibre d'artista","Les Muses","L'Escala","Elena Ramos",None),
("2026-12-05","18:00",None,"Quina amb botifarra","Societat la Concòrdia","Darnius",None,"15 €"),
("2026-12-05","18:30",None,"Vespreig Millenni@l","La Mirona","Salt","DJ Genkie",None),
("2026-12-05","18:30",None,"La Quina Verdadera","Centre Cívic","Palau-saverdera",None,None),
("2026-12-05","19:00",None,"Tano!Fest 10è aniversari","TZVR Club","Sant Feliu de Guíxols",None,None),
("2026-12-05","19:00",None,"Toni Cayena: Tardeo Rumbero","La Ruina","Palamós",None,None),
("2026-12-05","19:00",None,"Gran Quina","Sala Polivalent","Garriguella",None,None),
("2026-12-05","19:00",None,"Quina","L'Horta","Maçanet de Cabrenys",None,None),
("2026-12-05","20:00",None,"Jordi Lara: recital","Teatre Mundial","La Bisbal d'Empordà",None,None),
("2026-12-05","22:30",None,"Festa d'Hivern","Local Social","Viladamat",None,None),
("2026-12-05","23:00",None,"DJ Tito Planas","Mala Vida","Platja d'Aro",None,None),
("2026-12-05","23:59",None,"Casoplón","Casa Club","Platja d'Aro",None,"+23"),
("2026-12-05","00:30",None,"La Mona","La Mirona","Salt","DJ Office & DJ Astra","Gratis fins a les 2 h amb la samarreta"),
("2026-12-05","01:00",None,"El Rocío","Zsa Zsa","Platja d'Aro",None,"Llista per DM a @elrociobcn"),
("2026-12-05",None,"Nit","Thirsty Winter","Be Out","Platja d'Aro","Genkiiee, Byruggy",None),
("2026-12-05",None,"Nit","Babylon Group","El Club","Girona","Telastika, Alex VA",None),
("2026-12-05",None,"Nit","Entre2cuerdas","Federal Cafè","Figueres",None,None),
("2026-12-05",None,"Nit","DJ Nieto","Kandinsky Lounge","Figueres",None,None),
("2026-12-05",None,"Nit","Enciende Party","Euphoria Latina","Girona",None,None),
("2026-12-06","10:00",None,"Festa d'Empordàlia","Empordàlia","Vilajuïga",None,"Esmorzar 5 €"),
("2026-12-06","10:00",None,"Fira de Nadal (fins a les 19 h)","Pl. Joan Alsina","Castelló d'Empúries",None,None),
("2026-12-06","10:00",None,"Les Muses: tallers d'art","Les Muses","L'Escala",None,None),
("2026-12-06","12:30",None,"Playgrxvnd en directe","La Punta","L'Escala",None,None),
("2026-12-06","16:00",None,"The Babyraves, festa familiar","Ultraclub Millennium","Sils",None,None),
("2026-12-06","17:00",None,"Quina Freak","Palau d'Esports","Platja d'Aro",None,"Reserva a arocinema.com"),
("2026-12-06","18:00",None,"Deejay Moi + Toni Cayena (19 h)","Mala Vida","Platja d'Aro",None,"Entrada lliure amb consum · +25"),
("2026-12-06","18:00",None,"Impuríssima","Bar CER","L'Escala","Riki Undersounds","Gratis"),
("2026-12-06","18:00",None,"Balls de saló + Remember (21:20)","Replay","Banyoles",None,None),
("2026-12-06","18:30",None,"La Quina Verdadera","Centre Cívic","Palau-saverdera",None,None),
("2026-12-06","19:00",None,"Remember 70s-80s-90s","La Sonora","Figueres",None,None),
("2026-12-06","19:00",None,"Quina","Cabanes","Cabanes",None,None),
("2026-12-06","19:00",None,"Quina","Llers","Llers",None,None),
("2026-12-06","19:00",None,"Quina","Sant Miquel de Fluvià","Sant Miquel de Fluvià",None,None),
("2026-12-06","19:45",None,"Hotel Cochambre, 6è aniversari","Gotham","Lloret de Mar",None,"Portes 18:15"),
("2026-12-06","23:59",None,"SHARK","Casa Club","Platja d'Aro",None,None),
("2026-12-06","01:00",None,"Statuz","Zsa Zsa","Platja d'Aro","DJ El Cejas",None),
("2026-12-07","17:00",None,"Final Party","Clara","Begur","DJ This Order","Copes 8 €"),
("2026-12-07","17:00",None,"«La meva mare és una goril·la»","Teatre Mundial","La Bisbal d'Empordà",None,None),
("2026-12-07","19:00",None,"«L'Olívia i el terratrèmol invisible»","Teatre Mundial","La Bisbal d'Empordà",None,None),
("2026-12-07","19:00",None,"Quina","Cabanes","Cabanes",None,None),
("2026-12-07","20:00",None,"Quina dels Bordegassos + DJ","Pavelló","Vilajuïga",None,"12 €"),
("2026-12-07","23:00",None,"DJ Marc Dunjó","Mala Vida","Platja d'Aro",None,None),
("2026-12-07","01:00",None,"Zsa Zsa Puríssima","Zsa Zsa","Platja d'Aro","Music by Alecs",None),
("2026-12-08","18:00",None,"Yes Nadal!","Teatre Mundial","La Bisbal d'Empordà","Yes The Music",None),
("2026-12-08","18:30",None,"La Quina Verdadera","Centre Cívic","Palau-saverdera",None,None),
("2026-12-08","19:00",None,"Quina","Cabanes","Cabanes",None,None),
("2026-12-08","19:00",None,"Quina","Llers","Llers",None,None),
("2026-12-08","19:00",None,"Quina","Sant Miquel de Fluvià","Sant Miquel de Fluvià",None,None),
("2026-12-03","23:30",None,"Eleccions a la Santa Casa","Platea","Girona","Cosmik, Owlow, Pol Arroyo",None),
("2026-12-04","23:30",None,"Especial sopars d'empresa","Federal Cafè","Figueres",None,"Portes 23:30"),
("2026-12-04","00:30",None,"La Santa Casa","Platea","Girona","Aarpa, Arzze",None),
("2026-12-04",None,"Nit","Friday Music","El Club","Girona","Vanto Degree (all night long)","Llista a Fourvenues"),
("2026-12-05",None,"Nit","Entredoscuerdas","Cerveseria del Barri Vell","Girona",None,None),
("2026-12-05","20:00",None,"Érase una vez los 80","Sala Las Vegas","Sant Feliu de Guíxols","Jorge Santini",None),
("2026-12-05","00:30",None,"La Santa Casa","Platea","Girona","Adco & Brunz","Entrades a plateagirona.com"),
("2026-12-06","11:30",None,"Concert Vermut","Bar Hotel Samba","Lloret de Mar","El Güeno (rumba)","Entrada lliure"),
("2026-12-11",None,"Nit","Krasi","Cerveseria del Barri Vell","Girona",None,None),
("2026-12-12",None,"Nit","Toni Cayena","Cerveseria del Barri Vell","Girona",None,None),
("2026-12-12","23:00",None,"Planta Baixa","Ultramar Club","L'Escala","This Order + Angela Blackburn",None),
("2026-12-18",None,"Nit","Sons al Parc","Cerveseria del Barri Vell","Girona",None,None),
("2026-12-19",None,"Nit","Babylon Group","Cerveseria del Barri Vell","Girona",None,None),
("2026-12-24",None,"Nit","Regi & Friends","Cerveseria del Barri Vell","Girona",None,None),
("2026-12-03","22:00",None,"EZE x Beats","BEATS","Girona",None,"Gratis"),
("2026-12-03","20:00",None,"Cata Limbik","Bar La Cate","Figueres",None,"15 €"),
("2026-12-03","21:30",None,"Concert en directe","El Pati","Figueres",None,None),
("2026-12-04","23:30",None,"La Vaina: bachata i salsa","Univers Salsoteca","Girona","Show de Dance Lab","15 € (combinat + 2 refrescos)"),
("2026-12-04","23:30",None,"Neon Party de les Reines 2027","La Ruïna","Palamós","Jaumw DJ",None),
("2026-12-05","16:00",None,"Xocoliada de la Colla La Liada","Parc de l'Arbreda","Palamós",None,None),
("2026-12-05","17:00",None,"Quina de la Coral El Recer","Sala de ball El Recer","Torroella de Montgrí",None,None),
("2026-12-05","18:00",None,"Quina","Portbou","Portbou",None,None),
("2026-12-05","20:00",None,"Quina","L'Armentera","L'Armentera",None,None),
("2026-12-05",None,"Nit","Els Pets, 40 anys: últim concert de la gira","Auditori","Girona",None,"Queden molt poques entrades"),
("2026-12-05","23:00",None,"Javi Always: sessió Remember","Lincoln","Palamós",None,None),
("2026-12-05","23:59",None,"Sidechain","Sala Las Vegas","Sant Feliu de Guíxols","Albert Salvatierra, N-Gest, Slim Mode, Va08",None),
("2026-12-05","23:00",None,"Puríssima amb DJ Lea","L'Antic","L'Escala",None,None),
("2026-12-05",None,"Nit","Toni Torrico","Can Shelabi","Cadaqués",None,None),
("2026-12-06","10:30",None,"X Mitja Marató de Figueres","Figueres","Figueres",None,None),
("2026-12-06","18:00",None,"Cicle Gaudí: «L'Olívia i el terratrèmol invisible»","Sala Centre Recreatiu","Cassà de la Selva",None,"4,50 € / 3 €"),
("2026-12-06","18:00",None,"Ball amb sorteig","Sala Las Vegas","Sant Feliu de Guíxols",None,None),
("2026-12-06","18:30",None,"Quina","Roses","Roses",None,None),
("2026-12-06","19:00",None,"Quina","L'Armentera","L'Armentera",None,None),
("2026-12-07","20:45",None,"Quina","Portbou","Portbou",None,None),
("2026-12-08","17:00",None,"Quina dels Jubilats La Rectoria","Centre Cívic","Sant Pere Pescador",None,None),
("2026-12-08","18:30",None,"Quina","Roses","Roses",None,None),
("2026-12-08","23:00",None,"Open mic","Can Shelabi","Cadaqués",None,None),
("2026-12-09","17:00",None,"«Històries nadalenques», titelles","Biblioteca Municipal","Pals","Alma i la Mar de Contes",None),
("2026-12-09","17:00",None,"Ball amb berenar","Sala Las Vegas","Sant Feliu de Guíxols",None,None),
("2026-12-12",None,"Nit","Toxik Parties","Sala del Cel","Girona","Phat Otiz, Apocalipz, Lobotek (live)",None),
("2026-12-27","18:00",None,"3a Quina Musical de les Barrakudes","Pl. Esteva i Cruañas","Begur",None,None),
]
def slug(s):
    s=unicodedata.normalize('NFKD',s).encode('ascii','ignore').decode().lower()
    return re.sub(r'[^a-z0-9]+','-',s).strip('-')
ev=[];seen=set()
for d,t,l,ti,ve,mu,ar,pr in E:
    h=next((v for k,v in H.items() if k.lower() in ve.lower()),'bravaparty')
    i=slug(f"{d}-{t or l}-{ti}-{mu}")[:118]
    n=2
    while i in seen: i=i[:115]+f"-{n}"; n+=1
    seen.add(i)
    e={"id":i,"title":ti,"date":d,"venue":ve,"municipality":mu,"comarca":G.get(mu,""),"status":"confirmed",
       "source_url":f"https://www.instagram.com/{h}/","source_label":f"@{h}" if h!='bravaparty' else "Cens BravaParty","checked_on":"2026-12-02"}
    
    if t: e["start_time"]=t
    if l and not t: e["time_label"]=l
    if ar: e["artists"]=ar
    if pr: e["price"]=pr
    ev.append(e)
# Fusió: conserva els plans d'agenda.json que no surten de la llista E (afegits a mà o per altres censos)
try:
    prev=json.load(open('agenda.json'))['events']
except Exception:
    prev=[]
# si un id ja existeix a agenda.json, mana la versió d'agenda.json (pot tenir correccions fetes a mà)
pids={e['id'] for e in prev}
ev=[e for e in ev if e['id'] not in pids]+prev
# Comarques fora de l'àmbit de BravaParty (decisió de Lluís, 03/12/2026). El Pla de l'Estany sí que hi és.
EXCLOSES={"Garrotxa","Ripollès"}
MUNICIPIS_EXCLOSOS={"Olot","Ripoll","Besalú","Castellfollit de la Roca","Santa Pau","Sant Joan les Fonts","Camprodon","Sant Joan de les Abadesses","Ribes de Freser","Campdevànol","Setcases","Vallfogona de Ripollès","Ogassa"}
ev=[e for e in ev if e.get('comarca') not in EXCLOSES and e.get('municipality') not in MUNICIPIS_EXCLOSOS]
ev.sort(key=lambda e:(e['date'],e.get('start_time') or '99'))
out={"schema_version":"2.0.0","updated_at":datetime.datetime.now(datetime.timezone.utc).isoformat(timespec='seconds'),"timezone":"Europe/Madrid","events":ev}
json.dump(out,open('agenda.json','w'),ensure_ascii=False,indent=1)
print(len(ev))
