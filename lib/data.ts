import { prisma } from '@/lib/prisma'
import type { Question, Instructor, Category, Tag } from '@/types'

export async function getQuestions(): Promise<Question[]> {
  const questions = await prisma.question.findMany({
    include: {
      category: true,
      instructors: true,
      tags: true,
    },
    orderBy: {
      createdAt: 'asc',
    },
  })
  return questions as Question[]
}

export async function getInstructors(): Promise<Instructor[]> {
  return prisma.instructor.findMany({
    orderBy: {
      lastName: 'asc',
    },
  })
}

export async function getCategories(): Promise<Category[]> {
  return prisma.category.findMany({
    orderBy: {
      name: 'asc',
    },
  })
}

export async function getTags(): Promise<Tag[]> {
  return prisma.tag.findMany({
    orderBy: {
      name: 'asc',
    },
  })
}

export async function getAllData() {
  const [questions, instructors, categories, tags] = await Promise.all([
    getQuestions(),
    getInstructors(),
    getCategories(),
    getTags(),
  ])
  return { questions, instructors, categories, tags }
}
