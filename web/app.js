/* ==========================================================================
   DubPulse Studio v2 — Obsidian Theater + Split Deck
   Features:
     - 12-Market Popover Grid + 10-Voice 2s Real Supertonic 3 Audition
     - Live 60fps Synced SRT Highlight + Click-to-Seek Playback
     - Collapsible Advanced Tuning Popover (Steps / SRT Width / Silence)
     - Real 44.1kHz WAV + UTF-8 BOM SRT / TXT Export + Bilingual ZH/EN
   ========================================================================== */

const MARKETS = [
  {
    code: 'US', lang: 'en', region: 'WEST', defaultSpeed: 1.05, cps: 15.5,
    zh: '美国 · 英语', en: 'US · English',
    presets: {
      ecom: 'Stop scrolling! Still wasting 20 minutes ironing every morning? This pocket steam brush smooths wrinkles in 15 seconds flat. Tap the link below for 40% off today only.',
      brand: 'Designed for effortless movement. Engineered with acoustic precision. Discover the new standard of everyday performance—available now worldwide.',
      shorts: 'Most people get this one detail completely wrong when filming product videos. Fix your lighting angle by just thirty degrees, and watch your conversion rate double.',
      multiline: 'Wait until you see the before-and-after result.\nZero harsh chemicals, safe for sensitive skin.\nOver fifty thousand verified five-star reviews.\nClaim your launch bundle before midnight.'
    }
  },
  {
    code: 'ES', lang: 'es', region: 'WEST', defaultSpeed: 1.05, cps: 15.0,
    zh: '西班牙 · 西语', en: 'ES · Spanish',
    presets: {
      ecom: '¡Deja de deslizar! ¿Todavía pierdes veinte minutos planchando cada mañana? Este vaporizador portátil elimina arrugas en quince segundos. Aprovecha hoy un cuarenta por ciento de descuento.',
      brand: 'Diseñado para acompañarte cada día con precisión y estilo. Descubre una nueva experiencia pensada para quienes exigen resultados reales desde el primer uso.',
      shorts: 'Casi todo el mundo comete este error al grabar anuncios para redes sociales. Cambia el ritmo de los primeros tres segundos y multiplicarás tus visitas.',
      multiline: 'Mira el cambio en solo diez segundos.\nFórmula ligera, sin residuos y apta para todo tipo de piel.\nEnvío rápido en veinticuatro horas a toda España.\nHaz tu pedido ahora con oferta limitada.'
    }
  },
  {
    code: 'DE', lang: 'de', region: 'WEST', defaultSpeed: 1.00, cps: 14.2,
    zh: '德国 · 德语', en: 'DE · German',
    presets: {
      ecom: 'Kurz anhalten! Verlierst du jeden Morgen noch zwanzig Minuten beim Bügeln? Dieser kompakte Dampfglätter entfernt Falten in fünfzehn Sekunden. Sichere dir heute vierzig Prozent Rabatt.',
      brand: 'Entwickelt für kompromisslose Präzision und zeitloses Design. Erlebe eine neue Qualität, die deinen Alltag spürbar einfacher macht.',
      shorts: 'Die meisten Produktvideos verlieren ihre Zuschauer in den ersten drei Sekunden. Mit einem klaren Einstieg und präzisen Untertiteln verdoppelst du deine Reichweite.',
      multiline: 'Sieh den Unterschied in nur zehn Sekunden.\nSanfte Formel, dermatologisch getestet.\nSchneller Versand innerhalb von 24 Stunden.\nJetzt im limitierten Angebot sichern.'
    }
  },
  {
    code: 'FR', lang: 'fr', region: 'WEST', defaultSpeed: 1.05, cps: 14.8,
    zh: '法国 · 法语', en: 'FR · French',
    presets: {
      ecom: 'Attends une seconde ! Tu perds encore vingt minutes à repasser chaque matin ? Ce défroisseur de poche lisse tes vêtements en quinze secondes. Profite de quarante pour cent de réduction aujourd’hui.',
      brand: 'Pensé pour allier élégance, légèreté et performance au quotidien. Découvrez un nouveau standard conçu pour durer.',
      shorts: 'La plupart des créateurs font la même erreur dans les trois premières secondes. Un rythme vocal net et des sous-titres fluides changent tout.',
      multiline: 'Regarde le résultat dès la première utilisation.\nFormule douce adaptée aux peaux sensibles.\nLivraison rapide partout en France.\nCommande aujourd’hui à prix lancement.'
    }
  },
  {
    code: 'IT', lang: 'it', region: 'WEST', defaultSpeed: 1.05, cps: 14.8,
    zh: '意大利 · 意语', en: 'IT · Italian',
    presets: {
      ecom: 'Fermati un attimo! Perdi ancora venti minuti a stirare ogni mattina? Questo stiratore a vapore tascabile elimina le pieghe in quindici secondi. Approfitta oggi del quaranta per cento di sconto.',
      brand: 'Progettato con stile essenziale e precisione acustica. Scopri un nuovo modo di vivere la qualità ogni giorno.',
      shorts: 'Quasi tutti sbagliano i primi tre secondi nei video brevi. Basta una voce chiara e sottotitoli ben sincronizzati per raddoppiare le conversioni.',
      multiline: 'Guarda la differenza in pochi secondi.\nFormula leggera, sicura per l’uso quotidiano.\nSpedizione rapida in tutta Italia in 24 ore.\nOrdina ora con offerta esclusiva.'
    }
  },
  {
    code: 'PT', lang: 'pt', region: 'WEST', defaultSpeed: 1.05, cps: 14.8,
    zh: '葡语 · 巴/葡', en: 'PT · Portuguese',
    presets: {
      ecom: 'Para tudo agora! Ainda perdes vinte minutos passando roupa todas as manhãs? Este vaporizador portátil tira amassados em quinze segundos. Garante hoje quarenta por cento de desconto no link abaixo.',
      brand: 'Criado para unir sofisticação, agilidade e resultado real. Descubra o novo padrão de qualidade feito para o seu ritmo.',
      shorts: 'A maioria dos vídeos curtos perde atenção nos primeiros três segundos. Ajuste a abertura e use legendas sincronizadas para multiplicar suas vendas.',
      multiline: 'Veja o antes e depois em segundos.\nFórmula suave, testada dermatologicamente.\nEntrega rápida com rastreamento completo.\nGaranta o seu kit promocional hoje.'
    }
  },
  {
    code: 'NL', lang: 'nl', region: 'WEST', defaultSpeed: 1.00, cps: 14.4,
    zh: '荷兰 · 荷语', en: 'NL · Dutch',
    presets: {
      ecom: 'Even stoppen! Verlies je elke ochtend nog twintig minuten met strijken? Deze compacte kledingstomer maakt alles glad in vijftien seconden. Bekijk vandaag nog de korting via de link.',
      brand: 'Ontworpen voor strakke eenvoud en directe prestaties. Ontdek een nieuwe standaard waar je elke dag op kunt bouwen.',
      shorts: 'De meeste korte video’s verliezen kijkers in de eerste drie seconden. Met een heldere stem en strakke ondertitels stijgt je conversie direct.',
      multiline: 'Zie het verschil binnen tien seconden.\nZachte formule voor dagelijks gebruik.\nMorgen al bezorgd in heel Nederland.\nBestel vandaag met lanceringskorting.'
    }
  },
  {
    code: 'SE', lang: 'sv', region: 'WEST', defaultSpeed: 1.00, cps: 14.2,
    zh: '瑞典 · 瑞语', en: 'SE · Swedish',
    presets: {
      ecom: 'Vänta en sekund! Lägger du fortfarande tjugo minuter på att stryka varje morgon? Denna portabla ångstrykare slätar ut veck på femton sekunder. Klicka på länken för dagens rabatt.',
      brand: 'Skapad med skandinavisk minimalism och pålitlig precision. Upplev en ny nivå av kvalitet i varje detalj.',
      shorts: 'De flesta korta videor tappar tittare under de första tre sekunderna. En tydlig öppning och exakta undertexter gör hela skillnaden.',
      multiline: 'Se resultatet redan efter första användningen.\nSkonsam formula för känslig hud.\nSnabb leverans i hela Sverige.\nBeställ idag till specialpris.'
    }
  },
  {
    code: 'PL', lang: 'pl', region: 'CEE', defaultSpeed: 1.00, cps: 14.2,
    zh: '波兰 · 波兰语', en: 'PL · Polish',
    presets: {
      ecom: 'Zatrzymaj się na chwilę! Nadal tracisz dwadzieścia minut na prasowanie każdego ranka? Ta kieszonkowa parownica wygładza zagniecenia w piętnaście sekund. Sprawdź dzisiejszą promocję w linku poniżej.',
      brand: 'Stworzone z myślą o nowoczesnym stylu życia. Połączenie minimalistycznej formy i niezawodnej technologii, która działa dokładnie wtedy, gdy jej potrzebujesz.',
      shorts: 'Większość twórców popełnia ten sam błąd w pierwszych trzech sekundach wideo. Zastosuj wyraźny haczyk głosowy, a retencja widzów wzrośnie niemal natychmiast.',
      multiline: 'Zobacz różnicę już po pierwszym użyciu.\nBezpieczna formuła potwierdzona badaniami.\nSzybka dostawa w całej Polsce w 24 godziny.\nZamów dzisiaj i odbierz rabat powitalny.'
    }
  },
  {
    code: 'CZ', lang: 'cs', region: 'CEE', defaultSpeed: 1.00, cps: 14.0,
    zh: '捷克 · 捷克语', en: 'CZ · Czech',
    presets: {
      ecom: 'Počkejte sekundu! Stále každé ráno ztrácíte čas žehlením? Tento kapesní napařovač vyhladí záhyby během patnácti sekund. Klikněte na odkaz a získejte dnešní slevu.',
      brand: 'Navrženo pro čistý zvuk a maximální spolehlivost. Poznejte nový standard kvality, který promění každý detail vaší každodenní rutiny.',
      shorts: 'Většina krátkých videí selže během prvních tří sekund. Stačí zkrátit úvodní větu a přidat jasné titulky, které udrží pozornost diváka.',
      multiline: 'Podívejte se na výsledek před a po.\nLehké složení vhodné pro každodenní použití.\nRychlé doručení po celé České republice.\nObjednejte ještě dnes za akční cenu.'
    }
  },
  {
    code: 'HU', lang: 'hu', region: 'CEE', defaultSpeed: 1.00, cps: 13.8,
    zh: '匈牙利 · 匈语', en: 'HU · Hungarian',
    presets: {
      ecom: 'Állj meg egy pillanatra! Még mindig húsz percet vasalsz minden reggel? Ez a kompakt gőzölő tizenöt másodperc alatt kisimítja a gyűrődéseket. Kattints a linkre a mai kedvezményért!',
      brand: 'Modern dizájn és kompromisszummentes teljesítmény egyetlen eszközben. Fedezd fel az új generációs megoldást a mindennapi kényelemért.',
      shorts: 'A legtöbb rövid videó az első három másodpercben veszíti el a nézőket. Használj lendületes nyitómondatot és pontos feliratokat a jobb eredményért.',
      multiline: 'Nézd meg a különbséget azonnal.\nKíméletes formula, klinikailag tesztelve.\nGyors kiszállítás Magyarország egész területére.\nRendeld meg ma limitált áron.'
    }
  },
  {
    code: 'RO', lang: 'ro', region: 'CEE', defaultSpeed: 1.05, cps: 14.8,
    zh: '罗马尼亚 · 罗语', en: 'RO · Romanian',
    presets: {
      ecom: 'Oprește-te o secundă! Încă pierzi douăzeci de minute călcând haine în fiecare dimineață? Acest aparat portabil cu abur elimină cutele în cincisprezece secunde. Intră pe link pentru oferta de azi.',
      brand: 'Creat pentru ritmul tău zilnic, cu atenție la fiecare detaliu. Descoperă echilibrul perfect între eleganță, viteză și performanță reală.',
      shorts: 'Majoritatea clipurilor scurte pierd atenția publicului în primele trei secunde. Folosește o voce clară și subtitrări bine sincronizate pentru conversii mai mari.',
      multiline: 'Vezi transformarea în doar câteva secunde.\nIngrediente blânde, potrivite pentru utilizare zilnică.\nLivrare rapidă oriunde în România.\nComandă acum cu reducere specială.'
    }
  },
  {
    code: 'SK', lang: 'sk', region: 'CEE', defaultSpeed: 1.00, cps: 14.0,
    zh: '斯洛伐克 · 斯语', en: 'SK · Slovak',
    presets: {
      ecom: 'Zastavte sa na chvíľu! Stále každé ráno strácate čas žehlením? Tento kompaktný naparovač vyrovná záhyby za pätnásť sekúnd. Kliknite na odkaz a využite dnešnú zľavu.',
      brand: 'Navrhnuté s dôrazom na čistotu dizajnu a spoľahlivý výkon. Objavte novú úroveň komfortu, na ktorú sa môžete spoľahnúť každý deň.',
      shorts: 'Väčšina krátkych videí stratí diváka hneď v prvých troch sekundách. Zrýchlite úvod a doplňte prehľadné titulky pre vyšší dosah.',
      multiline: 'Pozrite si rozdiel už po prvom použití.\nJemné zloženie bez zbytočných prísad.\nRýchle doručenie po celom Slovensku.\nObjednajte dnes v limitovanej ponuke.'
    }
  },
  {
    code: 'SI', lang: 'sl', region: 'CEE', defaultSpeed: 1.00, cps: 14.0,
    zh: '斯洛文尼亚 · 斯洛文尼亚语', en: 'SI · Slovenian',
    presets: {
      ecom: 'Počakaj trenutek! Še vedno vsako jutro izgubljaš čas z likanjem? Ta prenosni parni likalnik zgladi gube v petnajstih sekundah. Klikni povezavo za današnji popust.',
      brand: 'Zasnovano za sodoben življenjski slog in brezhibno natančnost. Odkrijte novo raven kakovosti, ki vas spremlja na vsakem koraku.',
      shorts: 'Večina kratkih videov izgubi pozornost v prvih treh sekundah. Z jasnim uvodom in dobro odmerjenimi podnapisi lahko podvojite oglede.',
      multiline: 'Poglej rezultat v samo nekaj sekundah.\nNežna formula za vsakodnevno uporabo.\nHitra dostava po vsej Sloveniji.\nNaroči še danes po posebni ceni.'
    }
  },
  {
    code: 'LT', lang: 'lt', region: 'CEE', defaultSpeed: 1.00, cps: 13.6,
    zh: '立陶宛 · 立陶宛语', en: 'LT · Lithuanian',
    presets: {
      ecom: 'Sustokite akimirkai! Vis dar kiekvieną rytą gaištate laiką lygindami drabužius? Šis kompaktiškas garintuvas išlygina raukšles per penkiolika sekundžių. Spauskite nuorodą ir pasinaudokite šios dienos nuolaida.',
      brand: 'Sukurta tikslumui ir kasdieniam patogumui. Atraskite naują kokybės standartą, kuriame susilieja modernus dizainas ir patikima technologija.',
      shorts: 'Dauguma trumpųjų vaizdo įrašų praranda žiūrovus per pirmąsias tris sekundes. Aiškus įvadas ir tikslūs subtitrai padeda išlaikyti dėmesį iki galo.',
      multiline: 'Pamatykite pokytį per kelias sekundes.\nŠvelni sudėtis, tinkanti kasdieniam naudojimui.\nGreitas pristatymas visoje Lietuvoje.\nUžsisakykite šiandien su specialia nuolaida.'
    }
  },
  {
    code: 'BG', lang: 'bg', region: 'CEE', defaultSpeed: 1.00, cps: 14.0,
    zh: '保加利亚 · 保语', en: 'BG · Bulgarian',
    presets: {
      ecom: 'Спрете за секунда! Все още ли губите двадесет минути в гладене всяка сутрин? Този преносим уред с пара изглажда гънките за петнадесет секунди. Вижте днешната оферта в линка отдолу.',
      brand: 'Създаден за съвременния ритъм с внимание към всеки детайл. Открийте ново ниво на качество и надеждност за вашето ежедневие.',
      shorts: 'Повечето кратки видеа губят аудиторията още в първите три секунди. Използвайте силно начало и ясни субтитри за по-висока ангажираност.',
      multiline: 'Вижте разликата само за няколко секунди.\nНежна формула, подходяща за всеки ден.\nБърза доставка до всяка точка на България.\nПоръчайте днес с ограничена отстъпка.'
    }
  },
  {
    code: 'HR', lang: 'hr', region: 'CEE', defaultSpeed: 1.00, cps: 14.2,
    zh: '克罗地亚 · 克语', en: 'HR · Croatian',
    presets: {
      ecom: 'Stani na sekundu! Još uvijek svako jutro gubiš dvadeset minuta na glačanje? Ovo prijenosno parno glačalo izravnava nabore za petnaest sekundi. Klikni link za današnji popust.',
      brand: 'Dizajnirano za preciznost i svakodnevnu lakoću. Otkrijte novu generaciju performansi koja spaja moderan stil i vrhunsku pouzdanost.',
      shorts: 'Većina kratkih videa izgubi pažnju gledatelja u prve tri sekunde. Jasna uvodna rečenica i precizni titlovi donose znatno bolje rezultate.',
      multiline: 'Pogledaj razliku u samo deset sekundi.\nLagana formula idealna za svakodnevnu njegu.\nBrza dostava diljem Hrvatske.\nNaruči danas uz posebnu promotivnu cijenu.'
    }
  },
  {
    code: 'GR', lang: 'el', region: 'CEE', defaultSpeed: 1.00, cps: 14.0,
    zh: '希腊 · 希腊语', en: 'GR · Greek',
    presets: {
      ecom: 'Σταμάτα για ένα δευτερόλεπτο! Χάνεις ακόμα είκοσι λεπτά σιδερώνοντας κάθε πρωί; Αυτός ο φορητός ατμοσιδερωτής εξαφανίζει τις ζάρες σε δεκαπέντε δευτερόλεπτα. Δες τη σημερινή προσφορά στον σύνδεσμο.',
      brand: 'Σχεδιασμένο για καθαρή αισθητική και αξιόπιστη απόδοση κάθε μέρα. Ανακάλυψε το νέο πρότυπο ποιότητας.',
      shorts: 'Τα περισσότερα σύντομα βίντεο χάνουν το κοινό στα πρώτα τρία δευτερόλεπτα. Μια καθαρή φωνή και ακριβείς υπότιτλοι διπλασιάζουν τα αποτελέσματα.',
      multiline: 'Δες τη διαφορά σε λίγα μόνο δευτερόλεπτα.\nΑπαλή σύνθεση κατάλληλη για κάθε μέρα.\nΓρήγορη αποστολή σε όλη την Ελλάδα.\nΠαράγγειλε σήμερα με ειδική έκπτωση.'
    }
  },
  {
    code: 'RU', lang: 'ru', region: 'CEE', defaultSpeed: 1.00, cps: 14.0,
    zh: '俄语区 · 俄语', en: 'RU · Russian',
    presets: {
      ecom: 'Подожди секунду! Всё ещё тратишь двадцать минут на глажку каждое утро? Этот компактный отпариватель разглаживает складки за пятнадцать секунд. Переходи по ссылке за сегодняшней скидкой.',
      brand: 'Создано для чистого звучания и безупречного ритма каждый день. Откройте новый стандарт качества и технологий.',
      shorts: 'Большинство коротких видео теряют зрителей в первые три секунды. Чёткая озвучка и точные субтитры мгновенно повышают удержание.',
      multiline: 'Посмотрите на результат за десять секунд.\nБережная формула для ежедневного ухода.\nБыстрая доставка прямо до двери.\nОформите заказ сегодня по специальной цене.'
    }
  },
  {
    code: 'JP', lang: 'ja', region: 'ASIA', defaultSpeed: 1.05, cps: 7.5,
    zh: '日本 · 日语', en: 'JP · Japanese',
    presets: {
      ecom: 'ちょっと待って！毎朝のアイロンがけ、まだ二十分もかけていませんか？このミニスチーマーなら、わずか十五秒でシワがすっきり伸びます。本日限定四十パーセントオフ、下のリンクからチェック。',
      brand: '洗練されたデザインと、確かな機能美。毎日のルーティンを静かに、そして鮮やかに変える新しいスタンダードを、今あなたの手に。',
      shorts: 'ショート動画の再生数が伸びない一番の原因は、最初の三秒にあります。テンポの良いナレーションと読みやすい字幕を入れるだけで、視聴維持率は大きく変わります。',
      multiline: 'たった十秒でわかる、この仕上がり。\n肌にやさしい処方で毎日使えます。\n日本全国へ最短翌日にお届け。\n今だけの特別セットをお見逃しなく。'
    }
  },
  {
    code: 'KR', lang: 'ko', region: 'ASIA', defaultSpeed: 1.05, cps: 9.2,
    zh: '韩国 · 韩语', en: 'KR · Korean',
    presets: {
      ecom: '잠깐만요! 매일 아침 다림질하는 데 아직도 이십 분씩 쓰고 계신가요? 이 휴대용 스팀 다리미는 단 십오 초 만에 주름을 깔끔하게 펴줍니다. 오늘 한정 사십 퍼센트 할인, 아래 링크에서 확인하세요.',
      brand: '절제된 디자인과 정교한 사운드의 완벽한 균형. 당신의 일상을 바꾸는 새로운 기준을 지금 만나보세요.',
      shorts: '쇼츠 영상의 성패는 처음 삼 초에서 갈립니다. 또렷한 보이스오버와 정확한 자막 싱크만으로 완주율이 두 배 이상 올라갑니다.',
      multiline: '단 십 초 만에 확인되는 확실한 차이.\n민감한 피부에도 순하게 사용할 수 있습니다.\n오늘 주문하면 내일 바로 도착.\n한정 특가 혜택을 놓치지 마세요.'
    }
  },
  {
    code: 'VN', lang: 'vi', region: 'ASIA', defaultSpeed: 1.05, cps: 14.5,
    zh: '越南 · 越语', en: 'VN · Vietnamese',
    presets: {
      ecom: 'Khoan đã nào! Bạn vẫn tốn hai mươi phút là quần áo mỗi sáng sao? Chiếc bàn là hơi nước cầm tay này làm phẳng nếp nhăn chỉ trong mười lăm giây. Nhấn vào link bên dưới để nhận ưu đãi bốn mươi phần trăm hôm nay.',
      brand: 'Thiết kế tinh tế kết hợp cùng công nghệ hiện đại. Khám phá chuẩn mực mới mang lại hiệu quả vượt trội mỗi ngày.',
      shorts: 'Hầu hết video ngắn đều mất người xem ngay trong ba giây đầu tiên. Một giọng đọc cuốn hút cùng phụ đề khớp nhịp sẽ giúp tăng gấp đôi chuyển đổi.',
      multiline: 'Xem sự khác biệt chỉ sau mười giây.\nCông thức dịu nhẹ, an toàn cho mọi loại da.\nGiao hàng nhanh toàn quốc trong 24 giờ.\nĐặt ngay hôm nay với giá ưu đãi.'
    }
  },
  {
    code: 'ID', lang: 'id', region: 'ASIA', defaultSpeed: 1.05, cps: 14.8,
    zh: '印尼 · 印尼语', en: 'ID · Indonesian',
    presets: {
      ecom: 'Tunggu sebentar! Masih buang waktu dua puluh menit menyetrika setiap pagi? Setrika uap portabel ini merapikan pakaian hanya dalam lima belas detik. Klik tautan di bawah untuk diskon empat puluh persen hari ini.',
      brand: 'Dirancang untuk kepraktisan modern dengan performa maksimal. Temukan standar baru kualitas untuk aktivitas harian Anda.',
      shorts: 'Sebagian besar video pendek kehilangan penonton di tiga detik pertama. Gunakan pembuka yang kuat dan subtitle yang akurat untuk hasil lebih tinggi.',
      multiline: 'Lihat hasilnya hanya dalam sepuluh detik.\nFormula lembut dan aman digunakan setiap hari.\nPengiriman cepat ke seluruh Indonesia.\nPesan sekarang dengan promo terbatas.'
    }
  },
  {
    code: 'TR', lang: 'tr', region: 'ASIA', defaultSpeed: 1.05, cps: 14.4,
    zh: '土耳其 · 土耳其语', en: 'TR · Turkish',
    presets: {
      ecom: 'Bir saniye dur! Her sabah ütü yapmak için hâlâ yirmi dakika mı harcıyorsun? Bu taşınabilir buharlı düzleştirici kırışıklıkları on beş saniyede açar. Bugüne özel yüzde kırk indirim için bağlantıya tıkla.',
      brand: 'Yalın tasarım ve güçlü performans bir arada. Günlük rutininizi kolaylaştıran yeni kalite standardını keşfedin.',
      shorts: 'Kısa videoların çoğu izleyiciyi ilk üç saniyede kaybeder. Net bir seslendirme ve senkronize altyazı ile izlenme oranınızı ikiye katlayın.',
      multiline: 'Farkı sadece on saniyede görün.\nHassas ciltler için uygun nazik formül.\nTürkiye genelinde hızlı teslimat.\nBugüne özel fırsatla hemen sipariş verin.'
    }
  }
];

