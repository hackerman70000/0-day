import { prisma } from '@/lib/prisma'
import { NextResponse } from 'next/server'

export async function GET() {
  try {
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

    return NextResponse.json(questions)
  } catch (error) {
    console.error('Failed to fetch questions:', error)
    return NextResponse.json(
      { error: 'Failed to fetch questions' },
      { status: 500 }
    )
  }
}
