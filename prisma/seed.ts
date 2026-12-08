import { normalizeTitle, openDatabase } from '../server/src/database.js';

const categories = [
  {
    slug: 'laptops', name: 'Ноутбуки', services: [
      { code: 'cooling', title: 'Чищення системи охолодження', description: 'Очищення радіатора й вентиляторів, заміна термопасти та перевірка температури.', priceUah: 850, durationMinutes: 90, available: true },
      { code: 'ssd', title: 'Заміна накопичувача SSD', description: 'Перевірка сумісності та встановлення накопичувача. Вартість деталі окремо.', priceUah: 650, durationMinutes: 60, available: true },
      { code: 'power-jack', title: 'Відновлення роз’єму живлення', description: 'Діагностика гнізда живлення і плати, узгодження ремонту після огляду.', priceUah: 1100, durationMinutes: 150, available: false },
    ],
  },
  {
    slug: 'phones', name: 'Смартфони', services: [
      { code: 'battery', title: 'Заміна акумулятора', description: 'Перевірка стану батареї, заміна та тест заряджання. Ціна деталі залежить від моделі.', priceUah: 750, durationMinutes: 75, available: true },
      { code: 'charge-port', title: 'Чищення порту заряджання', description: 'Видалення забруднень із роз’єму та перевірка підключення кабелю.', priceUah: 300, durationMinutes: 25, available: true },
      { code: 'liquid', title: 'Діагностика після потрапляння вологи', description: 'Огляд пристрою та визначення пошкоджених вузлів. Ремонт погоджується окремо.', priceUah: 500, durationMinutes: 60, available: true },
    ],
  },
  {
    slug: 'peripherals', name: 'Периферія', services: [
      { code: 'mouse-switch', title: 'Заміна перемикача миші', description: 'Заміна мікроперемикача та перевірка натискання кнопок.', priceUah: 450, durationMinutes: 45, available: true },
      { code: 'keyboard', title: 'Обслуговування механічної клавіатури', description: 'Чищення корпусу й клавіш, перевірка перемикачів і стабілізаторів.', priceUah: 700, durationMinutes: 90, available: true },
    ],
  },
];

const db = openDatabase();
try {
  await db.$transaction(async (transaction) => {
    for (const { slug, name, services } of categories) {
      const category = await transaction.category.upsert({
        where: { slug }, create: { slug, name }, update: {},
      });
      for (const service of services) {
        await transaction.repairService.upsert({
          where: { code: service.code },
          create: { ...service, categoryId: category.id, searchTitle: normalizeTitle(service.title) },
          update: {},
        });
      }
    }
  });
  console.log('Демонстраційні категорії та послуги готові.');
} finally {
  await db.$disconnect();
}
