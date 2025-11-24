const { PrismaClient } = require('../src/generated/prisma/client');
const { faker } = require('@faker-js/faker');

const prisma = new PrismaClient();

async function main() {
  for (let i = 0; i < 400; i++) {
    try {
      await prisma.personnel.create({
        data: {
          im: faker.string.numeric(6),
          join_date: faker.date.past({ years: 10 }),
          nom: faker.person.lastName(),
          prenoms: faker.person.firstName(),
          sex: faker.helpers.arrayElement(['Homme', 'Femme']),
          date_naissance: faker.date.birthdate({ min: 18, max: 60, mode: 'age' }),
          cin: faker.string.numeric(12),
          date_cin: faker.date.past({ years: 5 }),
          lieu_cin: faker.location.city(),
          pere: faker.person.fullName({ sex: 'male' }),
          mere: faker.person.fullName({ sex: 'female' }),
          situation_matr: faker.helpers.arrayElement(['Célibataire', 'Marié(e)', 'Divorcé(e)']),
          adresse: faker.location.streetAddress(),
          tel: faker.phone.number(),
          person_contact: faker.person.fullName(),
          photo: faker.image.avatar(),
          position: faker.helpers.arrayElement(['en activite','en congé','hors cadres','retraite','demission','decés','sous le drapeau','en disponibilité']),
        }
      });
    } catch (e) {
      console.error(`Erreur à l'itération ${i}:`, e.message);
    }
  }

  console.log('✅ 400 personnels créés avec succès.');
}

main()
  .catch((e) => {
    console.error('Erreur principale :', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

