import { PrismaClient } from '@prisma/client'
import * as fs from 'fs'
import * as path from 'path'

const prisma = new PrismaClient()

const instructors = [
  { title: 'dr hab. inż.', firstName: 'Mariusz', lastName: 'Rawski' },
  { title: 'prof. dr hab. inż.', firstName: 'Andrzej', lastName: 'Kraśniewski' },
  { title: 'prof. dr hab. inż.', firstName: 'Zbigniew', lastName: 'Kotulski' },
  { title: 'dr', firstName: 'Sławomir', lastName: 'Kukliński' },
  { title: 'mgr inż.', firstName: 'Henryk', lastName: 'Kułakowski' },
  { title: 'mgr inż.', firstName: 'Marcin', lastName: 'Golański' },
  { title: 'prof. dr hab. inż.', firstName: 'Krzysztof', lastName: 'Szczypiorski' },
  { title: 'mgr inż.', firstName: 'Juliusz', lastName: 'Bojarczuk' },
  { title: 'dr inż.', firstName: 'Konrad', lastName: 'Markowski' },
  { title: 'dr', firstName: 'Katarzyna', lastName: 'Kamińska' },
  { title: 'dr inż.', firstName: 'Paweł', lastName: 'Tomaszewicz' },
  { title: 'prof. dr hab. inż.', firstName: 'Jerzy', lastName: 'Siuzdak' },
  { title: 'dr hab. inż.', firstName: 'Krzysztof', lastName: 'Perlicki' },
  { title: 'dr hab. inż.', firstName: 'Przemysław', lastName: 'Dymarski' },
  { title: 'dr inż.', firstName: 'Tomasz', lastName: 'Mrozek' },
  { title: 'dr inż.', firstName: 'Tomasz', lastName: 'Czarnecki' },
  { title: 'mgr inż.', firstName: 'Ewa', lastName: 'Obarska' },
  { title: 'dr inż.', firstName: 'Artur', lastName: 'Bąk' },
  { title: 'dr inż.', firstName: 'Sławomir', lastName: 'Kula' },
  { title: 'dr inż.', firstName: 'Piotr', lastName: 'Gajowniczek' },
  { title: 'dr inż.', firstName: 'Jarosław', lastName: 'Domaszewicz' },
  { title: 'dr inż.', firstName: 'Mariusz', lastName: 'Średniawa' },
  { title: 'prof. dr hab. inż.', firstName: 'Andrzej', lastName: 'Jakubiak' },
  { title: 'dr hab. inż.', firstName: 'Jarosław', lastName: 'Turkiewicz' },
  { title: 'dr hab. inż.', firstName: 'Grzegorz', lastName: 'Stępniak' },
  { title: 'dr inż.', firstName: 'Maciej', lastName: 'Mycek' },
  { title: 'dr inż.', firstName: 'Mariusz', lastName: 'Jarociński' },
  { title: 'dr inż.', firstName: 'Dariusz', lastName: 'Bursztynowski' },
  { title: 'prof. dr hab. inż.', firstName: 'Wojciech', lastName: 'Burakowski' },
  { title: 'dr hab. inż.', firstName: 'Mateusz', lastName: 'Żotkiewicz' },
  { title: 'dr inż.', firstName: 'Michał', lastName: 'Zych' },
  { title: 'dr hab. inż.', firstName: 'Artur', lastName: 'Janicki' },
  { title: 'dr hab. inż.', firstName: 'Andrzej', lastName: 'Bęben' },
  { title: 'dr', firstName: 'Paweł', lastName: 'Sapiecha' },
  { title: 'dr hab. inż.', firstName: 'Marcin', lastName: 'Kowalczyk' },
  { title: 'mgr inż.', firstName: 'Łukasz', lastName: 'Chorchos' },
  { title: 'dr inż.', firstName: 'Krzysztof', lastName: 'Brzeziński' },
  { title: 'dr', firstName: 'Bogdan', lastName: 'Zbierzchowski' },
  { title: 'dr inż.', firstName: 'Fernando', lastName: 'Solano Donado' },
  { title: 'mgr inż.', firstName: 'Dorota', lastName: 'Ojrzeńska-Wójter' },
  { title: 'mgr inż.', firstName: 'Adam', lastName: 'Pruszkowski' },
  { title: 'dr hab. inż.', firstName: 'Halina', lastName: 'Tarasiuk' },
  { title: 'dr inż.', firstName: 'Łukasz', lastName: 'Maksymiuk' },
  { title: 'dr inż.', firstName: 'Piotr', lastName: 'Szotkowski' },
  { title: 'dr hab. inż.', firstName: 'Wojciech', lastName: 'Mazurczyk' },
  { title: 'dr inż.', firstName: 'Bartosz', lastName: 'Kalinowski' },
  { title: 'dr inż.', firstName: 'Michał', lastName: 'Marzęcki' },
  { title: 'dr inż.', firstName: 'Mariusz', lastName: 'Sepczuk' },
]

