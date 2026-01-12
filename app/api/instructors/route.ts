import { prisma } from '@/lib/prisma'
import { NextResponse } from 'next/server'

export async function GET() {
  try {
    const instructors = await prisma.instructor.findMany({
      orderBy: {
        lastName: 'asc',
      },
    })

    return NextResponse.json(instructors)
  } catch (error) {
    console.error('Failed to fetch instructors:', error)
    return NextResponse.json(
      { error: 'Failed to fetch instructors' },
      { status: 500 }
    )
  }
}