const VOICES = [
  { id: 'F1', name: 'Sarah', gender: 'F', zhTag: '通用商业女声', enTag: 'All-round Commercial', zhDesc: '清亮自然 · 适合跨境电商主推、品牌口播与多国通用场景', enDesc: 'Clear & versatile — ideal for cross-border e-commerce & brand dubbing' },
  { id: 'F2', name: 'Lily', gender: 'F', zhTag: '活力带货女声', enTag: 'Energetic E-Com', zhDesc: '轻快抓耳 · 适合 TikTok / Reels 黄金三秒种草与爆款带货', enDesc: 'Bright & energetic — built for TikTok / Reels hooks' },
  { id: 'F3', name: 'Jessica', gender: 'F', zhTag: '知性解说女声', enTag: 'Editorial Review', zhDesc: '清晰克制 · 适合 YouTube 测评、开箱与功能卖点拆解', enDesc: 'Articulate & composed — great for YouTube reviews & explainers' },
  { id: 'F4', name: 'Olivia', gender: 'F', zhTag: '温暖叙事女声', enTag: 'Warm Lifestyle', zhDesc: '柔和亲切 · 适合美妆个护、家居生活与品牌故事旁白', enDesc: 'Warm & relatable — suited for beauty & brand storytelling' },
  { id: 'F5', name: 'Emily', gender: 'F', zhTag: '质感广告女声', enTag: 'Luxury Brand Ad', zhDesc: '高级干练 · 适合商业 TVC、新品发布与高端品牌片', enDesc: 'Polished & executive — tailored for commercials & launches' },
  { id: 'M1', name: 'Alex', gender: 'M', zhTag: '沉稳品牌男声', enTag: 'Authoritative Brand', zhDesc: '稳重可信 · 适合数码科技、汽车与企业宣传片配音', enDesc: 'Confident & grounded — great for tech & corporate films' },
  { id: 'M2', name: 'James', gender: 'M', zhTag: '资讯解说男声', enTag: 'Documentary / YT', zhDesc: '节奏利落 · 适合 YouTube 深度解说、新闻资讯与知识频道', enDesc: 'Crisp pacing — built for YouTube commentary & documentaries' },
  { id: 'M3', name: 'Robert', gender: 'M', zhTag: '磁性广告男声', enTag: 'Deep Commercial', zhDesc: '低沉质感 · 适合强冲击商业广告、预告片与高端单品', enDesc: 'Deep & resonant — ideal for bold TVCs & high-impact ads' },
  { id: 'M4', name: 'Sam', gender: 'M', zhTag: '活力种草男声', enTag: 'Youthful Hook', zhDesc: '年轻直接 · 适合欧美/中东欧社媒痛点种草与快节奏口播', enDesc: 'Direct & youthful — great for fast social media hooks' },
  { id: 'M5', name: 'Daniel', gender: 'M', zhTag: '专业旁白男声', enTag: 'Clean Narration', zhDesc: '吐字严谨 · 适合产品教程、说明书与长文本多语种本地化', enDesc: 'Neutral & precise — suited for tutorials & localization' }
];

