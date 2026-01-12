import FlashcardApp from '@/components/FlashcardApp'
import { getAllData } from '@/lib/data'

export default async function Home() {
  const { questions, instructors, categories, tags } = await getAllData()

  return (
    <FlashcardApp
      initialQuestions={questions}
      instructors={instructors}
      categories={categories}
      tags={tags}
    />
  )
}
