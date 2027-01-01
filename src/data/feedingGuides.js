// Guías de alimentación por especie, propósito y etapa.
// Valores de referencia generales: confírmalos con un veterinario o zootecnista de tu zona,
// porque cambian según el clima, el pasto disponible y la marca del alimento.

export const feedingGuides = [
  // ---------------------------------------------------------------- VACAS
  {
    id: 'vaca-lechera',
    especie: 'vaca',
    proposito: 'lechera',
    titulo: 'Vaca lechera',
    resumen:
      'Una vaca lechera necesita energía y proteína de sobra para producir leche. La base es un buen pasto, y el concentrado se ajusta según los litros que da.',
    consumoPctPeso: { min: 3, max: 3.5 },
    racionDiaria: [
      { alimento: 'Pasto de buena calidad (kikuyo, estrella, braquiaria)', cantidad: 'A libre consumo, idealmente en potreros rotados' },
      { alimento: 'Concentrado lechero (16–18% de proteína)', cantidad: 'Aprox. 1 kg por cada 3 litros de leche producidos' },
      { alimento: 'Sal mineralizada para ganado de leche', cantidad: '80 a 120 g al día' },
      { alimento: 'Ensilaje o heno', cantidad: '5 a 10 kg al día en época seca' },
    ],
    suplementos: [
      'Sal mineralizada con calcio y fósforo',
      'Bloques multinutricionales en época seca',
      'Levadura o probióticos para mejorar la digestión del forraje',
    ],
    paraMejorar: {
      titulo: 'Para aumentar los litros de leche',
      tips: [
        'Ordeña siempre a la misma hora y con buena higiene de la ubre.',
        'Da el concentrado durante o después del ordeño.',
        'Aumenta la proteína con leguminosas (trébol, botón de oro, matarratón).',
        'Cambia de alimento poco a poco, durante unos 7 días.',
        'Lleva un registro diario de litros para ver qué cambios funcionan.',
      ],
    },
    consejos: [
      'Agua limpia todo el día: una lechera puede tomar de 80 a 120 litros diarios.',
      'Sombra en el potrero: el calor baja la producción de leche.',
      'Revisa la condición corporal cada mes.',
    ],
  },
  {
    id: 'vaca-cria',
    especie: 'vaca',
    proposito: 'cria',
    titulo: 'Vaca de cría',
    resumen:
      'La vaca de cría necesita mantener buena condición corporal para quedar preñada y criar un ternero sano. No necesita tanto concentrado como la lechera.',
    consumoPctPeso: { min: 2, max: 2.5 },
    racionDiaria: [
      { alimento: 'Pasto de potrero', cantidad: 'A libre consumo' },
      { alimento: 'Sal mineralizada para cría', cantidad: '60 a 100 g al día' },
      { alimento: 'Heno, ensilaje o caña picada', cantidad: 'En época seca, según disponibilidad' },
      { alimento: 'Concentrado', cantidad: 'Solo si está flaca o en el último tercio de la gestación' },
    ],
    suplementos: ['Sal mineralizada con fósforo', 'Vitaminas A, D y E en época seca', 'Bloques multinutricionales'],
    paraMejorar: {
      titulo: 'Para una buena cría',
      tips: [
        'Mantén una condición corporal media: ni flaca ni obesa.',
        'En el último tercio de la gestación aumenta un poco la energía.',
        'El ternero debe tomar calostro en las primeras horas de vida.',
        'Sigue el plan de vacunas y desparasitación del veterinario.',
      ],
    },
    consejos: [
      'Agua limpia siempre disponible (40 a 60 litros al día).',
      'Separa las vacas próximas a parir en un potrero de maternidad.',
      'Observa los celos para programar montas o inseminación.',
    ],
  },
  {
    id: 'vaca-engorde',
    especie: 'vaca',
    proposito: 'engorde',
    titulo: 'Ganado de engorde',
    resumen: 'El objetivo es ganar peso de forma constante con buen forraje y suplementos energéticos.',
    consumoPctPeso: { min: 2, max: 2.5 },
    racionDiaria: [
      { alimento: 'Pasto de buena calidad', cantidad: 'A libre consumo' },
      { alimento: 'Suplemento energético (maíz, melaza)', cantidad: '0.5 a 1% del peso vivo' },
      { alimento: 'Sal mineralizada', cantidad: '50 a 80 g al día' },
    ],
    suplementos: ['Sal mineralizada', 'Melaza como fuente de energía', 'Urea solo con recomendación técnica'],
    paraMejorar: {
      titulo: 'Para ganar más peso',
      tips: [
        'Rota los potreros para tener siempre pasto tierno.',
        'Pesa los animales cada mes para medir la ganancia diaria.',
        'Controla parásitos internos y externos.',
      ],
    },
    consejos: ['Agua limpia todo el día.', 'Evita el estrés por manejo brusco o calor excesivo.'],
  },

  // ---------------------------------------------------------------- ÉQUIDOS
  {
    id: 'vaca-padrote',
    especie: 'vaca',
    proposito: 'padrote',
    titulo: 'Toro padrote (reproductor)',
    resumen:
      'El toro padrote debe mantenerse fuerte y en buena condición corporal, sin engordar de más. Antes y durante la temporada de monta necesita buen forraje y algo de concentrado para reponer la energía que gasta en el servicio.',
    consumoPctPeso: { min: 2.2, max: 2.5 },
    racionDiaria: [
      { alimento: 'Pasto de buena calidad o heno', cantidad: 'A libre consumo (base de la ración)' },
      { alimento: 'Concentrado (energía y proteína)', cantidad: '0.3 a 0.5% del peso vivo, 30 a 60 días antes y durante la monta' },
      { alimento: 'Sal mineralizada con fósforo, zinc y selenio', cantidad: '50 a 100 g al día' },
      { alimento: 'Materia seca total', cantidad: 'Aprox. 2.2 a 2.5% del peso vivo al día' },
    ],
    suplementos: ['Sal mineralizada con fósforo, zinc y selenio (fertilidad)', 'Vitamina E', 'Bloques multinutricionales en época seca'],
    paraMejorar: {
      titulo: 'Para un buen padrote',
      tips: [
        'Minerales con fósforo, zinc y selenio: ayudan a la calidad del semen y la fertilidad.',
        'Evita el sobrepeso: baja la libido y lastima las patas y pezuñas.',
        'En descanso entre temporadas de monta basta con buen pasto y sal mineralizada.',
        'Revisa condición corporal y pezuñas cada mes y ajusta la ración si está muy gordo o flaco.',
      ],
    },
    consejos: [
      'Agua limpia y fresca todo el día (40 a 80 litros, según tamaño y clima).',
      'Déjalo descansar entre temporadas de monta para que recupere condición.',
      'Control sanitario: pruebas de brucelosis y leptospirosis, vacunas y desparasitación según el veterinario.',
      'Revisión de pezuñas y aplomos antes de la temporada de monta.',
      'No lo pongas con demasiadas vacas: un toro adulto cubre unas 25 a 30 vacas por temporada.',
    ],
  },
  {
    id: 'caballo-trabajo',
    especie: 'caballo',
    proposito: 'trabajo',
    titulo: 'Caballo de trabajo',
    resumen:
      'El caballo de trabajo gasta mucha energía. La base es el forraje, y se agrega concentrado o avena según lo fuerte que sea la jornada.',
    consumoPctPeso: { min: 2, max: 2.5 },
    racionDiaria: [
      { alimento: 'Pasto o heno', cantidad: '1.5 a 2% del peso vivo, repartido en el día' },
      { alimento: 'Avena o concentrado para equinos', cantidad: '1 a 3 kg al día según el trabajo' },
      { alimento: 'Sal mineralizada para equinos', cantidad: 'A libre consumo (bloque)' },
    ],
    suplementos: ['Bloque de sal mineralizada', 'Electrolitos en días de mucho sudor', 'Aceite vegetal para dar energía sin tanto grano'],
    paraMejorar: {
      titulo: 'Para que rinda en el trabajo',
      tips: [
        'Nunca lo dejes muchas horas sin comer: puede darle cólico.',
        'Dale primero el forraje y después el concentrado.',
        'Dale de beber antes y después del trabajo, sin que esté muy acalorado.',
        'Descansa al caballo después de jornadas pesadas.',
      ],
    },
    consejos: ['Agua limpia siempre (30 a 50 litros al día).', 'Revisa cascos y herraduras cada 6 semanas.', 'Desparasita y vacuna según el plan veterinario.'],
  },
  {
    id: 'caballo-cria',
    especie: 'caballo',
    proposito: 'cria',
    titulo: 'Yegua de cría',
    resumen:
      'La yegua de cría necesita mantener buena condición para quedar preñada, gestar (unos 11 meses) y producir leche para el potrillo.',
    consumoPctPeso: { min: 2, max: 2.5 },
    racionDiaria: [
      { alimento: 'Pasto o heno de buena calidad', cantidad: '1.5 a 2% del peso vivo' },
      { alimento: 'Concentrado para yeguas', cantidad: 'En el último tercio de gestación y durante la lactancia' },
      { alimento: 'Sal mineralizada para equinos', cantidad: 'A libre consumo' },
    ],
    suplementos: ['Sal mineralizada con calcio y fósforo', 'Vitamina E y selenio si el pasto es pobre'],
    paraMejorar: {
      titulo: 'Para una buena cría',
      tips: [
        'Mantén la yegua en condición corporal media antes de la monta.',
        'En los últimos 3 meses de gestación sube poco a poco el concentrado.',
        'El potrillo debe tomar calostro en las primeras horas.',
        'Separa a la yegua próxima a parir en un lugar tranquilo y limpio.',
      ],
    },
    consejos: ['Agua limpia siempre.', 'Evita cambios bruscos de alimento.', 'Controla parásitos antes y después del parto.'],
  },
  {
    id: 'caballo-padrillo',
    especie: 'caballo',
    proposito: 'padrillo',
    titulo: 'Padrillo (reproductor)',
    resumen:
      'El padrillo necesita mantenerse en condición corporal media, con buen forraje y concentrado moderado en la temporada de monta, sin engordar.',
    consumoPctPeso: { min: 2, max: 2.5 },
    racionDiaria: [
      { alimento: 'Pasto o heno de buena calidad', cantidad: '1.5 a 2% del peso vivo' },
      { alimento: 'Concentrado para equinos', cantidad: 'Moderado, en temporada de monta si pierde condición' },
      { alimento: 'Sal mineralizada para equinos', cantidad: 'A libre consumo' },
    ],
    suplementos: ['Sal mineralizada con calcio y fósforo', 'Vitamina E y selenio si el pasto es pobre'],
    paraMejorar: {
      titulo: 'Para un buen padrillo',
      tips: [
        'Mantén condición corporal media: el sobrepeso baja la fertilidad.',
        'Dale ejercicio diario (paseo o potrero amplio).',
        'Antes de la temporada de monta revisa su estado general con el veterinario.',
      ],
    },
    consejos: ['Agua limpia siempre.', 'Revisa cascos cada 6 semanas.', 'Desparasita y vacuna según el plan veterinario.'],
  },
  {
    id: 'caballo-mula',
    especie: 'caballo',
    proposito: 'mula',
    titulo: 'Mula',
    resumen:
      'La mula es muy resistente y aprovecha bien forrajes de menor calidad. Come un poco menos que un caballo del mismo tamaño y es menos propensa a problemas digestivos.',
    consumoPctPeso: { min: 1.5, max: 2 },
    racionDiaria: [
      { alimento: 'Pasto, heno o rastrojo de buena calidad', cantidad: '1.5% del peso vivo' },
      { alimento: 'Avena, maíz molido o concentrado', cantidad: '0.5 a 2 kg al día si trabaja fuerte' },
      { alimento: 'Sal mineralizada', cantidad: 'A libre consumo' },
    ],
    suplementos: ['Bloque de sal mineralizada', 'Electrolitos en jornadas largas de carga'],
    paraMejorar: {
      titulo: 'Para mantenerla fuerte en el trabajo',
      tips: [
        'No la sobrealimentes: las mulas tienden a engordar fácil.',
        'Revisa que la carga esté bien balanceada para cuidar el lomo.',
        'Dale forraje varias veces al día.',
      ],
    },
    consejos: [
      'Agua limpia siempre disponible.',
      'Cuida los cascos: revísalos con frecuencia si anda por caminos pedregosos.',
      'Las mulas normalmente son estériles, por eso no se registra gestación.',
    ],
  },
  {
    id: 'caballo-burro',
    especie: 'caballo',
    proposito: 'burro',
    titulo: 'Burro',
    resumen:
      'El burro está adaptado a comer poco y aprovechar pastos duros y fibrosos. Con exceso de pasto tierno o concentrado puede engordar y enfermar (laminitis, hígado graso).',
    consumoPctPeso: { min: 1.3, max: 1.7 },
    racionDiaria: [
      { alimento: 'Paja, heno o pasto fibroso', cantidad: '1.3 a 1.5% del peso vivo' },
      { alimento: 'Pasto tierno', cantidad: 'Poco, por tiempo limitado' },
      { alimento: 'Sal mineralizada', cantidad: 'A libre consumo' },
    ],
    suplementos: ['Bloque de sal mineralizada', 'Concentrado solo si trabaja mucho o está muy flaco'],
    paraMejorar: {
      titulo: 'Para mantenerlo sano',
      tips: [
        'Evita darle mucho concentrado o frutas.',
        'Revisa que no esté pasado de peso: siente las costillas sin presionar fuerte.',
        'La burra gestante lleva unos 12 meses (365 días) de gestación: cuida su alimentación al final.',
      ],
    },
    consejos: ['Agua limpia siempre.', 'Recorta los cascos periódicamente.', 'Dale refugio seco: los burros no toleran bien la lluvia y el frío.'],
  },
  {
    id: 'caballo-recreacion',
    especie: 'caballo',
    proposito: 'recreacion',
    titulo: 'Caballo de recreación',
    resumen: 'Un caballo que se monta poco necesita sobre todo forraje y ejercicio; el concentrado casi no hace falta.',
    consumoPctPeso: { min: 1.5, max: 2 },
    racionDiaria: [
      { alimento: 'Pasto o heno', cantidad: '1.5% del peso vivo' },
      { alimento: 'Concentrado', cantidad: 'Poco o nada, solo si baja de peso' },
      { alimento: 'Sal mineralizada para equinos', cantidad: 'A libre consumo' },
    ],
    suplementos: ['Bloque de sal mineralizada'],
    paraMejorar: {
      titulo: 'Para mantenerlo en forma',
      tips: ['Evita el exceso de grano para prevenir cólicos y laminitis.', 'Sácalo a caminar o pastar todos los días.'],
    },
    consejos: ['Agua limpia siempre.', 'Revisa dientes y cascos con frecuencia.'],
  },
  {
    // Guía general por si aparece un propósito de caballo sin guía propia
    id: 'caballo-general',
    especie: 'caballo',
    proposito: null,
    titulo: 'Caballo',
    resumen: 'El caballo tiene un estómago pequeño: debe comer poco y varias veces al día. La base siempre es el forraje.',
    consumoPctPeso: { min: 1.5, max: 2.5 },
    racionDiaria: [
      { alimento: 'Pasto o heno', cantidad: '1.5 a 2% del peso vivo' },
      { alimento: 'Concentrado o avena', cantidad: 'Solo si trabaja fuerte' },
      { alimento: 'Sal mineralizada para equinos', cantidad: 'A libre consumo' },
    ],
    suplementos: ['Bloque de sal mineralizada'],
    paraMejorar: { titulo: 'Cuidados de alimentación', tips: ['No lo dejes muchas horas sin comer.', 'Cambia la dieta poco a poco.'] },
    consejos: ['Agua limpia siempre.', 'Revisa cascos y dientes.'],
  },

  // ---------------------------------------------------------------- CERDOS (por etapa)
  {
    id: 'cerdo-preiniciador',
    especie: 'cerdo',
    etapa: 'preiniciador',
    titulo: 'Lechón / Pre-iniciador (0 a 45 días)',
    resumen: 'El lechón pasa de la leche materna al alimento sólido. Necesita un pre-iniciador muy digestible y un ambiente cálido.',
    racionDiaria: [
      { alimento: 'Calostro y leche materna', cantidad: 'Primeras semanas; calostro en las primeras 6 horas de vida' },
      { alimento: 'Pre-iniciador (20–24% de proteína)', cantidad: 'Desde los 7–10 días, poco a poco; al destete unos 250–500 g al día' },
      { alimento: 'Hierro inyectable', cantidad: 'Según indicación del veterinario, en los primeros días' },
    ],
    suplementos: ['Hierro inyectable', 'Pre-iniciador con leche en polvo o suero'],
    paraMejorar: {
      titulo: 'Para que el lechón arranque bien',
      tips: [
        'Ofrece el pre-iniciador en poca cantidad y varias veces al día.',
        'Mantén la lechonera caliente (28–32 °C los primeros días).',
        'Desteta entre los 21 y 28 días, sin cambios bruscos.',
      ],
    },
    consejos: ['Agua limpia con chupos a su altura.', 'Camas secas y sin corrientes de aire.', 'Pesa la camada al nacer y al destete.'],
  },
  {
    id: 'cerdo-iniciador',
    especie: 'cerdo',
    etapa: 'iniciador',
    titulo: 'Iniciación (45 a 70 días)',
    resumen: 'Después del destete el cerdo crece rápido. El iniciador tiene proteína alta y es fácil de digerir.',
    consumoPctPeso: { min: 4.5, max: 5.5 },
    racionDiaria: [
      { alimento: 'Iniciador (18–20% de proteína)', cantidad: 'Aprox. 0.6 a 1.2 kg al día (unos 25–35 kg de alimento en la etapa)' },
    ],
    suplementos: ['Premezcla de vitaminas y minerales'],
    paraMejorar: {
      titulo: 'Para un buen inicio',
      tips: ['Reparte la comida en 3 o 4 veces al día.', 'Evita cambios bruscos de alimento: mézclalo durante 3 a 5 días.', 'Agrupa cerdos de tamaño parecido.'],
    },
    consejos: ['Agua limpia todo el día.', 'Revisa que no haya diarrea después del destete.', 'Temperatura ideal: 22 a 26 °C.'],
  },
  {
    id: 'cerdo-levante',
    especie: 'cerdo',
    etapa: 'levante',
    titulo: 'Levante / Crecimiento (70 a 120 días)',
    resumen: 'El cerdo forma músculo y estructura. El alimento de levante tiene proteína media y buena energía.',
    consumoPctPeso: { min: 4, max: 5 },
    racionDiaria: [{ alimento: 'Levante (16–18% de proteína)', cantidad: 'Aprox. 1.5 a 2.3 kg al día' }],
    suplementos: ['Premezcla de vitaminas y minerales'],
    paraMejorar: {
      titulo: 'Para un buen crecimiento',
      tips: ['Divide la ración en 2 comidas al día.', 'Pesa una muestra del lote cada 2 semanas.', 'Mantén los comederos limpios.'],
    },
    consejos: ['Agua limpia y abundante (2 a 3 litros por kg de alimento).', 'Espacio suficiente para evitar peleas.'],
  },
  {
    id: 'cerdo-engorde',
    especie: 'cerdo',
    etapa: 'engorde',
    titulo: 'Engorde / Finalización (más de 120 días)',
    resumen: 'En esta etapa el cerdo gana peso rápido. El alimento de engorde tiene menos proteína y más energía.',
    consumoPctPeso: { min: 3, max: 4 },
    racionDiaria: [
      { alimento: 'Engorde / finalización (14–16% de proteína)', cantidad: 'Aprox. 2.5 a 3.2 kg al día' },
      { alimento: 'Suero de leche, bore o yuca', cantidad: 'Como complemento, bien manejado' },
    ],
    suplementos: ['Premezcla de vitaminas y minerales'],
    paraMejorar: {
      titulo: 'Para llegar bien al peso de venta',
      tips: ['Evita el exceso de grasa con raciones controladas al final.', 'No des restos de comida con mucha sal.', 'Planea la salida al mercado según el peso objetivo.'],
    },
    consejos: ['Agua limpia todo el día.', 'Sombra y ventilación para evitar el estrés por calor.'],
  },
  {
    id: 'cerdo-reproductora',
    especie: 'cerdo',
    etapa: 'reproductora',
    titulo: 'Cerda gestante / lactante',
    resumen:
      'La cerda gestante (unos 114 días) necesita una ración controlada para no engordar; cuando está lactando come mucho más para producir leche.',
    racionDiaria: [
      { alimento: 'Gestación (13–14% de proteína)', cantidad: 'Aprox. 2 a 2.5 kg al día' },
      { alimento: 'Lactancia (16–18% de proteína)', cantidad: 'Aprox. 2 kg + 0.4–0.5 kg por lechón, desde el parto' },
    ],
    suplementos: ['Premezcla de vitaminas y minerales', 'Fibra (salvado) para evitar el estreñimiento'],
    paraMejorar: {
      titulo: 'Para una buena camada',
      tips: [
        'No la sobrealimentes en la gestación: una cerda muy gorda tiene partos difíciles.',
        'Unos días antes del parto pásala a la paridera limpia y desinfectada.',
        'En lactancia dale alimento varias veces al día y mucha agua.',
      ],
    },
    consejos: ['Agua limpia y abundante.', 'Prepara la paridera con calor para los lechones.', 'Vigila el parto y anota la fecha.'],
  },
  {
    id: 'cerdo-verraco',
    especie: 'cerdo',
    etapa: 'verraco',
    titulo: 'Verraco (reproductor)',
    resumen:
      'El verraco debe mantenerse fuerte pero no gordo: una ración controlada de alimento para reproductores y buen movimiento.',
    racionDiaria: [
      { alimento: 'Alimento para reproductores (14–16% de proteína)', cantidad: 'Aprox. 2 a 3 kg al día, según peso y actividad' },
      { alimento: 'Forraje verde o fibra', cantidad: 'Opcional, ayuda a la digestión' },
    ],
    suplementos: ['Premezcla de vitaminas y minerales con zinc y selenio'],
    paraMejorar: {
      titulo: 'Para un buen verraco',
      tips: [
        'Evita el sobrepeso: un verraco gordo monta mal y se lastima las patas.',
        'Dale espacio para moverse y piso firme y seco.',
        'Revisa pezuñas y condición corporal cada mes.',
      ],
    },
    consejos: ['Agua limpia y abundante.', 'Sombra y ventilación.', 'Controla parásitos y vacunas según el veterinario.'],
  },
  {
    // Guía general de cerdo si no hay etapa
    id: 'cerdo-general',
    especie: 'cerdo',
    proposito: null,
    titulo: 'Cerdo',
    resumen: 'La alimentación del cerdo cambia en cada etapa: pre-iniciador, iniciación, levante, engorde y reproducción.',
    consumoPctPeso: { min: 3, max: 4 },
    racionDiaria: [
      { alimento: 'Concentrado según la etapa', cantidad: '3 a 4% del peso vivo' },
      { alimento: 'Suero de leche, bore o residuos bien manejados', cantidad: 'Como complemento' },
    ],
    suplementos: ['Premezcla de vitaminas y minerales'],
    paraMejorar: { titulo: 'Para un buen crecimiento', tips: ['Divide la ración en 2 comidas.', 'Mantén los comederos limpios.'] },
    consejos: ['Agua limpia y abundante.', 'Sombra y espacio.'],
  },

  // ---------------------------------------------------------------- PERROS
  {
    id: 'perro-general',
    especie: 'perro',
    proposito: null,
    titulo: 'Perro',
    resumen:
      'El perro de finca gasta bastante energía. Lo más práctico es un concentrado (croquetas) adecuado a su edad, tamaño y actividad.',
    consumoPctPeso: { min: 2, max: 3 },
    racionDiaria: [
      { alimento: 'Concentrado para perros', cantidad: 'Según la tabla del empaque, la edad y la actividad' },
      { alimento: 'Premios o sobras saludables', cantidad: 'Máximo 10% de la dieta' },
    ],
    suplementos: ['Omega 3 para piel y pelo', 'Condroprotectores si es mayor o trabaja mucho'],
    paraMejorar: {
      titulo: 'Alimentos que nunca debes darle',
      tips: [
        'Chocolate, café o bebidas con cafeína.',
        'Cebolla, ajo, cebollín y puerro.',
        'Uvas, pasas y aguacate.',
        'Huesos cocidos (se astillan) y comida con mucha sal o condimentos.',
        'Xilitol (endulzante de chicles y dulces sin azúcar).',
      ],
    },
    consejos: ['Agua limpia siempre.', 'Vacunas y desparasitación al día.', 'Un lugar seco y con sombra para descansar.'],
  },

  // ---------------------------------------------------------------- PECES (guías por tipo y etapa más abajo)
  {
    id: 'pez-general',
    especie: 'pez',
    proposito: null,
    titulo: 'Peces',
    resumen: 'La alimentación de los peces cambia según la especie y la etapa: alevinos, levante, engorde y finalización.',
    racionDiaria: [{ alimento: 'Concentrado extruido para peces', cantidad: 'Según la etapa y el peso del lote' }],
    suplementos: [],
    paraMejorar: { titulo: 'Buenas prácticas', tips: ['Alimenta a las mismas horas.', 'No dejes sobrar alimento en el agua.'] },
    consejos: ['Controla el oxígeno del agua, sobre todo en la madrugada.'],
  },

  // ---------------------------------------------------------------- CABRAS / CHIVOS
  {
    id: 'cabra-lechera',
    especie: 'cabra',
    proposito: 'lechera',
    titulo: 'Cabra lechera',
    resumen:
      'Las cabras lecheras aprovechan muy bien el ramoneo y los forrajes arbustivos (matarratón, botón de oro, morera), complementados con concentrado según los litros de leche.',
    consumoPctPeso: { min: 3.5, max: 4.5 },
    racionDiaria: [
      { alimento: 'Forraje y ramoneo (botón de oro, matarratón, morera, pasto de corte)', cantidad: 'A libre consumo, bien picado o en comederos elevados' },
      { alimento: 'Concentrado para cabras lecheras (16–18% de proteína)', cantidad: '300 a 500 g por cada litro de leche producido' },
      { alimento: 'Sal mineralizada para caprinos (sin exceso de cobre)', cantidad: '15 a 25 g al día a libre acceso' },
      { alimento: 'Heno de buena calidad', cantidad: '0.5 a 1 kg al día para mantener buena fibra' },
    ],
    suplementos: [
      'Sal mineralizada formulada para caprinos',
      'Bloques multinutricionales en época seca',
      'Bicarbonato de sodio (pizca en el concentrado) si consume mucho grano',
    ],
    paraMejorar: {
      titulo: 'Para producir más leche caprina',
      tips: [
        'Sirve el forraje en comederos elevados: las cabras rechazan alimento pisoteado o sucio.',
        'Garantiza agua limpia y fresca siempre; toman bastante agua durante la lactancia.',
        'Ordeña en horarios fijos y en un lugar tranquilo.',
      ],
    },
    agua: '4 a 8 litros diarios (más en lactancia y clima cálido).',
    consejos: [
      'Desparasita de forma estratégica revisando mucosas (método FAMACHA).',
      'Recorta pezuñas cada 2 a 3 meses para evitar cojeras.',
    ],
  },
  {
    id: 'cabra-general',
    especie: 'cabra',
    proposito: null,
    titulo: 'Cabras y chivos (cría, carne y reproductores)',
    resumen:
      'Dieta basada en forrajes fibrosos, arbustos forrajeros y minerales para mantener buena condición corporal en cría, engorde, doble propósito o chivos reproductores.',
    consumoPctPeso: { min: 3, max: 4 },
    racionDiaria: [
      { alimento: 'Pasto de corte y arbustos forrajeros (matarratón, leucaena, botón de oro)', cantidad: 'A libre consumo' },
      { alimento: 'Concentrado caprino (14–16% de proteína)', cantidad: '200 a 500 g al día según etapa o temporada de monta' },
      { alimento: 'Sal mineralizada para caprinos', cantidad: '15 a 20 g al día' },
    ],
    suplementos: [
      'Sal mineralizada caprina todo el año',
      'Vitamina A, D y E antes de la época de monta o parto',
    ],
    paraMejorar: {
      titulo: 'Para mejor ganancia y fertilidad',
      tips: [
        'Rota los potreros o zonas de ramoneo para cortar el ciclo de parásitos.',
        'Mantén el corral seco, elevado o con cama limpia: la humedad las enferma rápido.',
      ],
    },
    agua: '3 a 6 litros diarios de agua limpia.',
    consejos: [
      'Evita darles sobras húmedas o mohosas.',
      'En chivos reproductores, evita sobrepeso para mantener buena fertilidad.',
    ],
  },

  // ---------------------------------------------------------------- OVEJAS / OVINOS
  {
    id: 'oveja-general',
    especie: 'oveja',
    proposito: null,
    titulo: 'Ovejas y carneros (cría, carne, lana y doble propósito)',
    resumen:
      'Los ovinos se alimentan principalmente de pastoreo rotacional de buena calidad, complementado con minerales específicos para ovinos (muy sensibles al exceso de cobre).',
    consumoPctPeso: { min: 3, max: 4 },
    racionDiaria: [
      { alimento: 'Pastoreo rotacional o pasto de corte tierno', cantidad: 'A libre consumo' },
      { alimento: 'Concentrado para ovinos (14–16% de proteína)', cantidad: '200 a 500 g al día en engorde, gestación avanzada o lactancia' },
      { alimento: 'Sal mineralizada específica para ovinos (baja en cobre)', cantidad: '15 a 20 g al día' },
    ],
    suplementos: [
      'Sal mineralizada para ovinos (nunca usar sales bovinas con alto cobre)',
      'Heno o ensilaje en época seca',
    ],
    paraMejorar: {
      titulo: 'Para corderos fuertes y buena ganancia',
      tips: [
        'Haz "flushing" (mejor alimentación) 3 semanas antes de la monta para mejorar la fertilidad.',
        'Refuerza la ración de la oveja en las últimas 6 semanas de gestación.',
        'Rota potreros cada pocos días para controlar parásitos gastrointestinales.',
      ],
    },
    agua: '3 a 6 litros diarios de agua limpia.',
    consejos: [
      'Revisa las pezuñas regularmente, sobre todo en épocas de lluvia.',
      'No pastorees con rocío excesivo en potreros muy húmedos si hay historial de parásitos.',
    ],
  },

  // ---------------------------------------------------------------- AVES DE CORRAL
  {
    id: 'ave-ponedora',
    especie: 'ave',
    proposito: 'ponedora',
    titulo: 'Gallinas ponedoras (postura / huevo)',
    resumen:
      'Las aves de postura necesitan alimento balanceado rico en proteína y calcio para producir huevos de cáscara firme de forma constante.',
    racionDiaria: [
      { alimento: 'Concentrado de postura (16–18% de proteína)', cantidad: '110 a 120 g por ave al día' },
      { alimento: 'Calcio adicional (conchilla o carbonato de calcio)', cantidad: 'A libre acceso en comedero aparte si las cáscaras salen delgadas' },
      { alimento: 'Forraje verde o pastoreo (opcional)', cantidad: 'Complemento en la tarde para mejorar color de yema' },
    ],
    suplementos: [
      'Conchilla de ostra o calcio granulado para cáscara firme',
      'Vitaminas y electrolitos en días de calor intenso o estrés',
    ],
    paraMejorar: {
      titulo: 'Para mantener buena postura',
      tips: [
        'Mantén agua fresca todo el día: sin agua, la postura cae de inmediato.',
        'Recoge los huevos varias veces al día y mantén los nidales limpios y secos.',
        'Ofrece entre 14 y 16 horas de luz al día (natural + apoyo si es galpón).',
      ],
    },
    agua: '200 a 300 ml por ave al día (más en clima cálido).',
    consejos: [
      'Evita cambiar de concentrado de golpe.',
      'Mantén la cama seca para prevenir coccidiosis y problemas respiratorios.',
    ],
  },
  {
    id: 'ave-general',
    especie: 'ave',
    proposito: null,
    titulo: 'Aves de corral (engorde, cría, doble propósito y gallos)',
    resumen:
      'Alimentación balanceada por etapa (iniciación, levante y engorde) con agua limpia permanente y buena ventilación en el galpón o corral.',
    racionDiaria: [
      { alimento: 'Concentrado según etapa (iniciación 20–22%, engorde 18–19% proteína)', cantidad: 'A libre consumo en engorde; 100 a 130 g/día en aves adultas' },
      { alimento: 'Maíz partido o forraje verde (aves criollas / campo)', cantidad: 'Complemento sin reemplazar el concentrado principal' },
    ],
    suplementos: [
      'Electrolitos y vitaminas en el agua durante los primeros días o olas de calor',
      'Grit (piedrecilla fina) si pastorean o comen grano entero',
    ],
    paraMejorar: {
      titulo: 'Para lotes sanos y buen peso',
      tips: [
        'Lava los bebederos todos los días.',
        'Asegura suficiente espacio en comederos para que todas las aves coman parejo.',
        'Cumple el plan vacunal básico (Newcastle, Gumboro, viruela según tu zona).',
      ],
    },
    agua: '200 a 350 ml por ave al día, siempre fresca y a la sombra.',
    consejos: [
      'Protege el corral de corrientes frías de noche y de depredadores.',
      'Separa de inmediato cualquier ave decaída o con síntomas respiratorios.',
    ],
  },

  // ---------------------------------------------------------------- OTRA ESPECIE
  {
    id: 'otra-general',
    especie: 'otra',
    proposito: null,
    titulo: 'Guía general de alimentación (otra especie)',
    resumen:
      'Orientación base para cualquier otra especie de la finca (búfalos, conejos, cuyes, llamas, etc.). Ajusta las cantidades y el tipo de alimento con un veterinario o zootecnista.',
    racionDiaria: [
      { alimento: 'Alimento base propio de la especie (forraje, heno o concentrado)', cantidad: 'Según peso corporal y etapa productiva' },
      { alimento: 'Minerales adecuados para la especie', cantidad: 'A libre acceso o según indicación técnica' },
    ],
    suplementos: [
      'Sal mineralizada acorde a la especie',
      'Vitaminas en momentos de estrés, traslado o recuperación',
    ],
    paraMejorar: {
      titulo: 'Buenas prácticas generales',
      tips: [
        'Realiza cualquier cambio de dieta de forma gradual durante 7 a 10 días.',
        'Pesa periódicamente al animal y anota observaciones en su ficha.',
        'Mantén los comederos y bebederos limpios y protegidos del sol y la lluvia.',
      ],
    },
    agua: 'Agua limpia, fresca y a libre consumo todo el día.',
    consejos: [
      'Lleva al día las vacunas y desparasitaciones recomendadas en tu región.',
      'Consulta a un médico veterinario para definir la ración exacta de esta especie.',
    ],
  },

]