const I18N = {
  zh: {
    pageTitle: 'DubPulse Studio | 跨境多语种配音与字幕工作台',
    pickMarketTitle: '选择投放国家 / 语种 (24 国)',
    regionAll: '全部 24',
    regionCee: '中东欧 11',
    regionWest: '欧美主力 8',
    regionAsia: '亚太新兴 5',
    pickVoiceTitle: '选择配音音色 · 点击 ▶ 试听 2s 样音',
    genderAll: '全部 10',
    genderF: '女声 F1–F5',
    genderM: '男声 M1–M5',
    engineTag: 'AGENT READY',
    clearBtn: '清空',
    placeholder: '输入目标国家语种的配音台词，或点击下方场景灵感快速试听（10–600 字符）...',
    presetEcom: '跨境带货',
    presetBrand: '商业 TVC',
    presetShorts: '短视频解说',
    presetMultiline: '多段字幕',
    presetFreeform: '自由输入',
    minCharWarn: '至少 10 字符',
    speedLabel: '语速',
    advBtn: '高级',
    advTitle: '专业声学与字幕调节',
    qualityLabel: '合成精度 (Steps)',
    qualityHint: '默认 8 步最快最稳；12–16 步细节更饱满',
    srtWidthLabel: 'SRT 单行字符上限',
    srtHint: 'TikTok / Reels 竖屏推荐 28–38 字符',
    silenceLabel: '句间停顿',
    silenceHint: '短视频快节奏推荐 0.15–0.25s',
    generateBtn: '生成配音',
    generatingBtn: '正在合成...',
    standbyTitle: '准备就绪 · 等待生成',
    standbyDesc: '在左侧输入外语台词并点击「生成配音」，右侧将呈现 44.1kHz 无损波形、播放同步高亮字幕与 WAV / SRT / TXT 导出。',
    standbyAudition: (v) => `试听当前声线 · ${v.id} ${v.name} (2s)`,
    mLat: '耗时',
    mDur: '时长',
    tabSrt: 'SRT 同步字幕',
    tabTxt: 'TXT 全文',
    copySrt: '复制',
    dlWav: 'WAV 无损',
    dlSrt: 'SRT 字幕',
    dlTxt: 'TXT 全文',
    copiedToast: '已复制字幕到剪贴板',
    dlToast: (fmt) => `已导出 ${fmt} 文件`,
    auditionToast: (v, code) => `正在试听 ${v.id} ${v.name} (${code}) 2s 样音`,
    translateBtn: (m) => `翻译为 ${m.zh.split('·')[0].trim()}语`,
    translating: '翻译润色中...',
    restoreSrcBtn: '↩ 还原原文',
    autoSwitchedToast: (m) => `已自动识别为 ${m.code} ${m.zh}，并切换口播`,
    translatedToast: (m, provider) => `已翻译为 ${m.code} ${m.zh} (${provider})`
  },
  en: {
    pageTitle: 'DubPulse Studio | Cross-Border Dubbing & Subtitle Studio',
    pickMarketTitle: 'Target Market / Language (24)',
    regionAll: 'All 24',
    regionCee: 'CEE 11',
    regionWest: 'West 8',
    regionAsia: 'Asia & More 5',
    pickVoiceTitle: 'Voice Cast · Click ▶ for 2s Sample',
    genderAll: 'All 10',
    genderF: 'Female',
    genderM: 'Male',
    engineTag: 'AGENT READY',
    clearBtn: 'Clear',
    placeholder: 'Type your voiceover script in the selected language, or pick a preset below (10–600 chars)...',
    presetEcom: 'E-Com Hook',
    presetBrand: 'Brand TVC',
    presetShorts: 'Shorts / YT',
    presetMultiline: 'Multi-Line',
    presetFreeform: 'Freeform',
    minCharWarn: 'Min 10 chars',
    speedLabel: 'Speed',
    advBtn: 'Tuning',
    advTitle: 'Acoustic & Subtitle Tuning',
    qualityLabel: 'Quality (Steps)',
    qualityHint: '8 steps is balanced; 12–16 adds fine detail',
    srtWidthLabel: 'SRT Max Chars / Line',
    srtHint: 'Vertical video sweet spot: 28–38 chars',
    silenceLabel: 'Pause Between Sentences',
    silenceHint: 'Fast ad pacing: 0.15–0.25s',
    generateBtn: 'Generate Voice',
    generatingBtn: 'Synthesizing...',
    standbyTitle: 'Studio Ready',
    standbyDesc: 'Write your script on the left and hit Generate. Listen to 44.1kHz lossless audio with live-synced SRT highlights and one-click export.',
    standbyAudition: (v) => `Audition ${v.id} ${v.name} (2s Sample)`,
    mLat: 'Latency',
    mDur: 'Length',
    tabSrt: 'Synced SRT',
    tabTxt: 'Full TXT',
    copySrt: 'Copy',
    dlWav: 'WAV',
    dlSrt: 'SRT',
    dlTxt: 'TXT',
    copiedToast: 'Subtitles copied',
    dlToast: (fmt) => `Exported ${fmt}`,
    auditionToast: (v, code) => `Auditioning ${v.id} ${v.name} (${code}) 2s sample`,
    translateBtn: (m) => `Translate → ${m.code}`,
    translating: 'Translating...',
    restoreSrcBtn: '↩ Original',
    autoSwitchedToast: (m) => `Auto-detected ${m.en} & switched dubbing`,
    translatedToast: (m, provider) => `Translated to ${m.en} (${provider})`
  }
};

