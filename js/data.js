/* ============================================================
   Datos semilla: catálogo de alimentos (porción estándar)
   kcal / proteínas / carbohidratos / grasas por porción
   ============================================================ */
window.SEED_FOODS = [
  // Huevos y lácteos
  { id: 'huevo-cocido', name: 'Huevo cocido', portion: '1 unidad (50 g)', cat: 'Huevos y lácteos', kcal: 78, p: 6.3, c: 0.6, f: 5.0 },
  { id: 'clara-huevo', name: 'Clara de huevo', portion: '1 unidad (33 g)', cat: 'Huevos y lácteos', kcal: 17, p: 3.6, c: 0.2, f: 0.1 },
  { id: 'tortilla-2h', name: 'Tortilla de huevo (2 uds.)', portion: '1 tortilla', cat: 'Huevos y lácteos', kcal: 180, p: 12, c: 1.0, f: 14 },
  { id: 'leche-entera', name: 'Leche entera', portion: '1 vaso (250 ml)', cat: 'Huevos y lácteos', kcal: 155, p: 8, c: 12, f: 8 },
  { id: 'leche-semi', name: 'Leche semidesnatada', portion: '1 vaso (250 ml)', cat: 'Huevos y lácteos', kcal: 125, p: 8.5, c: 12, f: 4.3 },
  { id: 'leche-desn', name: 'Leche desnatada', portion: '1 vaso (250 ml)', cat: 'Huevos y lácteos', kcal: 85, p: 8, c: 12, f: 0.3 },
  { id: 'yogur-natural', name: 'Yogur natural', portion: '1 unidad (125 g)', cat: 'Huevos y lácteos', kcal: 74, p: 5, c: 6, f: 3.3 },
  { id: 'yogur-griego', name: 'Yogur griego 0 %', portion: '1 unidad (125 g)', cat: 'Huevos y lácteos', kcal: 66, p: 10, c: 4, f: 0.2 },
  { id: 'queso-fresco', name: 'Queso fresco batido 0 %', portion: '30 g', cat: 'Huevos y lácteos', kcal: 30, p: 4.5, c: 1.5, f: 0.1 },
  { id: 'queso-curado', name: 'Queso curado (cheddar)', portion: '30 g', cat: 'Huevos y lácteos', kcal: 120, p: 7, c: 0.4, f: 10 },
  { id: 'queso-mozz', name: 'Queso mozzarella', portion: '30 g', cat: 'Huevos y lácteos', kcal: 85, p: 6, c: 0.6, f: 6.3 },
  { id: 'mantequilla', name: 'Mantequilla', portion: '10 g', cat: 'Huevos y lácteos', kcal: 74, p: 0.1, c: 0, f: 8.3 },

  // Cereales y tubérculos
  { id: 'pan-integral', name: 'Pan integral', portion: '1 rebanada (30 g)', cat: 'Cereales y tubérculos', kcal: 75, p: 3.5, c: 13, f: 1.0 },
  { id: 'pan-blanco', name: 'Pan blanco', portion: '1 rebanada (30 g)', cat: 'Cereales y tubérculos', kcal: 80, p: 2.6, c: 15, f: 1.0 },
  { id: 'avena', name: 'Avena en copos', portion: '40 g en seco', cat: 'Cereales y tubérculos', kcal: 150, p: 5, c: 27, f: 3 },
  { id: 'cereal-int', name: 'Cereal integral', portion: '40 g', cat: 'Cereales y tubérculos', kcal: 150, p: 4, c: 32, f: 1.5 },
  { id: 'arroz-blanco', name: 'Arroz blanco cocido', portion: '1 taza (158 g)', cat: 'Cereales y tubérculos', kcal: 205, p: 4.3, c: 45, f: 0.4 },
  { id: 'arroz-integral', name: 'Arroz integral cocido', portion: '1 taza (195 g)', cat: 'Cereales y tubérculos', kcal: 216, p: 5, c: 45, f: 1.8 },
  { id: 'pasta-cocida', name: 'Pasta cocida', portion: '1 taza (140 g)', cat: 'Cereales y tubérculos', kcal: 220, p: 8, c: 43, f: 1.3 },
  { id: 'quinoa', name: 'Quinoa cocida', portion: '1 taza (185 g)', cat: 'Cereales y tubérculos', kcal: 222, p: 8, c: 39, f: 3.6 },
  { id: 'patata', name: 'Patata cocida', portion: '1 unidad mediana (150 g)', cat: 'Cereales y tubérculos', kcal: 130, p: 3, c: 30, f: 0.2 },
  { id: 'patata-asada', name: 'Patata asada', portion: '1 unidad (150 g)', cat: 'Cereales y tubérculos', kcal: 145, p: 3.2, c: 32, f: 0.2 },
  { id: 'boniato', name: 'Boniato cocido', portion: '1 unidad (150 g)', cat: 'Cereales y tubérculos', kcal: 135, p: 2.3, c: 31, f: 0.2 },

  // Legumbres
  { id: 'lentejas', name: 'Lentejas cocidas', portion: '1 taza (200 g)', cat: 'Legumbres', kcal: 230, p: 18, c: 40, f: 0.8 },
  { id: 'garbanzos', name: 'Garbanzos cocidos', portion: '1 taza (165 g)', cat: 'Legumbres', kcal: 269, p: 14.5, c: 45, f: 4.2 },
  { id: 'alubias', name: 'Alubias cocidas', portion: '1 taza (170 g)', cat: 'Legumbres', kcal: 225, p: 15, c: 40, f: 0.9 },

  // Carnes y aves
  { id: 'pechuga-pollo', name: 'Pechuga de pollo a la plancha', portion: '150 g', cat: 'Carnes y aves', kcal: 231, p: 43, c: 0, f: 5 },
  { id: 'muslo-pollo', name: 'Muslo de pollo sin piel', portion: '150 g', cat: 'Carnes y aves', kcal: 250, p: 30, c: 0, f: 13 },
  { id: 'ternera', name: 'Ternera magra a la plancha', portion: '150 g', cat: 'Carnes y aves', kcal: 250, p: 38, c: 0, f: 10 },
  { id: 'lomo-cerdo', name: 'Lomo de cerdo', portion: '150 g', cat: 'Carnes y aves', kcal: 240, p: 35, c: 0, f: 10 },
  { id: 'pavo', name: 'Pechuga de pavo', portion: '150 g', cat: 'Carnes y aves', kcal: 190, p: 38, c: 1, f: 2 },

  // Pescados y mariscos
  { id: 'salmon', name: 'Salmón', portion: '150 g', cat: 'Pescados y mariscos', kcal: 310, p: 30, c: 0, f: 20 },
  { id: 'atun', name: 'Atún al natural', portion: '1 lata (80 g)', cat: 'Pescados y mariscos', kcal: 90, p: 19, c: 0, f: 1 },
  { id: 'merluza', name: 'Merluza', portion: '150 g', cat: 'Pescados y mariscos', kcal: 120, p: 26, c: 0, f: 1.5 },
  { id: 'gambas', name: 'Gambas', portion: '150 g', cat: 'Pescados y mariscos', kcal: 130, p: 27, c: 1, f: 1.5 },
  { id: 'sardinas', name: 'Sardinas en aceite', portion: '1 lata (90 g)', cat: 'Pescados y mariscos', kcal: 190, p: 22, c: 0, f: 11 },

  // Vegetales y legumbres proteicas
  { id: 'tofu', name: 'Tofu firme', portion: '100 g', cat: 'Vegetales y proteínas vegetales', kcal: 145, p: 15, c: 3, f: 9 },
  { id: 'tempeh', name: 'Tempeh', portion: '100 g', cat: 'Vegetales y proteínas vegetales', kcal: 193, p: 20, c: 8, f: 11 },

  // Verduras y frutas
  { id: 'lechuga', name: 'Lechuga', portion: '100 g', cat: 'Verduras y frutas', kcal: 15, p: 1.4, c: 2.9, f: 0.2 },
  { id: 'tomate', name: 'Tomate', portion: '150 g', cat: 'Verduras y frutas', kcal: 27, p: 1.3, c: 5.8, f: 0.3 },
  { id: 'pepino', name: 'Pepino', portion: '150 g', cat: 'Verduras y frutas', kcal: 20, p: 0.8, c: 4.5, f: 0.1 },
  { id: 'zanahoria', name: 'Zanahoria', portion: '100 g', cat: 'Verduras y frutas', kcal: 41, p: 0.9, c: 9.6, f: 0.2 },
  { id: 'brocoli', name: 'Brócoli', portion: '150 g', cat: 'Verduras y frutas', kcal: 51, p: 4.2, c: 10, f: 0.6 },
  { id: 'espinacas', name: 'Espinacas', portion: '100 g', cat: 'Verduras y frutas', kcal: 23, p: 2.9, c: 3.6, f: 0.4 },
  { id: 'pimiento', name: 'Pimiento rojo', portion: '150 g', cat: 'Verduras y frutas', kcal: 45, p: 1.5, c: 9, f: 0.5 },
  { id: 'champinones', name: 'Champiñones', portion: '150 g', cat: 'Verduras y frutas', kcal: 33, p: 4.5, c: 5, f: 0.4 },
  { id: 'platano', name: 'Plátano', portion: '1 unidad mediana (120 g)', cat: 'Verduras y frutas', kcal: 107, p: 1.3, c: 27, f: 0.4 },
  { id: 'manzana', name: 'Manzana', portion: '1 unidad mediana (180 g)', cat: 'Verduras y frutas', kcal: 94, p: 0.5, c: 25, f: 0.3 },
  { id: 'naranja', name: 'Naranja', portion: '1 unidad (130 g)', cat: 'Verduras y frutas', kcal: 62, p: 1.2, c: 15, f: 0.2 },
  { id: 'fresas', name: 'Fresas', portion: '1 taza (150 g)', cat: 'Verduras y frutas', kcal: 48, p: 1, c: 12, f: 0.4 },
  { id: 'uvas', name: 'Uvas', portion: '1 taza (150 g)', cat: 'Verduras y frutas', kcal: 104, p: 1.1, c: 27, f: 0.2 },
  { id: 'kiwi', name: 'Kiwi', portion: '1 unidad (100 g)', cat: 'Verduras y frutas', kcal: 61, p: 1.1, c: 15, f: 0.5 },
  { id: 'aguacate', name: 'Aguacate', portion: '1/2 unidad (100 g)', cat: 'Verduras y frutas', kcal: 160, p: 2, c: 9, f: 15 },

  // Frutos secos y grasas
  { id: 'mante-cahuete', name: 'Mantequilla de cacahuete', portion: '15 g (1 cdta.)', cat: 'Frutos secos y grasas', kcal: 95, p: 4, c: 3, f: 8 },
  { id: 'almendras', name: 'Almendras', portion: '30 g', cat: 'Frutos secos y grasas', kcal: 175, p: 6, c: 6, f: 15 },
  { id: 'nueces', name: 'Nueces', portion: '30 g', cat: 'Frutos secos y grasas', kcal: 196, p: 4.6, c: 4, f: 19 },
  { id: 'cacahuetes', name: 'Cacahuetes', portion: '30 g', cat: 'Frutos secos y grasas', kcal: 170, p: 7, c: 6, f: 14 },
  { id: 'aceite-oliva', name: 'Aceite de oliva virgen', portion: '1 cucharada (10 g)', cat: 'Frutos secos y grasas', kcal: 90, p: 0, c: 0, f: 10 },

  // Ultraprocesados y snacks
  { id: 'chocolate-70', name: 'Chocolate negro 70 %', portion: '20 g', cat: 'Ultraprocesados y snacks', kcal: 120, p: 1.5, c: 9, f: 9 },
  { id: 'galletas', name: 'Galletas digestivas', portion: '30 g', cat: 'Ultraprocesados y snacks', kcal: 145, p: 2, c: 21, f: 5.5 },
  { id: 'patatas-fritas', name: 'Patatas fritas', portion: '30 g', cat: 'Ultraprocesados y snacks', kcal: 160, p: 2, c: 15, f: 10 },
  { id: 'pizza', name: 'Pizza margarita', portion: '1 porción (125 g)', cat: 'Ultraprocesados y snacks', kcal: 300, p: 12, c: 40, f: 10 },
  { id: 'hamburguesa', name: 'Hamburguesa de ternera', portion: '1 unidad (150 g)', cat: 'Ultraprocesados y snacks', kcal: 350, p: 25, c: 25, f: 17 },
  { id: 'helado', name: 'Helado de vainilla', portion: '100 g', cat: 'Ultraprocesados y snacks', kcal: 210, p: 3.5, c: 24, f: 11 },

  // Bebidas
  { id: 'cafe-solo', name: 'Café solo', portion: '1 taza', cat: 'Bebidas', kcal: 2, p: 0.1, c: 0, f: 0 },
  { id: 'cafe-leche', name: 'Café con leche', portion: '1 taza (150 ml)', cat: 'Bebidas', kcal: 45, p: 2.5, c: 4, f: 2.3 },
  { id: 'zumo-naranja', name: 'Zumo de naranja', portion: '1 vaso (250 ml)', cat: 'Bebidas', kcal: 110, p: 1.5, c: 26, f: 0.5 },
  { id: 'refresco', name: 'Refresco de cola', portion: '1 lata (330 ml)', cat: 'Bebidas', kcal: 139, p: 0, c: 35, f: 0 },
  { id: 'cerveza', name: 'Cerveza', portion: '1 botella (330 ml)', cat: 'Bebidas', kcal: 140, p: 0.6, c: 11, f: 0 },
  { id: 'vino', name: 'Vino tinto', portion: '1 copa (150 ml)', cat: 'Bebidas', kcal: 125, p: 0.1, c: 4, f: 0 },
  { id: 'agua', name: 'Agua', portion: '1 vaso (250 ml)', cat: 'Bebidas', kcal: 0, p: 0, c: 0, f: 0 }
];

window.FOOD_CATEGORIES = [
  'Huevos y lácteos',
  'Cereales y tubérculos',
  'Legumbres',
  'Carnes y aves',
  'Pescados y mariscos',
  'Vegetales y proteínas vegetales',
  'Verduras y frutas',
  'Frutos secos y grasas',
  'Ultraprocesados y snacks',
  'Bebidas'
];

/** Momentos del día del planificador */
window.MEAL_SLOTS = [
  { id: 'desayuno', label: 'Desayuno' },
  { id: 'almuerzo', label: 'Almuerzo' },
  { id: 'merienda', label: 'Merienda' },
  { id: 'cena', label: 'Cena' },
  { id: 'extras', label: 'Extras' }
];