// ---------------------------------------------------------------- MARCAS DE COMIDA PARA PERROS
// Recomendaciones orientativas con marcas comunes en Colombia. Revisa siempre la tabla del empaque.
export const DOG_FOOD_NEEDS = [
  {
    id: 'cachorro',
    label: 'Cachorro',
    descripcion: 'Hasta los 12 meses (razas grandes hasta los 18). Necesita más proteína, energía, calcio y DHA para crecer.',
    marcas: [
      { marca: 'Royal Canin', linea: 'Mini / Medium / Maxi Puppy', nota: 'Fórmulas por tamaño de raza; muy digestibles.' },
      { marca: 'Pro Plan (Purina)', linea: 'Puppy', nota: 'Con calostro; buena opción de gama alta.' },
      { marca: "Hill's Science Diet", linea: 'Puppy', nota: 'Balanceada, recomendada por muchos veterinarios.' },
      { marca: 'Dog Chow (Purina)', linea: 'Cachorros', nota: 'Opción económica y fácil de conseguir.' },
      { marca: 'Chunky', linea: 'Cachorros', nota: 'Económica, muy común en tiendas de barrio.' },
    ],
  },
  {
    id: 'activo',
    label: 'Adulto activo / pastoreo',
    descripcion: 'Perros que trabajan, pastorean o caminan mucho. Necesitan más energía, proteína y grasas.',
    marcas: [
      { marca: 'Pro Plan (Purina)', linea: 'Active / Adult', nota: 'Alta energía para perros con mucha actividad.' },
      { marca: 'Taste of the Wild', linea: 'High Prairie', nota: 'Sin granos, con proteína animal; buena para perros activos.' },
      { marca: 'Nutra Nuggets', linea: 'Professional / Lamb & Rice', nota: 'Buena relación calidad-precio para perros de trabajo.' },
      { marca: 'Royal Canin', linea: 'Maxi Adult / Medium Adult', nota: 'Según el tamaño; croqueta adaptada a la mandíbula.' },
      { marca: 'Italcan', linea: 'Adultos', nota: 'Marca nacional de precio medio.' },
    ],
  },
  {
    id: 'hogar',
    label: 'Adulto de hogar / mantenimiento',
    descripcion: 'Perros adultos con actividad normal. Busca un alimento completo y balanceado a un precio sostenible.',
    marcas: [
      { marca: 'Dog Chow (Purina)', linea: 'Adultos', nota: 'Económica y fácil de conseguir.' },
      { marca: 'Chunky', linea: 'Adultos', nota: 'Económica, común en tiendas de barrio.' },
      { marca: 'Italcan', linea: 'Adultos', nota: 'Marca nacional de precio medio.' },
      { marca: 'Pro Plan (Purina)', linea: 'Adult', nota: 'Gama alta con buena digestibilidad.' },
      { marca: 'Royal Canin', linea: 'Mini / Medium / Maxi Adult', nota: 'Fórmulas por tamaño de raza.' },
    ],
  },
  {
    id: 'sensible',
    label: 'Piel o digestión sensible',
    descripcion: 'Perros con picazón, alergias, gases o heces blandas frecuentes. Si el problema sigue, consulta al veterinario.',
    marcas: [
      { marca: "Hill's Science Diet", linea: 'Sensitive Stomach & Skin', nota: 'Para digestión y piel sensible.' },
      { marca: 'Royal Canin', linea: 'Digestive Care / Skin Care', nota: 'Fórmulas específicas según el problema.' },
      { marca: 'Pro Plan (Purina)', linea: 'Sensitive Skin & Stomach', nota: 'Con salmón y avena.' },
      { marca: 'Taste of the Wild', linea: 'Pacific Stream (salmón)', nota: 'Sin granos, proteína de salmón.' },
    ],
  },
  {
    id: 'senior',
    label: 'Senior (mayor)',
    descripcion: 'Perros mayores (desde unos 7 años, antes en razas grandes). Menos calorías, cuidan articulaciones y riñones.',
    marcas: [
      { marca: 'Royal Canin', linea: 'Mature / Ageing', nota: 'Por tamaño; apoya articulaciones.' },
      { marca: "Hill's Science Diet", linea: 'Adult 7+', nota: 'Para perros mayores.' },
      { marca: 'Pro Plan (Purina)', linea: 'Senior', nota: 'Con antioxidantes.' },
      { marca: 'Dog Chow (Purina)', linea: 'Senior', nota: 'Opción económica.' },
    ],
  },
]