const API_BASE =
  window.location.protocol === 'file:'
    ? 'http://127.0.0.1:4173'
    : window.location.pathname.startsWith('/gradio_api/vs')
      ? '/gradio_api/vs'
      : '';

const state = {
  uiLang: 'zh',
  regionFilter: 'ALL',
  genderFilter: 'ALL',
  marketCode: 'US',
  voiceId: 'F1',
  preset: 'ecom',
  speed: 1.05,
  quality: 8,
  srtMaxChars: 38,
  silence: 0.25,
  activeSubTab: 'srt',
  isGenerating: false,
  isTranslating: false,
  lastSourceText: '',
  take: null,
  audioEl: new Audio(),
  auditionAudio: new Audio(),
  auditionVoiceId: null,
  isPlaying: false,
  activeCueIdx: -1,
  rafId: null
};

const els = {
  marketPillBtn: document.getElementById('marketPillBtn'),
  pillMarketCode: document.getElementById('pillMarketCode'),
  pillMarketName: document.getElementById('pillMarketName'),
  marketPopover: document.getElementById('marketPopover'),
  regionTabs: document.getElementById('regionTabs'),
  marketGrid: document.getElementById('marketGrid'),

  voicePillBtn: document.getElementById('voicePillBtn'),
  pillVoiceId: document.getElementById('pillVoiceId'),
  pillVoiceName: document.getElementById('pillVoiceName'),
  quickAuditionBtn: document.getElementById('quickAuditionBtn'),
  voicePopover: document.getElementById('voicePopover'),
  genderTabs: document.getElementById('genderTabs'),
  voiceGrid: document.getElementById('voiceGrid'),

  stageLangCode: document.getElementById('stageLangCode'),
  stageVoiceDesc: document.getElementById('stageVoiceDesc'),
  clearTextBtn: document.getElementById('clearTextBtn'),
  scriptInput: document.getElementById('scriptInput'),
  translateBtn: document.getElementById('translateBtn'),
  translateBtnText: document.getElementById('translateBtnText'),
  restoreSrcBtn: document.getElementById('restoreSrcBtn'),
  presetGroup: document.getElementById('presetGroup'),
  charCount: document.getElementById('charCount'),
  charWarning: document.getElementById('charWarning'),
  estDurationStat: document.getElementById('estDurationStat'),

  speedRange: document.getElementById('speedRange'),
  speedValue: document.getElementById('speedValue'),
  advBtn: document.getElementById('advBtn'),
  advPopover: document.getElementById('advPopover'),
  qualityRange: document.getElementById('qualityRange'),
  qualityValue: document.getElementById('qualityValue'),
  srtWidthRange: document.getElementById('srtWidthRange'),
  srtWidthValue: document.getElementById('srtWidthValue'),
  silenceRange: document.getElementById('silenceRange'),
  silenceValue: document.getElementById('silenceValue'),

  generateBtn: document.getElementById('generateBtn'),
  generateBtnText: document.getElementById('generateBtnText'),

  monitorStandby: document.getElementById('monitorStandby'),
  standbyAuditionBtn: document.getElementById('standbyAuditionBtn'),
  standbyAuditionText: document.getElementById('standbyAuditionText'),
  monitorLoading: document.getElementById('monitorLoading'),
  loadingLabel: document.getElementById('loadingLabel'),
  monitorReady: document.getElementById('monitorReady'),

  resultTakeName: document.getElementById('resultTakeName'),
  resultTakeSub: document.getElementById('resultTakeSub'),
  metricLatency: document.getElementById('metricLatency'),
  metricDuration: document.getElementById('metricDuration'),
  metricRtf: document.getElementById('metricRtf'),

  playPauseBtn: document.getElementById('playPauseBtn'),
  playIcon: document.getElementById('playIcon'),
  pauseIcon: document.getElementById('pauseIcon'),
  progressContainer: document.getElementById('progressContainer'),
  waveformBars: document.getElementById('waveformBars'),
  currentTimeLabel: document.getElementById('currentTimeLabel'),
  totalTimeLabel: document.getElementById('totalTimeLabel'),

  srtPreviewView: document.getElementById('srtPreviewView'),
  txtPreviewView: document.getElementById('txtPreviewView'),
  copySubBtn: document.getElementById('copySubBtn'),
  downloadWavBtn: document.getElementById('downloadWavBtn'),
  downloadSrtBtn: document.getElementById('downloadSrtBtn'),
  downloadTxtBtn: document.getElementById('downloadTxtBtn'),
  studioToast: document.getElementById('studioToast')
};

