import AppContainer from '@/components/AppContainer'
import { getAllData } from '@/lib/data'

export default async function Home() {
  const { questions, instructors, categories, tags } = await getAllData()

  return (
    <AppContainer
      questions={questions}
      instructors={instructors}
      categories={categories}
      tags={tags}
    />
  )
}