// ---------------------------------------------------------------- PECES POR TIPO Y ETAPA
// proteina: porcentaje aproximado de proteína del concentrado
// pellet: tamaño o tipo de partícula
// frecuencia: veces al día que se alimenta
// racion: porcentaje del peso del lote que se da al día
function guiaPez(tipo, etapa, titulo, datos) {
  return { id: `pez-${tipo}-${etapa}`, especie: 'pez', proposito: tipo, etapa, titulo, suplementos: [], ...datos }
}

export const fishFeedingGuides = [
  // Tilapia / mojarra roja
  guiaPez('tilapia', 'alevinos', 'Tilapia / Mojarra roja · Alevinos', {
    resumen: 'Los alevinos crecen muy rápido y necesitan proteína alta en partículas muy pequeñas.',
    proteina: '45%',
    pellet: 'Polvo o migaja (menos de 1 mm)',
    frecuencia: '6 a 8 veces al día',
    racion: '10 a 15% del peso del lote al día',
    paraMejorar: { titulo: 'Manejo en esta etapa', tips: ['Siembra alevinos reversados (machos) para que crezcan parejos.', 'Usa estanques o jaulas con malla fina.'] },
    consejos: ['Agua tibia (26 a 30 °C).', 'Vigila depredadores como garzas y libélulas.', 'Revisa el oxígeno en la madrugada.'],
  }),
  guiaPez('tilapia', 'levante', 'Tilapia / Mojarra roja · Levante', {
    resumen: 'Los peces pasan de alevinos a juveniles; todavía necesitan proteína alta.',
    proteina: '32 a 38%',
    pellet: 'Extruido de 1.5 a 2 mm',
    frecuencia: '4 a 6 veces al día',
    racion: '5 a 8% del peso del lote al día',
    paraMejorar: { titulo: 'Manejo en esta etapa', tips: ['Clasifica por tamaño para evitar que los grandes se coman el alimento de los pequeños.', 'Ajusta la ración cada semana según el peso.'] },
    consejos: ['Mantén buena oxigenación.', 'Evita el exceso de alimento: ensucia el agua.'],
  }),
  guiaPez('tilapia', 'engorde', 'Tilapia / Mojarra roja · Engorde', {
    resumen: 'Etapa de mayor ganancia de peso. Baja un poco la proteína y aumenta la cantidad de alimento.',
    proteina: '28 a 32%',
    pellet: 'Extruido flotante de 3 a 4 mm',
    frecuencia: '3 a 4 veces al día',
    racion: '3 a 4% del peso del lote al día',
    paraMejorar: { titulo: 'Para ganar más peso', tips: ['El pellet flotante te deja ver si comen bien.', 'Haz muestreos de peso cada 15 días.'] },
    consejos: ['Controla el oxígeno, sobre todo al amanecer.', 'Cuida la calidad del agua (color verde claro).'],
  }),
  guiaPez('tilapia', 'finalizacion', 'Tilapia / Mojarra roja · Finalización', {
    resumen: 'Últimas semanas antes de la cosecha. Se busca llegar al peso de venta (unos 400–500 g).',
    proteina: '24 a 28%',
    pellet: 'Extruido flotante de 4 a 5 mm',
    frecuencia: '2 a 3 veces al día',
    racion: '2 a 3% del peso del lote al día',
    paraMejorar: { titulo: 'Antes de cosechar', tips: ['Suspende el alimento 24 horas antes de la cosecha.', 'Cosecha temprano en la mañana, cuando el agua está más fresca.'] },
    consejos: ['Planea la venta o el transporte con anticipación.', 'Revisa la fecha estimada de salida.'],
  }),

  // Cachama
  guiaPez('cachama', 'alevinos', 'Cachama · Alevinos', {
    resumen: 'La cachama es omnívora y resistente. Los alevinos necesitan proteína alta en partículas finas.',
    proteina: '40 a 45%',
    pellet: 'Polvo o migaja',
    frecuencia: '6 veces al día',
    racion: '10% del peso del lote al día',
    paraMejorar: { titulo: 'Manejo en esta etapa', tips: ['Siembra en estanques fertilizados: aprovecha el alimento natural.', 'Mantén el agua por encima de 24 °C.'] },
    consejos: ['Protege de aves depredadoras.', 'Revisa el oxígeno en la madrugada.'],
  }),
  guiaPez('cachama', 'levante', 'Cachama · Levante', {
    resumen: 'Juveniles de cachama; aceptan alimento concentrado y también frutas de la finca.',
    proteina: '32%',
    pellet: 'Extruido de 2 a 3 mm',
    frecuencia: '4 veces al día',
    racion: '5 a 6% del peso del lote al día',
    paraMejorar: { titulo: 'Manejo en esta etapa', tips: ['Puedes complementar con frutas picadas (guayaba, papaya) en poca cantidad.'] },
    consejos: ['Clasifica por tamaño.', 'Mantén el agua limpia.'],
  }),
  guiaPez('cachama', 'engorde', 'Cachama · Engorde', {
    resumen: 'La cachama gana peso rápido y tiene dientes fuertes: prefiere pellets que pueda triturar.',
    proteina: '24 a 28%',
    pellet: 'Extruido de 4 a 6 mm',
    frecuencia: '3 veces al día',
    racion: '3% del peso del lote al día',
    paraMejorar: { titulo: 'Para ganar más peso', tips: ['Complementa con frutas de cosecha de la finca.', 'Muestrea el peso cada 15 días.'] },
    consejos: ['Vigila el oxígeno en época de lluvia.', 'Evita sobrealimentar.'],
  }),
  guiaPez('cachama', 'finalizacion', 'Cachama · Finalización', {
    resumen: 'Últimas semanas hasta el peso de venta (unos 500 g a 1 kg).',
    proteina: '22 a 24%',
    pellet: 'Extruido de 6 a 8 mm',
    frecuencia: '2 a 3 veces al día',
    racion: '2% del peso del lote al día',
    paraMejorar: { titulo: 'Antes de cosechar', tips: ['Suspende el alimento 24 horas antes de la cosecha.', 'Cosecha en horas frescas.'] },
    consejos: ['Revisa la fecha estimada de salida.', 'Ten listos los recipientes de transporte con buena oxigenación.'],
  }),

  // Trucha
  guiaPez('trucha', 'alevinos', 'Trucha · Alevinos', {
    resumen: 'La trucha necesita agua fría, limpia y con mucho oxígeno. Los alevinos requieren proteína muy alta.',
    proteina: '50%',
    pellet: 'Harina o migaja fina',
    frecuencia: '8 a 10 veces al día',
    racion: '8 a 10% del peso del lote al día',
    paraMejorar: { titulo: 'Manejo en esta etapa', tips: ['Mantén el agua entre 10 y 17 °C.', 'Asegura flujo constante de agua limpia.'] },
    consejos: ['Oxígeno alto (más de 6 mg/L).', 'Evita manipularlos en horas de calor.'],
  }),
  guiaPez('trucha', 'levante', 'Trucha · Levante', {
    resumen: 'Juveniles de trucha: siguen necesitando proteína alta y agua muy oxigenada.',
    proteina: '45%',
    pellet: '1.5 a 2 mm',
    frecuencia: '4 a 6 veces al día',
    racion: '4 a 5% del peso del lote al día',
    paraMejorar: { titulo: 'Manejo en esta etapa', tips: ['Clasifica por tamaño para reducir el canibalismo.', 'Limpia rejillas y entradas de agua.'] },
    consejos: ['Controla la temperatura del agua.', 'Observa si hay peces débiles o con hongos.'],
  }),
  guiaPez('trucha', 'engorde', 'Trucha · Engorde', {
    resumen: 'Etapa de mayor crecimiento; la ración baja en proporción al peso.',
    proteina: '40 a 42%',
    pellet: '3 a 4 mm',
    frecuencia: '3 veces al día',
    racion: '2 a 3% del peso del lote al día',
    paraMejorar: { titulo: 'Para ganar más peso', tips: ['Ajusta la ración según la temperatura del agua.', 'Muestrea el peso cada 15 días.'] },
    consejos: ['Mantén flujo de agua constante.', 'Evita el exceso de alimento.'],
  }),
  guiaPez('trucha', 'finalizacion', 'Trucha · Finalización', {
    resumen: 'Últimas semanas hasta el peso de venta (unos 300–350 g).',
    proteina: '40%',
    pellet: '4 a 5 mm',
    frecuencia: '2 a 3 veces al día',
    racion: '1.5 a 2% del peso del lote al día',
    paraMejorar: { titulo: 'Antes de cosechar', tips: ['Suspende el alimento 24 a 48 horas antes de la cosecha.', 'Cosecha en horas frías.'] },
    consejos: ['Revisa la fecha estimada de salida.', 'Mantén cadena de frío para la venta.'],
  }),
]

/**
 * Busca la guía más adecuada.
 * - especie y proposito: lo que tiene el animal.
 * - etapa: etapa del cerdo o del pez (si aplica).
 */
export function findFeedingGuide(especie, proposito, etapa) {
  if (especie === 'pez' && etapa) {
    const guia = fishFeedingGuides.find((g) => g.proposito === proposito && g.etapa === etapa)
    if (guia) return guia
  }
  if (especie === 'cerdo' && etapa) {
    const guia = feedingGuides.find((g) => g.especie === 'cerdo' && g.etapa === etapa)
    if (guia) return guia
  }
  return (
    feedingGuides.find((g) => g.especie === especie && g.proposito === proposito) ??
    feedingGuides.find((g) => g.especie === especie && g.proposito === null && !g.etapa) ??
    null
  )
}