interface Question {
  question: string
  answer?: string
  category: string
  tags: string[]
  source: string
  instructors?: string[]
  ai_answer?: {
    content: string
    confidence: string
    sources: string[]
  }
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[ąàáâãäå]/g, 'a')
    .replace(/[ćç]/g, 'c')
    .replace(/[ęèéêë]/g, 'e')
    .replace(/[ìíîï]/g, 'i')
    .replace(/[łľ]/g, 'l')
    .replace(/[ńñ]/g, 'n')
    .replace(/[óòôõö]/g, 'o')
    .replace(/[śš]/g, 's')
    .replace(/[ùúûü]/g, 'u')
    .replace(/[ýÿ]/g, 'y')
    .replace(/[źżž]/g, 'z')
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '')
    .replace(/-+/g, '-')
    .slice(0, 50)
}

async function main() {
  console.log('Seeding database...')

  await prisma.question.deleteMany()
  await prisma.tag.deleteMany()
  await prisma.category.deleteMany()
  await prisma.instructor.deleteMany()
  console.log('Cleared existing data')

  for (const inst of instructors) {
    await prisma.instructor.upsert({
      where: {
        firstName_lastName: {
          firstName: inst.firstName,
          lastName: inst.lastName,
        },
      },
      update: { title: inst.title },
      create: inst,
    })
  }
  console.log(`Created ${instructors.length} instructors`)

  const dataPath = path.join(__dirname, '..', 'data', 'tele_questions_with_ai.json')
  const data = JSON.parse(fs.readFileSync(dataPath, 'utf-8'))
  const questions = data.questions as Question[]

  const categoryMap = new Map<string, string>()
  for (const q of questions) {
    const slug = slugify(q.category)
    if (!categoryMap.has(slug)) {
      categoryMap.set(slug, q.category)
    }
  }

  for (const [slug, name] of categoryMap) {
    await prisma.category.upsert({
      where: { slug },
      update: { name },
      create: { name, slug },
    })
  }
  console.log(`Created ${categoryMap.size} categories`)

  const allTags = new Set<string>()
  for (const q of questions) {
    q.tags.forEach(t => allTags.add(t))
  }

  for (const tagName of allTags) {
    await prisma.tag.upsert({
      where: { name: tagName },
      update: {},
      create: { name: tagName },
    })
  }
  console.log(`Created ${allTags.size} tags`)

  let count = 0
  for (const q of questions) {
    const categorySlug = slugify(q.category)
    const category = await prisma.category.findUnique({
      where: { slug: categorySlug },
    })

    if (!category) {
      console.error(`Category not found: ${q.category} (${categorySlug})`)
      continue
    }

    const tagRecords = await prisma.tag.findMany({
      where: { name: { in: q.tags } },
    })

    const instructorRecords = q.instructors
      ? await prisma.instructor.findMany({
          where: { lastName: { in: q.instructors } },
        })
      : []

    await prisma.question.create({
      data: {
        question: q.question,
        answer: q.answer || null,
        aiAnswer: q.ai_answer?.content || null,
        source: q.source,
        categoryId: category.id,
        tags: { connect: tagRecords.map(t => ({ id: t.id })) },
        instructors: { connect: instructorRecords.map(i => ({ id: i.id })) },
      },
    })
    count++
  }
  console.log(`Created ${count} questions`)

  console.log('Seeding completed!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
