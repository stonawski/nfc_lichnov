'use client'

import { deleteArticle } from '@/app/admin/(panel)/clanky/actions'
import { DeleteSection } from '@/components/admin/delete-section'

/** Deleting a post, behind a dialog where the editor types the post's title. */
export function DeleteArticle({ articleId, title }: { articleId: string; title: string }) {
  return (
    <DeleteSection
      title={title}
      heading="Smazání článku"
      description="Smaže článek i jeho titulní fotku, fotky a videa. Vrátit to nejde. Pokud ho chcete jen stáhnout z webu, vypněte „Publikováno“."
      buttonLabel="Smazat článek"
      question="Smazat článek?"
      inputLabel="Název článku"
      onDelete={(confirmation) => deleteArticle(articleId, confirmation)}
    />
  )
}
