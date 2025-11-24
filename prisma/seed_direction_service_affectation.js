const { PrismaClient } = require('../src/generated/prisma/client');
const { faker } = require('@faker-js/faker');

const prisma = new PrismaClient();

async function main() {
  /** ============================
   *  SEED DIRECTIONS + SERVICES
   * ============================ */
  const directionCount = 5; 
  const directions = [];

  for (let i = 0; i < directionCount; i++) {
    const direction = await prisma.direction.create({
      data: {
        nom: faker.company.name(),
        description: faker.company.catchPhrase(),
      },
    });
    directions.push(direction);

    // Crée 2 à 4 services par direction
    const serviceCount = faker.number.int({ min: 2, max: 4 });
    for (let j = 0; j < serviceCount; j++) {
      await prisma.service.create({
        data: {
          nom: faker.word.noun(),       // <-- corrigé ici
          description: faker.company.catchPhrase(),
          direction_id: direction.id,
        },
      });
    }
  }

  console.log(`✅ Directions et services créés.`);

  /** ============================
   *  SEED AFFECTATIONS
   * ============================ */
  const personnels = await prisma.personnel.findMany();
  const services = await prisma.service.findMany();
  const postes = await prisma.poste.findMany();

  for (const personnel of personnels) {
    const affectationCount = faker.number.int({ min: 1, max: 3 });
    for (let i = 0; i < affectationCount; i++) {
      const randomDirection = faker.helpers.arrayElement(directions);
      const directionServices = services.filter(s => s.direction_id === randomDirection.id);
      const randomService = directionServices.length ? faker.helpers.arrayElement(directionServices) : null;
      const randomPoste = faker.helpers.arrayElement(postes);

      await prisma.affectation.create({
        data: {
          personnel_id: personnel.id,
          poste_id: randomPoste.id,
          direction_id: randomDirection.id,
          service_id: randomService ? randomService.id : null,
          start_date: faker.date.past({ years: 3 }),
          end_date: faker.date.future({ years: 1 }),
          decision: faker.lorem.words(3),
          document: faker.system.fileName(),
        },
      });
    }
  }

  console.log(`✅ Affectations créées pour les personnels.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