function getMarket() {
  return MARKETS.find((m) => m.code === state.marketCode) || MARKETS[0];
}

function getVoice() {
  return VOICES.find((v) => v.id === state.voiceId) || VOICES[0];
}

function showToast(msg) {
  els.studioToast.textContent = msg;
  els.studioToast.classList.add('show');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => els.studioToast.classList.remove('show'), 2200);
}

function escapeHtml(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function formatClock(sec) {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${String(rem).padStart(2, '0')}`;
}

/* ==========================================================================
   Popovers Management
   ========================================================================== */
function closeAllPopovers(except = null) {
  const pairs = [
    [els.marketPopover, els.marketPillBtn],
    [els.voicePopover, els.voicePillBtn],
    [els.advPopover, els.advBtn]
  ];
  pairs.forEach(([pop, btn]) => {
    if (pop !== except) {
      pop.hidden = true;
      btn.setAttribute('aria-expanded', 'false');
    }
  });
}

function togglePopover(pop, btn) {
  const willOpen = pop.hidden;
  closeAllPopovers(willOpen ? pop : null);
  pop.hidden = !willOpen;
  btn.setAttribute('aria-expanded', String(willOpen));
}

/* ==========================================================================
   Render Markets, Voices & I18N
   ========================================================================== */
function applyI18n() {
  const dict = I18N[state.uiLang];
  document.documentElement.lang = state.uiLang === 'zh' ? 'zh-CN' : 'en';
  document.title = dict.pageTitle;
  document.querySelectorAll('[data-i18n]').forEach((node) => {
    const key = node.getAttribute('data-i18n');
    if (typeof dict[key] === 'string') node.textContent = dict[key];
  });
  els.scriptInput.placeholder = dict.placeholder;
  renderTopPills();
  renderMarketGrid();
  renderVoiceGrid();
  updateCounter();
}

function renderTopPills() {
  const m = getMarket();
  const v = getVoice();
  const dict = I18N[state.uiLang];

  els.pillMarketCode.textContent = m.code;
  els.pillMarketName.textContent = state.uiLang === 'zh' ? m.zh : m.en.replace(`${m.code} · `, '');

  els.pillVoiceId.textContent = v.id;
  els.pillVoiceName.textContent = state.uiLang === 'zh' ? `${v.name} · ${v.zhTag}` : `${v.name} · ${v.enTag}`;

  const langUpper = m.lang.toUpperCase();
  els.stageLangCode.textContent = m.code === langUpper ? m.code : `${m.code} · ${langUpper}`;
  els.stageVoiceDesc.textContent = state.uiLang === 'zh' ? v.zhDesc : v.enDesc;
  els.standbyAuditionText.textContent = dict.standbyAudition(v);
  if (!state.isTranslating && els.translateBtnText) {
    els.translateBtnText.textContent = dict.translateBtn(m);
  }
}

function renderMarketGrid() {
  const list = state.regionFilter === 'ALL' ? MARKETS : MARKETS.filter((m) => m.region === state.regionFilter);
  els.marketGrid.innerHTML = '';
  list.forEach((m) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `market-card${m.code === state.marketCode ? ' active' : ''}`;
    const label = state.uiLang === 'zh' ? m.zh : m.en.replace(`${m.code} · `, '');
    btn.innerHTML = `<span class="mc-code">${m.code}</span><span>${label}</span>`;
    btn.addEventListener('click', () => {
      selectMarket(m.code);
      closeAllPopovers();
    });
    els.marketGrid.appendChild(btn);
  });
}

function renderVoiceGrid() {
  const list = state.genderFilter === 'ALL' ? VOICES : VOICES.filter((v) => v.gender === state.genderFilter);
  els.voiceGrid.innerHTML = '';
  list.forEach((v) => {
    const card = document.createElement('div');
    card.className = `voice-card${v.id === state.voiceId ? ' active' : ''}`;
    const tag = state.uiLang === 'zh' ? v.zhTag : v.enTag;
    const isPlayingThis = state.auditionVoiceId === v.id;

    card.innerHTML = `
      <div class="vc-info">
        <div class="vc-top">
          <span class="vc-id">${v.id}</span>
          <span class="vc-name">${v.name}</span>
        </div>
        <span class="vc-tag">${tag}</span>
      </div>
      <button type="button" class="vc-audition${isPlayingThis ? ' playing' : ''}" data-audition="${v.id}" title="试听 2s 样音">
        <svg class="aud-play-icon" viewBox="0 0 24 24" width="12" height="12" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
        <span class="aud-eq" aria-hidden="true"><i></i><i></i><i></i></span>
      </button>
    `;

    card.addEventListener('click', (e) => {
      const audBtn = e.target.closest('.vc-audition');
      if (audBtn) {
        e.stopPropagation();
        auditionVoice(v.id);
        return;
      }
      selectVoice(v.id);
      closeAllPopovers();
    });

    els.voiceGrid.appendChild(card);
  });
}

const ALL_PRESET_TEXTS = new Set(
  MARKETS.flatMap((m) => Object.values(m.presets || {})).map((s) => s.trim())
);

function selectMarket(code, options = {}) {
  const { preserveText = false } = options;
  state.marketCode = code;
  const m = getMarket();
  state.speed = m.defaultSpeed;
  els.speedRange.value = m.defaultSpeed.toFixed(2);
  els.speedValue.textContent = `${m.defaultSpeed.toFixed(2)}x`;

  const cur = els.scriptInput.value.trim();
  const isBuiltInPreset = !cur || ALL_PRESET_TEXTS.has(cur);
  if (!preserveText && state.preset !== 'freeform' && isBuiltInPreset) {
    els.scriptInput.value = m.presets[state.preset] || m.presets.ecom;
  }
  renderTopPills();
  renderMarketGrid();
  updateCounter();
}

/* ==========================================================================
   24-Market Auto-Language Detector (Client-Side Instant Auto-Switch Rule)
   ========================================================================== */
const LATIN_STOPWORDS = {
  hu: new Set(['hogy', 'egy', 'nem', 'még', 'vagy', 'csak', 'minden', 'ez', 'az', 'lesz', 'van', 'ezt', 'már', 'meg', 'alatt', 'nézd', 'kattints', 'mindig', 'ne', 'te', 'is', 'reggel', 'tovább', 'percet', 'húsz', 'tizenöt', 'ma']),
  pl: new Set(['się', 'nie', 'jest', 'tylko', 'każdego', 'przez', 'już', 'dla', 'który', 'oraz', 'ten', 'ta', 'to', 'zobacz', 'sprawdź', 'nadal', 'dzisiaj']),
  cs: new Set(['který', 'jsem', 'jsou', 'vše', 'také', 'ještě', 'během', 'stále', 'tento', 'pro', 'vás', 'dnes', 'podívejte', 'každé']),
  sk: new Set(['ktorý', 'tiež', 'ešte', 'všetko', 'každý', 'môžete', 'stále', 'tento', 'pre', 'vás', 'dnes', 'pozrite', 'zľavu', 'chvíľu']),
  ro: new Set(['pentru', 'care', 'este', 'doar', 'acest', 'încă', 'fără', 'toate', 'prin', 'fiecare', 'acum', 'rapidă', 'vezi', 'comandă']),
  lt: new Set(['ir', 'kad', 'tai', 'tik', 'kiekvieną', 'visoje', 'per', 'dar', 'šis', 'jūsų', 'šiandien', 'greitas', 'pamatykite']),
  hr: new Set(['koji', 'svako', 'uvijek', 'samo', 'ovaj', 'diljem', 'ovo', 'još', 'danas', 'pogledaj', 'naruči', 'brza']),
  sl: new Set(['ki', 'vse', 'še', 'vedno', 'lahko', 'samo', 'vsakem', 'tukaj', 'vsako', 'danes', 'poglej', 'hitra', 'naroči']),
  tr: new Set(['ve', 'bir', 'için', 'bu', 'ile', 'daha', 'her', 'sadece', 'gün', 'hemen', 'hâlâ', 'özel', 'tıkla', 'yüzde']),
  vi: new Set(['bạn', 'của', 'cho', 'với', 'không', 'được', 'này', 'chỉ', 'trong', 'mỗi', 'hôm', 'nay', 'nhanh', 'ngay', 'vẫn']),
  es: new Set(['para', 'que', 'los', 'las', 'una', 'con', 'más', 'pero', 'todos', 'hoy', 'cada', 'este', 'solo', 'todavía', 'deja']),
  de: new Set(['und', 'der', 'die', 'das', 'nicht', 'mit', 'für', 'eine', 'jeden', 'noch', 'dieser', 'heute', 'nur', 'dein', 'deinen']),
  fr: new Set(['les', 'des', 'une', 'pour', 'avec', 'dans', 'tout', 'plus', 'chaque', 'cette', 'encore', 'sans', 'partout']),
  it: new Set(['per', 'che', 'con', 'una', 'gli', 'della', 'ogni', 'ancora', 'solo', 'tutta', 'questo', 'oggi', 'senza', 'subito']),
  pt: new Set(['para', 'com', 'uma', 'que', 'não', 'mais', 'você', 'hoje', 'todas', 'este', 'ainda', 'seu', 'agora', 'veja']),
  nl: new Set(['het', 'een', 'van', 'voor', 'met', 'niet', 'elke', 'deze', 'nog', 'naar', 'vandaag', 'binnen', 'jouw', 'kunt']),
  sv: new Set(['och', 'att', 'det', 'för', 'med', 'inte', 'varje', 'denna', 'hela', 'idag', 'redan', 'efter', 'fortfarande']),
  id: new Set(['yang', 'dan', 'untuk', 'dengan', 'ini', 'tidak', 'bisa', 'hari', 'hanya', 'anda', 'setiap', 'sekarang', 'masih', 'dalam']),
  en: new Set(['the', 'and', 'for', 'with', 'this', 'that', 'your', 'every', 'from', 'only', 'just', 'still', 'stop', 'today', 'below', 'you'])
};

const LANG_TO_CODE = Object.fromEntries(MARKETS.map((m) => [m.lang, m.code]));

function detectLanguageCode(text) {
  const s = (text || '').trim();
  if (s.length < 6) return null;

  if (/[\u3040-\u30ff]/.test(s)) return 'ja';
  if (/[\uac00-\ud7af]/.test(s)) return 'ko';
  if (/[\u0370-\u03ff]/.test(s)) return 'el';
  if (/[\u4e00-\u9fff]/.test(s)) return 'zh';

  if (/[\u0400-\u04ff]/.test(s)) {
    const low = s.toLowerCase();
    let ru = (low.match(/[ыэё]/g) || []).length * 4;
    let bg = (low.match(/[ъщ]/g) || []).length * 2.5;
    const words = low.match(/[\u0400-\u04ff]+/g) || [];
    const ruSet = new Set(['это', 'что', 'как', 'для', 'или', 'очень', 'просто', 'всё', 'ещё', 'сегодня', 'быстрая']);
    const bgSet = new Set(['че', 'съм', 'това', 'още', 'всеки', 'само', 'днес', 'бърза', 'всяка', 'ли', 'спрете', 'поръчайте']);
    words.forEach((w) => {
      if (ruSet.has(w)) ru += 3;
      if (bgSet.has(w)) bg += 3;
    });
    return bg >= ru ? 'bg' : 'ru';
  }

  const low = s.toLowerCase();
  const words = low.match(/[a-z\u00c0-\u024f\u1e00-\u1eff]+/g) || [];
  if (words.length < 2) return null;
  const wordSet = new Set(words);

  const scores = {};
  Object.keys(LATIN_STOPWORDS).forEach((k) => { scores[k] = 0; });

  if (/[ơưđạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/.test(low)) scores.vi += 12;
  if (/[őű]/.test(low)) scores.hu += 12;
  if (/[łąćęśźżń]/.test(low)) scores.pl += 9;
  if (/[ěřů]/.test(low)) scores.cs += 9.5;
  if (/[ľĺŕôä]/.test(low)) scores.sk += 9;
  if (/[șțşţăîâ]/.test(low)) scores.ro += 8.5;
  if (/[ėįųū]/.test(low)) scores.lt += 11;
  if (low.includes('đ')) scores.hr += 8;
  if (/[ğış]/.test(low)) scores.tr += 8.5;
  if (/[¿¡ñ]/.test(low)) scores.es += 10;
  if (low.includes('ß')) scores.de += 10;
  if (/[ãõ]/.test(low)) scores.pt += 9.5;
  if (low.includes('å')) scores.sv += 9.5;
  if (/(sz|gy|ny)/.test(low)) scores.hu += 2;
  if (low.includes('ij')) scores.nl += 2.5;
  if (/[éèêëàùçœ]/.test(low)) scores.fr += 2.5;
  if (/[äöü]/.test(low)) { scores.de += 1.8; scores.hu += 1.2; scores.tr += 1.0; scores.sv += 1.2; }
  if (/[čšž]/.test(low)) { scores.hr += 2.2; scores.sl += 2.2; scores.cs += 1.5; scores.sk += 1.5; scores.lt += 1.5; }

  for (const [lang, sw] of Object.entries(LATIN_STOPWORDS)) {
    for (const w of wordSet) {
      if (sw.has(w)) scores[lang] += 3;
    }
  }

  let bestLang = null;
  let bestScore = 0;
  for (const [lang, sc] of Object.entries(scores)) {
    if (sc > bestScore) {
      bestScore = sc;
      bestLang = lang;
    }
  }
  return bestScore >= 4.0 ? bestLang : null;
}

function autoDetectAndSwitchMarket(text) {
  const detectedLang = detectLanguageCode(text);
  if (!detectedLang || detectedLang === 'zh') return;
  const targetCode = LANG_TO_CODE[detectedLang];
  if (!targetCode || targetCode === state.marketCode) return;

  selectMarket(targetCode, { preserveText: true });
  showToast(I18N[state.uiLang].autoSwitchedToast(getMarket()));
}

async function handleTranslate() {
  const raw = els.scriptInput.value.trim();
  if (!raw || state.isTranslating) return;

  const market = getMarket();
  const dict = I18N[state.uiLang];

  state.isTranslating = true;
  els.translateBtn.disabled = true;
  els.translateBtnText.textContent = dict.translating;

  try {
    const resp = await fetch(`${API_BASE}/api/translate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: raw, targetLang: market.lang })
    });
    const data = await resp.json();
    if (!resp.ok) throw new Error(data.error || `HTTP ${resp.status}`);

    state.lastSourceText = raw;
    els.scriptInput.value = data.translated || raw;
    els.restoreSrcBtn.hidden = false;
    state.preset = 'freeform';
    els.presetGroup.querySelectorAll('.preset-chip').forEach((b) =>
      b.classList.toggle('active', b.dataset.preset === 'freeform')
    );
    updateCounter();
    showToast(dict.translatedToast(market, data.provider || 'Translate'));
  } catch (err) {
    showToast(`翻译失败：${err.message || err}`);
  } finally {
    state.isTranslating = false;
    els.translateBtn.disabled = false;
    els.translateBtnText.textContent = I18N[state.uiLang].translateBtn(getMarket());
  }
}

