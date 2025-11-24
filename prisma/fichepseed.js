const { PrismaClient } = require('../src/generated/prisma/client');
const { faker } = require('@faker-js/faker');

const prisma = new PrismaClient();
faker.locale = 'fr';
async function main() {
  const fichesPoste = [];

  for (let i = 0; i < 40; i++) {
    fichesPoste.push({
      intitule: faker.person.jobTitle(), // exemple : "Chef de projet"
      fichier: faker.system.fileName(),  // ex : "description_poste.pdf"
      code: `FP-${faker.string.alphanumeric({ length: 6, casing: 'upper' })}`, // unique
    });
  }

  await prisma.ficheposte.createMany({
    data: fichesPoste,
    skipDuplicates: true, // utile si code est unique
  });

  console.log('✅ 40 fiches de poste insérées avec succès !');
}

main()
  .catch((e) => {
    console.error('❌ Erreur lors du seed :', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