function selectVoice(id) {
  state.voiceId = id;
  renderTopPills();
  renderVoiceGrid();
}

/* ==========================================================================
   2-Second Voice Audition (Real Supertonic 3, Cached on Backend)
   ========================================================================== */
function stopAudition() {
  state.auditionAudio.pause();
  state.auditionAudio.currentTime = 0;
  state.auditionVoiceId = null;
  els.quickAuditionBtn.classList.remove('playing');
  renderVoiceGrid();
}

async function auditionVoice(voiceId) {
  if (state.auditionVoiceId === voiceId) {
    stopAudition();
    return;
  }

  // Pause main playback if playing
  if (state.isPlaying) state.audioEl.pause();

  const m = getMarket();
  const v = VOICES.find((x) => x.id === voiceId) || getVoice();
  state.auditionVoiceId = v.id;
  els.quickAuditionBtn.classList.toggle('playing', v.id === state.voiceId);
  renderVoiceGrid();
  showToast(I18N[state.uiLang].auditionToast(v, m.code));

  try {
    state.auditionAudio.src = `${API_BASE}/api/voice-preview?voice=${encodeURIComponent(v.id)}&lang=${encodeURIComponent(m.lang)}`;
    await state.auditionAudio.play();
  } catch (err) {
    stopAudition();
    showToast(`试听失败：${err.message || err}`);
  }
}

state.auditionAudio.addEventListener('ended', stopAudition);
state.auditionAudio.addEventListener('error', stopAudition);

/* ==========================================================================
   Counter & Language Guard
   ========================================================================== */
function updateCounter() {
  const text = els.scriptInput.value;
  const len = text.length;
  els.charCount.textContent = len;
  els.scriptInput.classList.toggle('compact', len > 130);

  const m = getMarket();
  const est = len ? Math.max(1.2, text.trim().length / ((m.cps || 14) * state.speed)) : 0;
  els.estDurationStat.textContent = `~${est.toFixed(1)}s`;

  const dict = I18N[state.uiLang];
  const hasCjk = /[\u4e00-\u9fff]/.test(text);
  const isPureChinese = hasCjk && !/[\u3040-\u30ff]/.test(text);

  if (els.translateBtn) {
    els.translateBtn.classList.toggle('suggest-translate', isPureChinese);
  }

  if (len > 0 && len < 10) {
    els.charWarning.textContent = dict.minCharWarn;
  } else if (isPureChinese) {
    els.charWarning.textContent =
      state.uiLang === 'zh'
        ? `检测到中文 · 可点左侧「翻译」直出 ${m.code}`
        : `Chinese detected · click Translate → ${m.code}`;
  } else {
    els.charWarning.textContent = '';
  }

  els.generateBtn.disabled = state.isGenerating || len < 10;
}

/* ==========================================================================
   Real Supertonic 3 Synthesis & Right Monitor Rendering
   ========================================================================== */
async function handleGenerate() {
  const text = els.scriptInput.value.trim();
  if (text.length < 10 || state.isGenerating) return;

  stopAudition();
  closeAllPopovers();

  const market = getMarket();
  const voice = getVoice();
  const dict = I18N[state.uiLang];

  state.isGenerating = true;
  document.body.classList.add('warping');
  els.generateBtn.disabled = true;
  els.generateBtnText.textContent = dict.generatingBtn;
  els.monitorLoading.hidden = false;
  els.loadingLabel.textContent = `SYNTHESIZING · ${market.code} (${voice.id} ${voice.name})...`;

  try {
    const resp = await fetch(`${API_BASE}/api/synthesize`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text,
        lang: market.lang,
        voiceId: voice.id,
        speed: state.speed,
        quality: state.quality,
        srtMaxChars: state.srtMaxChars,
        silence: state.silence
      })
    });

    const data = await resp.json();
    if (!resp.ok) throw new Error(data.error || `HTTP ${resp.status}`);

    // If backend auto-switched market (e.g., Hungarian script while US was selected), sync UI pill
    if (data.switchedMarketCode && data.switchedMarketCode !== state.marketCode) {
      selectMarket(data.switchedMarketCode, { preserveText: true });
      showToast(I18N[state.uiLang].autoSwitchedToast(getMarket()));
    }
    const finalMarket = getMarket();

    const wavResp = await fetch(`${API_BASE}${data.audioUrl}`);
    const wavBlob = await wavResp.blob();
    if (state.take && state.take.wavUrl) URL.revokeObjectURL(state.take.wavUrl);
    const wavUrl = URL.createObjectURL(wavBlob);

    state.take = {
      marketCode: finalMarket.code,
      lang: finalMarket.lang,
      voiceId: voice.id,
      voiceName: voice.name,
      speed: state.speed,
      sampleRate: data.sampleRate || 44100,
      durationSec: data.durationSec,
      latencySec: data.latencySec,
      rtf: data.rtf,
      cues: data.cues || [],
      srtText: data.srtText || '',
      txtText: data.txtText || '',
      wavBlob,
      wavUrl,
      peaks: data.peaks || []
    };

    renderMonitor(state.take);
  } catch (err) {
    showToast(`生成失败：${err.message || err}`);
  } finally {
    state.isGenerating = false;
    document.body.classList.remove('warping');
    els.monitorLoading.hidden = true;
    els.generateBtnText.textContent = I18N[state.uiLang].generateBtn;
    updateCounter();
  }
}

function renderMonitor(take) {
  els.monitorStandby.hidden = true;
  els.monitorReady.hidden = false;

  state.audioEl.pause();
  state.isPlaying = false;
  state.activeCueIdx = -1;
  state.audioEl.src = take.wavUrl;
  updatePlayUI(false);

  const srKhz = (take.sampleRate / 1000).toFixed(1).replace(/\.0$/, '');
  els.resultTakeName.textContent = `DubPulse · ${take.marketCode}`;
  els.resultTakeSub.textContent = `${take.voiceId} ${take.voiceName} · ${take.speed.toFixed(2)}x · ${srKhz}kHz`;
  els.metricLatency.textContent = `${take.latencySec.toFixed(2)}s`;
  els.metricDuration.textContent = `${take.durationSec.toFixed(1)}s`;
  els.metricRtf.textContent = `${take.rtf.toFixed(2)}x`;

  // Render waveform bars
  els.waveformBars.innerHTML = '';
  take.peaks.forEach((p) => {
    const bar = document.createElement('div');
    bar.className = 'wf-bar';
    bar.style.height = `${Math.round(p * 100)}%`;
    els.waveformBars.appendChild(bar);
  });

  // Render interactive synced SRT cues (click any cue to jump & play!)
  els.srtPreviewView.innerHTML = '';
  take.cues.forEach((c, idx) => {
    const row = document.createElement('div');
    row.className = 'srt-cue';
    row.dataset.cueIdx = String(idx);
    row.innerHTML = `
      <div class="srt-cue-meta">
        <span>#${String(c.index).padStart(2, '0')}</span>
        <span>${c.startSrt} → ${c.endSrt}</span>
      </div>
      <div class="srt-cue-text">${escapeHtml(c.text)}</div>
    `;
    row.addEventListener('click', () => {
      if (!state.take) return;
      state.audioEl.currentTime = Math.max(0, c.start);
      if (!state.isPlaying) {
        stopAudition();
        state.audioEl.play();
      }
      syncPlaybackUI();
    });
    els.srtPreviewView.appendChild(row);
  });

  els.txtPreviewView.textContent = take.txtText;
  updateProgressVisuals(0, take.durationSec);
}

/* ==========================================================================
   60fps Playback Progress & Live Synced SRT Highlight
   ========================================================================== */
function updatePlayUI(playing) {
  els.playIcon.hidden = playing;
  els.pauseIcon.hidden = !playing;
}

function updateProgressVisuals(current, duration) {
  const ratio = duration > 0 ? Math.min(1, Math.max(0, current / duration)) : 0;
  els.currentTimeLabel.textContent = formatClock(current);
  els.totalTimeLabel.textContent = formatClock(duration);

  const bars = els.waveformBars.children;
  const playedCount = Math.floor(ratio * bars.length);
  for (let i = 0; i < bars.length; i++) {
    bars[i].classList.toggle('played', i < playedCount);
  }
}

function syncActiveCue(currentTime) {
  if (!state.take || !state.take.cues.length) return;
  let found = -1;
  for (let i = 0; i < state.take.cues.length; i++) {
    const c = state.take.cues[i];
    if (currentTime >= c.start - 0.03 && currentTime <= c.end + 0.04) {
      found = i;
      break;
    }
  }
  if (found === state.activeCueIdx) return;

  const prev = els.srtPreviewView.querySelector('.srt-cue.active-cue');
  if (prev) prev.classList.remove('active-cue');

  state.activeCueIdx = found;
  if (found >= 0) {
    const next = els.srtPreviewView.children[found];
    if (next) {
      next.classList.add('active-cue');
      next.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }
}

function syncPlaybackUI() {
  if (!state.take) return;
  const dur = Number.isFinite(state.audioEl.duration) ? state.audioEl.duration : state.take.durationSec;
  const cur = state.audioEl.currentTime || 0;
  updateProgressVisuals(cur, dur);
  syncActiveCue(cur);
}

function startRafLoop() {
  cancelAnimationFrame(state.rafId);
  const tick = () => {
    syncPlaybackUI();
    if (state.isPlaying) {
      state.rafId = requestAnimationFrame(tick);
    }
  };
  state.rafId = requestAnimationFrame(tick);
}

function triggerDownload(blobOrText, filename, mime) {
  const blob = blobOrText instanceof Blob ? blobOrText : new Blob([blobOrText], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/* ==========================================================================
   Event Wiring
   ========================================================================== */
function init() {
  // Popovers
  els.marketPillBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    togglePopover(els.marketPopover, els.marketPillBtn);
  });

  els.voicePillBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    togglePopover(els.voicePopover, els.voicePillBtn);
  });

  els.advBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    togglePopover(els.advPopover, els.advBtn);
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.popover-anchor')) closeAllPopovers();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeAllPopovers();
  });

  // Quick Audition buttons
  els.quickAuditionBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    auditionVoice(state.voiceId);
  });
  els.standbyAuditionBtn.addEventListener('click', () => auditionVoice(state.voiceId));

  // Filter tabs inside popovers
  els.regionTabs.addEventListener('click', (e) => {
    const btn = e.target.closest('.pop-tab');
    if (!btn) return;
    els.regionTabs.querySelectorAll('.pop-tab').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    state.regionFilter = btn.dataset.region;
    renderMarketGrid();
  });

  els.genderTabs.addEventListener('click', (e) => {
    const btn = e.target.closest('.pop-tab');
    if (!btn) return;
    els.genderTabs.querySelectorAll('.pop-tab').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    state.genderFilter = btn.dataset.gender;
    renderVoiceGrid();
  });

  // UI Language Toggle
  document.querySelectorAll('.lang-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.lang-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      state.uiLang = btn.dataset.uiLang;
      applyI18n();
    });
  });

  // Presets
  els.presetGroup.addEventListener('click', (e) => {
    const btn = e.target.closest('.preset-chip');
    if (!btn) return;
    els.presetGroup.querySelectorAll('.preset-chip').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    state.preset = btn.dataset.preset;
    if (state.preset === 'freeform') {
      els.scriptInput.value = '';
      els.scriptInput.focus();
    } else {
      els.scriptInput.value = getMarket().presets[state.preset] || '';
    }
    updateCounter();
  });

  let detectTimer = null;
  els.scriptInput.addEventListener('input', () => {
    updateCounter();
    clearTimeout(detectTimer);
    detectTimer = setTimeout(() => {
      autoDetectAndSwitchMarket(els.scriptInput.value);
    }, 320);
  });

  els.scriptInput.addEventListener('paste', () => {
    setTimeout(() => {
      updateCounter();
      autoDetectAndSwitchMarket(els.scriptInput.value);
    }, 40);
  });

  els.translateBtn.addEventListener('click', handleTranslate);

  els.restoreSrcBtn.addEventListener('click', () => {
    if (!state.lastSourceText) return;
    els.scriptInput.value = state.lastSourceText;
    els.restoreSrcBtn.hidden = true;
    updateCounter();
    els.scriptInput.focus();
  });

  els.clearTextBtn.addEventListener('click', () => {
    els.scriptInput.value = '';
    els.restoreSrcBtn.hidden = true;
    state.preset = 'freeform';
    els.presetGroup.querySelectorAll('.preset-chip').forEach((b) => b.classList.toggle('active', b.dataset.preset === 'freeform'));
    updateCounter();
    els.scriptInput.focus();
  });

  // Sliders
  els.speedRange.addEventListener('input', (e) => {
    state.speed = parseFloat(e.target.value);
    els.speedValue.textContent = `${state.speed.toFixed(2)}x`;
    updateCounter();
  });

  els.qualityRange.addEventListener('input', (e) => {
    state.quality = parseInt(e.target.value, 10);
    els.qualityValue.textContent = `${state.quality} Steps`;
  });

  els.srtWidthRange.addEventListener('input', (e) => {
    state.srtMaxChars = parseInt(e.target.value, 10);
    els.srtWidthValue.textContent = `${state.srtMaxChars} chars`;
  });

  els.silenceRange.addEventListener('input', (e) => {
    state.silence = parseFloat(e.target.value);
    els.silenceValue.textContent = `${state.silence.toFixed(2)}s`;
  });

  // Generate
  els.generateBtn.addEventListener('click', handleGenerate);

  // Audio player
  els.playPauseBtn.addEventListener('click', () => {
    if (!state.take) return;
    if (state.isPlaying) {
      state.audioEl.pause();
    } else {
      stopAudition();
      state.audioEl.play();
    }
  });

  state.audioEl.addEventListener('play', () => {
    state.isPlaying = true;
    updatePlayUI(true);
    startRafLoop();
  });

  state.audioEl.addEventListener('pause', () => {
    state.isPlaying = false;
    updatePlayUI(false);
    cancelAnimationFrame(state.rafId);
  });

  state.audioEl.addEventListener('ended', () => {
    state.isPlaying = false;
    updatePlayUI(false);
    cancelAnimationFrame(state.rafId);
    if (state.take) {
      updateProgressVisuals(0, state.take.durationSec);
      syncActiveCue(-1);
    }
  });

  els.progressContainer.addEventListener('click', (e) => {
    if (!state.take) return;
    const rect = els.progressContainer.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    const dur = Number.isFinite(state.audioEl.duration) ? state.audioEl.duration : state.take.durationSec;
    state.audioEl.currentTime = ratio * dur;
    syncPlaybackUI();
  });

  // Subtitle tabs
  document.querySelectorAll('.sub-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.sub-tab').forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      state.activeSubTab = tab.dataset.subTab;
      els.srtPreviewView.hidden = state.activeSubTab !== 'srt';
      els.txtPreviewView.hidden = state.activeSubTab !== 'txt';
    });
  });

  // Export buttons (UTF-8 BOM for SRT/TXT)
  els.downloadWavBtn.addEventListener('click', () => {
    if (!state.take) return;
    const t = state.take;
    triggerDownload(t.wavBlob, `DubPulse_${t.marketCode}_${t.voiceId}_${t.speed.toFixed(2)}x.wav`, 'audio/wav');
    showToast(I18N[state.uiLang].dlToast('WAV'));
  });

  els.downloadSrtBtn.addEventListener('click', () => {
    if (!state.take) return;
    const t = state.take;
    triggerDownload(`\uFEFF${t.srtText}`, `DubPulse_${t.marketCode}_${t.voiceId}.srt`, 'application/x-subrip;charset=utf-8');
    showToast(I18N[state.uiLang].dlToast('SRT'));
  });

  els.downloadTxtBtn.addEventListener('click', () => {
    if (!state.take) return;
    const t = state.take;
    triggerDownload(`\uFEFF${t.txtText}`, `DubPulse_${t.marketCode}_${t.voiceId}.txt`, 'text/plain;charset=utf-8');
    showToast(I18N[state.uiLang].dlToast('TXT'));
  });

  els.copySubBtn.addEventListener('click', async () => {
    if (!state.take) return;
    const payload = state.activeSubTab === 'srt' ? state.take.srtText : state.take.txtText;
    try {
      await navigator.clipboard.writeText(payload);
    } catch {}
    showToast(I18N[state.uiLang].copiedToast);
  });

/* ==========================================================================
   Ultra-Light 3D Hyperspace Light-Speed Particle Engine (<4KB Float32Arrays)
   - Calm idle drift (~30fps, zero allocation, pauses when tab is hidden)
   - Click Generate -> smooth hyperspace jump with long radial light streaks!
   ========================================================================== */
function initWarpStarfield() {
  const canvas = document.getElementById('warpCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d', { alpha: true, desynchronized: true });
  if (!ctx) return;

  const COUNT = 115;
  const DEPTH = 1200;
  // Pre-allocated typed arrays -> zero per-frame garbage collection, <4KB RAM
  const xs = new Float32Array(COUNT);
  const ys = new Float32Array(COUNT);
  const zs = new Float32Array(COUNT);
  const sizes = new Float32Array(COUNT);
  const colorIdx = new Uint8Array(COUNT);

  const PALETTE = [
    '235,244,255', // crisp star white
    '135,206,255', // icy cyan
    '148,163,255', // deep indigo-blue
    '192,174,255', // ethereal violet
    '255,255,95'   // studio yellow highlight
  ];

  let width = 0;
  let height = 0;
  let mouseX = 0;
  let mouseY = 0;
  let smoothX = 0;
  let smoothY = 0;
  let speed = 0.75;
  let warpBlend = 0; // 0 = tranquil space, 1 = full light-speed hyperjump
  let lastTime = 0;
  let rafId = null;

  function resetStar(i, randomZ) {
    const spread = Math.max(width, height) * 1.15 || 1280;
    xs[i] = (Math.random() - 0.5) * spread * 1.65;
    ys[i] = (Math.random() - 0.5) * spread * 1.35;
    zs[i] = randomZ ? Math.random() * DEPTH + 45 : DEPTH;
    sizes[i] = 0.65 + Math.random() * 1.15;
    colorIdx[i] = Math.random() < 0.1 ? 4 : Math.floor(Math.random() * 4);
  }

  function resize() {
    // Cap DPR at 1.25 to keep GPU memory & fill rate ultra-low on 2K/4K monitors
    const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  resize();
  for (let i = 0; i < COUNT; i++) resetStar(i, true);

  window.addEventListener('resize', resize, { passive: true });
  window.addEventListener(
    'mousemove',
    (e) => {
      mouseX = (e.clientX / Math.max(1, width) - 0.5) * 48;
      mouseY = (e.clientY / Math.max(1, height) - 0.5) * 32;
    },
    { passive: true }
  );

  function frame(now) {
    rafId = requestAnimationFrame(frame);
    if (document.hidden) return;

    // Throttle to ~30fps in calm idle mode, unlock full 60fps during light-speed warp
    const warping = state.isGenerating || warpBlend > 0.03;
    if (!warping && now - lastTime < 32) return;
    const dt = Math.min(0.05, lastTime ? (now - lastTime) / 1000 : 0.016);
    lastTime = now;

    const targetWarp = state.isGenerating ? 1 : 0;
    const easeRate = state.isGenerating ? 0.1 : 0.045;
    warpBlend += (targetWarp - warpBlend) * easeRate;
    if (warpBlend < 0.002 && !state.isGenerating) warpBlend = 0;

    // Speed surges from 0.75 (calm) -> 34.0 (light-speed hyperjump)
    speed = 0.75 + warpBlend * warpBlend * 34.0;
    smoothX += (mouseX - smoothX) * 0.04;
    smoothY += (mouseY - smoothY) * 0.04;

    ctx.clearRect(0, 0, width, height);

    const cx = width * 0.5 - smoothX;
    const cy = height * 0.48 - smoothY;
    const focal = Math.min(width, height) * 0.62;
    const stepZ = speed * (dt * 60);
    // Elongate tail dramatically during light-speed warp for Star-Wars-like streaks!
    const tailOffsetZ = 8 + warpBlend * 250;

    for (let i = 0; i < COUNT; i++) {
      const z = zs[i] - stepZ;
      if (z <= 24) {
        resetStar(i, false);
        continue;
      }
      zs[i] = z;

      const x = xs[i];
      const y = ys[i];
      const sx = (x / z) * focal + cx;
      const sy = (y / z) * focal + cy;

      if (sx < -80 || sx > width + 80 || sy < -80 || sy > height + 80) {
        resetStar(i, false);
        continue;
      }

      const depthNorm = 1 - z / DEPTH;
      const baseAlpha = depthNorm * depthNorm * (0.48 + warpBlend * 0.52);
      const alpha = baseAlpha > 0.92 ? 0.92 : baseAlpha < 0.03 ? 0.03 : baseAlpha;
      const rgb = PALETTE[colorIdx[i]];

      if (warpBlend > 0.04) {
        // Long radial light-speed streak
        const tz = z + tailOffsetZ;
        const tx = (x / tz) * focal + cx;
        const ty = (y / tz) * focal + cy;

        const grad = ctx.createLinearGradient(tx, ty, sx, sy);
        grad.addColorStop(0, `rgba(${rgb}, 0)`);
        grad.addColorStop(0.65, `rgba(${rgb}, ${(alpha * 0.45).toFixed(3)})`);
        grad.addColorStop(1, `rgba(${rgb}, ${alpha.toFixed(3)})`);

        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.lineTo(sx, sy);
        ctx.strokeStyle = grad;
        ctx.lineWidth = Math.max(0.7, sizes[i] * depthNorm * (1.2 + warpBlend * 0.85));
        ctx.lineCap = 'round';
        ctx.stroke();
      } else {
        // Calm minimal starlight point in deep dark space
        const r = Math.max(0.5, sizes[i] * depthNorm * 1.45);
        ctx.beginPath();
        ctx.arc(sx, sy, r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
        ctx.fill();
      }
    }
  }

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) lastTime = performance.now();
  });

  rafId = requestAnimationFrame(frame);
}

// Boot
els.scriptInput.value = getMarket().presets.ecom;
applyI18n();
initWarpStarfield();
}

init();
